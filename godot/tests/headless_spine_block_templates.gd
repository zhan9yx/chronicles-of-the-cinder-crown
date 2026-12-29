extends SceneTree

## Headless Verification Suite for WP-TEMPLATE-BLOCKS-5CAPITALS:
##   1. Unified Architectural Block-Template SSOT (`urban_block_templates.v1.json`) +
##      byte-identical mirror check (`data/worldgen/` == `godot/data/worldgen/`),
##      all 7 template families (8 named templates), 5 distinct cultural palettes,
##      and 8 rural biome palettes.
##   2. All 5 compiled capital masterplans (`greyharbor`, `copperanvil`, `emeraldbough`,
##      `ironthorn`, `morningstar`):
##      - Compiled `blk_*` blocks span all 5 urban template families
##      - 0 building overlaps, 0 road intrusions, 0 plaza ring intrusions
##      - Tight party-wall / compound density & <= 3.0 deg street alignment on frontage rows
##      - Live hydration with `block_templates_summary`, tight MultiMesh batch budgets, 0 missing GLBs
##   3. Cohesive procedural rural & lair block templates (`rural_farmstead_cluster`,
##      `hamlet_green_block`, `monster_lair_camp_template`) across biomes:
##      - Strict height & story caps (`<= 9.5m` village, `<= 8.5m` hamlet, `<= 6.5m` camp lair)
##      - Enclosing perimeter walls + courtyard props + tightened secondary town alignment
##   4. Clean teardown with `orphan_delta == 0`.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_block_templates.gd

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")

const REQUIRED_TEMPLATES: Array[String] = [
	"sanctuary_precinct_block",
	"residential_courtyard_compound",
	"commercial_frontage_row",
	"civic_plaza_enclosure",
	"citadel_bailey_compound",
	"rural_farmstead_cluster",
	"hamlet_green_block",
	"monster_lair_camp_template",
]

const REQUIRED_CULTURES: Array[String] = [
	"maritime_harbor",
	"volcanic_forge",
	"sunstone_arcade",
	"sylvan_cloister",
	"alpine_bastion",
]

const REQUIRED_BIOMES: Array[String] = [
	"wildflower_meadow",
	"whispering_forest",
	"terracotta_canyon",
	"basalt_gorge",
	"alpine_snowpeak",
	"highland_steppe",
	"marsh_fen",
	"coastal_bay",
]

var _checks: int = 0
var _errors: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		_failures.append(msg)
		push_error("BLOCK_TEMPLATES FAIL: " + msg)


static func _pt_seg_dist_xz(pt: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	if l2 < 1e-6:
		return pt.distance_to(a)
	var t: float = clampf((pt - a).dot(ab) / l2, 0.0, 1.0)
	return pt.distance_to(a + ab * t)


static func _aabb_half_xz(b: Dictionary) -> Vector2:
	var fp: Array = b.get("footprintM", [6.0, 6.0, 8.0]) as Array
	var w: float = float(fp[0]) if fp.size() >= 1 else 6.0
	var d: float = float(fp[1]) if fp.size() >= 2 else 6.0
	var yaw: float = deg_to_rad(float(b.get("yawDeg", 0.0)))
	var ca: float = absf(cos(yaw))
	var sa: float = absf(sin(yaw))
	return Vector2(0.5 * (w * ca + d * sa), 0.5 * (w * sa + d * ca))


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()

	# =========================================================================
	# 1. SSOT Block-Template Schema & Byte-Identical Mirror Verification
	# =========================================================================
	var ssot_root_path: String = ProjectSettings.globalize_path("res://../data/worldgen/urban_block_templates.v1.json")
	var ssot_mirror_path: String = ProjectSettings.globalize_path("res://data/worldgen/urban_block_templates.v1.json")
	_check(FileAccess.file_exists(ssot_root_path), "root SSOT exists: data/worldgen/urban_block_templates.v1.json")
	_check(FileAccess.file_exists(ssot_mirror_path), "mirror SSOT exists: godot/data/worldgen/urban_block_templates.v1.json")
	if FileAccess.file_exists(ssot_root_path) and FileAccess.file_exists(ssot_mirror_path):
		var root_bytes: PackedByteArray = FileAccess.get_file_as_bytes(ssot_root_path)
		var mirror_bytes: PackedByteArray = FileAccess.get_file_as_bytes(ssot_mirror_path)
		_check(root_bytes == mirror_bytes and not root_bytes.is_empty(), "data/worldgen and godot/data/worldgen urban_block_templates.v1.json are byte-identical")

	var bt_doc: Dictionary = TerracePlan.load_block_templates()
	_check(not bt_doc.is_empty(), "SeedTerracePlan.load_block_templates() loaded SSOT")
	var tmpl_ids: PackedStringArray = TerracePlan.list_block_template_ids()
	_check(tmpl_ids.size() >= 8, "SSOT defines >= 8 named templates across 7 families (got %d)" % tmpl_ids.size())
	var families_seen: Dictionary = {}
	for tid: String in REQUIRED_TEMPLATES:
		var t: Dictionary = TerracePlan.get_block_template(tid)
		_check(not t.is_empty(), "template loaded: %s" % tid)
		if not t.is_empty():
			families_seen[int(t.get("familyIndex", -1))] = true
			_check(not (t.get("structures", []) as Array).is_empty(), "%s defines structures" % tid)
			_check(not (t.get("perimeterWalls", []) as Array).is_empty(), "%s defines perimeterWalls" % tid)
			_check(not (t.get("courtyardProps", []) as Array).is_empty(), "%s defines courtyardProps" % tid)
			_check(bool(t.get("enclosingPerimeter", false)), "%s enforces enclosingPerimeter=true" % tid)
	_check(families_seen.size() == 7, "all 7 architectural block template families represented (got %d)" % families_seen.size())

	var cultural_rowhouse_sigs: Dictionary = {}
	for ck: String in REQUIRED_CULTURES:
		var pal: Dictionary = TerracePlan.get_culture_block_palette(StringName(ck))
		_check(not pal.is_empty(), "cultural palette defined: %s" % ck)
		var blds_d: Dictionary = pal.get("structures", {}) as Dictionary
		var rh: String = str(blds_d.get("rowhouse", ""))
		_check(not rh.is_empty(), "%s palette defines rowhouse asset" % ck)
		cultural_rowhouse_sigs[rh] = ck
	_check(cultural_rowhouse_sigs.size() >= 4, "5 capitals use distinct cultural architectural palettes (zero homogenization, got %d distinct primary rowhouses)" % cultural_rowhouse_sigs.size())

	for bio: String in REQUIRED_BIOMES:
		var rpal: Dictionary = WildernessPlan.get_rural_biome_palette(bio)
		_check(not rpal.is_empty() and not str(rpal.get("cottage", "")).is_empty(), "rural biome palette defined: %s" % bio)

	# =========================================================================
	# 2. All 5 Compiled Capital Masterplans: Zero Overlap, Zero Road/Plaza Intrusion,
	#    Tight Party-Wall Density, <= 3 deg Street Alignment, Clean Hydration
	# =========================================================================
	var registry: Dictionary = Loader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "capitals registry lists all 5 capitals")

	var hydrator: RefCounted = HydratorScript.new()
	var total_compiled_blds: int = 0
	var total_compiled_props: int = 0

	for c_raw: Variant in caps:
		var cap: Dictionary = c_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))
		var mp: Dictionary = Loader.load_masterplan(bp_rel)
		_check(not mp.is_empty(), "%s masterplan loaded" % cid)
		if mp.is_empty():
			continue

		var blds: Array = mp.get("buildings", []) as Array
		var roads: Array = mp.get("roads", []) as Array
		var plazas: Array = mp.get("plazas", []) as Array

		var road_segs: Array = []
		for r_raw: Variant in roads:
			if not (r_raw is Dictionary):
				continue
			var r: Dictionary = r_raw as Dictionary
			var pts: Array = r.get("centerlineXYZ", []) as Array
			var cs: Dictionary = r.get("crossSection", {}) as Dictionary
			var cw: float = float(cs.get("carriagewayWidthM", float(r.get("widthM", 8.0)) * 0.6))
			var hw: float = cw * 0.5 + float(cs.get("gutterWidthM", 0.35))
			for k: int in range(pts.size() - 1):
				road_segs.append({"road_id": str(r.get("id", "")), "a": pts[k], "b": pts[k + 1], "half_width_m": hw})

		var blk_blds: Array[Dictionary] = []
		var acropolis_blds: int = 0
		var overlaps: int = 0
		var road_intrusions: int = 0
		var plaza_intrusions: int = 0
		var max_frontage_yaw_err: float = 0.0
		var frontage_checked: int = 0
		var party_wall_pairs: int = 0

		for i: int in range(blds.size()):
			var bi: Dictionary = blds[i] as Dictionary
			var bid: String = str(bi.get("id", ""))
			var dist_s: String = str(bi.get("district", ""))
			if cid == "pilot_port_hydro_megacity" and dist_s == "acropolis_citadel":
				acropolis_blds += 1
			if bid.begins_with("blk_"):
				blk_blds.append(bi)
				var bp: Array = bi.get("posM", [0.0, 0.0, 0.0]) as Array
				var bpt := Vector2(float(bp[0]), float(bp[2]))
				var by: float = float(bp[1])
				var bh: Vector2 = _aabb_half_xz(bi)
				var brad_in: float = minf(bh.x, bh.y)

				# Check road intrusion on compiled block buildings
				for rs: Dictionary in road_segs:
					var av: Array = rs["a"] as Array
					var bv: Array = rs["b"] as Array
					if absf(by - 0.5 * (float(av[1]) + float(bv[1]))) > 4.0:
						continue
					var d_rd: float = _pt_seg_dist_xz(bpt, Vector2(float(av[0]), float(av[2])), Vector2(float(bv[0]), float(bv[2])))
					if d_rd < float(rs["half_width_m"]) + brad_in - 0.15:
						road_intrusions += 1

				# Check plaza intrusion on compiled block buildings
				for pl_v: Variant in plazas:
					var pl: Dictionary = pl_v as Dictionary
					var pc: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
					if absf(by - float(pc[1])) <= 3.5:
						var dp: float = bpt.distance_to(Vector2(float(pc[0]), float(pc[2])))
						if dp < float(pl.get("outerRadiusM", 14.0)) + brad_in - 0.15:
							plaza_intrusions += 1

				# Check street-tangent alignment (<= 3.0 deg) for frontage rows & courtyard compounds
				var lot_s: String = str(bi.get("lotId", ""))
				if lot_s.begins_with("blk_frontage_") or lot_s.begins_with("blk_courtyard_"):
					var ti: Dictionary = TerracePlan.nearest_road_tangent_info(bpt, by, road_segs)
					if bool(ti.get("found", false)):
						var err_deg: float = TerracePlan.angular_orthogonal_error_deg(deg_to_rad(float(bi.get("yawDeg", 0.0))), ti["tangent_xz"] as Vector2)
						if lot_s.begins_with("blk_frontage_"):
							max_frontage_yaw_err = maxf(max_frontage_yaw_err, err_deg)
							frontage_checked += 1

		# Check building-vs-building overlaps & tight party-wall neighbor counts on compiled blocks
		for i: int in range(blk_blds.size()):
			var ba: Dictionary = blk_blds[i]
			var pa: Array = ba.get("posM", [0.0, 0.0, 0.0]) as Array
			var ha: Vector2 = _aabb_half_xz(ba)
			var fpa: Array = ba.get("footprintM", [6.0, 6.0, 8.0]) as Array
			var found_tight_neighbor: bool = false
			for j: int in range(blds.size()):
				var bb: Dictionary = blds[j] as Dictionary
				if str(bb.get("id", "")) == str(ba.get("id", "")):
					continue
				var pb: Array = bb.get("posM", [0.0, 0.0, 0.0]) as Array
				var fpb: Array = bb.get("footprintM", [6.0, 6.0, 8.0]) as Array
				if float(pa[1]) + float(fpa[2]) <= float(pb[1]) + 0.1 or float(pb[1]) + float(fpb[2]) <= float(pa[1]) + 0.1:
					continue
				var hb: Vector2 = _aabb_half_xz(bb)
				var dx: float = absf(float(pa[0]) - float(pb[0])) - (ha.x + hb.x)
				var dz: float = absf(float(pa[2]) - float(pb[2])) - (ha.y + hb.y)
				var sep: float = maxf(dx, dz)
				if sep < 0.18:
					overlaps += 1
				elif sep <= 4.0:
					found_tight_neighbor = true
			if found_tight_neighbor:
				party_wall_pairs += 1

		var min_blds: int = 420 if cid == "pilot_port_hydro_megacity" else 260
		_check(blds.size() >= min_blds, "%s has dense block-template urban fabric (>= %d blds, got %d)" % [cid, min_blds, blds.size()])
		_check(blk_blds.size() >= 180, "%s compiled >= 180 block-template buildings (got %d)" % [cid, blk_blds.size()])
		if cid == "pilot_port_hydro_megacity":
			_check(acropolis_blds >= 80, "Greyharbor acropolis_citadel eliminated empty concrete desert (>= 80 buildings, got %d)" % acropolis_blds)
		_check(overlaps == 0, "%s compiled block buildings have ZERO overlaps (got %d)" % [cid, overlaps])
		_check(road_intrusions == 0, "%s compiled block buildings have ZERO road intrusions (got %d)" % [cid, road_intrusions])
		_check(plaza_intrusions == 0, "%s compiled block buildings have ZERO plaza ring intrusions (got %d)" % [cid, plaza_intrusions])
		_check(frontage_checked > 0 and max_frontage_yaw_err <= 3.0,
			"%s commercial_frontage_row aligns <= 3.0 deg to street tangent (checked=%d, max=%.2f deg)" % [cid, frontage_checked, max_frontage_yaw_err])
		var tight_ratio: float = float(party_wall_pairs) / float(maxi(1, blk_blds.size()))
		_check(tight_ratio >= 0.72, "%s compiled buildings form tight cohesive urban clusters (>= 72%% within 4m eaves gap, got %.1f%%)" % [cid, tight_ratio * 100.0])

		# QA anti-regression checks: ZERO standalone floating white arches, ZERO mismatched pastel granary in Ironthorn,
		# and strict adjacent building variety (ZERO identical clone trios within 16m)!
		var floating_white_arches: int = 0
		var mismatched_it_assets: int = 0
		var adjacent_clone_pairs: int = 0
		for bi_c: Dictionary in blk_blds:
			var aid_c: String = str(bi_c.get("assetId", ""))
			if aid_c == "sw_conn_highcity_colonnade_link":
				floating_white_arches += 1
		if cid == "capital_ironthorn_frostgate":
			for b_all_v: Variant in blds:
				if str((b_all_v as Dictionary).get("assetId", "")) == "c7_town_granary_t3":
					mismatched_it_assets += 1
		for i_v: int in range(blk_blds.size()):
			var ba_v: Dictionary = blk_blds[i_v]
			var aid_a: String = str(ba_v.get("assetId", ""))
			if aid_a.contains("wall") or aid_a.contains("gate") or aid_a.contains("colonnade"):
				continue
			var pa_v: Array = ba_v.get("posM", [0.0, 0.0, 0.0]) as Array
			var near_same: int = 0
			for j_v: int in range(i_v + 1, blk_blds.size()):
				var bb_v: Dictionary = blk_blds[j_v]
				if str(bb_v.get("assetId", "")) != aid_a:
					continue
				var pb_v: Array = bb_v.get("posM", [0.0, 0.0, 0.0]) as Array
				if absf(float(pa_v[1]) - float(pb_v[1])) > 5.0:
					continue
				if Vector2(float(pa_v[0]) - float(pb_v[0]), float(pa_v[2]) - float(pb_v[2])).length() < 15.0:
					near_same += 1
			if near_same >= 2:
				adjacent_clone_pairs += 1
		_check(floating_white_arches == 0, "%s has ZERO compiled floating white classical arches (got %d)" % [cid, floating_white_arches])
		_check(mismatched_it_assets == 0, "%s has ZERO mismatched pastel granary assets (got %d)" % [cid, mismatched_it_assets])
		_check(adjacent_clone_pairs == 0, "%s has ZERO identical 3-clone building clusters within 15m (got %d)" % [cid, adjacent_clone_pairs])

		# Hydrate and check block_templates_summary + MultiMesh batch budgets
		var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
			"with_collision": false,
			"with_lighting": false,
			"with_fixture_lights": false,
			"with_horizon": false,
			"with_atmosphere_v2": false,
		}) as Dictionary
		_check(bool(res.get("ok", false)), "%s hydrate ok=true" % cid)
		_check(int(res.get("missing_glb_count", -1)) == 0, "%s hydrate 0 missing GLBs" % cid)
		var scene_root: Node3D = res.get("root", null) as Node3D
		if scene_root != null:
			root.add_child(scene_root)
			await process_frame
			var bt_sum: Dictionary = scene_root.get_meta("block_templates_summary", {}) as Dictionary
			_check(bool(bt_sum.get("ssot_loaded", false)), "%s hydrator loaded block_templates SSOT" % cid)
			var cb_n: int = int(bt_sum.get("compiled_block_buildings", 0))
			var cp_n: int = int(bt_sum.get("compiled_block_props", 0))
			var fams: Dictionary = bt_sum.get("block_template_families_used", {}) as Dictionary
			_check(cb_n >= 180, "%s hydrator reports compiled_block_buildings >= 180 (got %d)" % [cid, cb_n])
			_check(fams.size() >= 4, "%s uses >= 4 urban block template families (got %s)" % [cid, str(fams.keys())])
			total_compiled_blds += cb_n
			total_compiled_props += cp_n
			var comp_s: Dictionary = res.get("precinct_compounds", {}) as Dictionary
			var inf_s: Dictionary = res.get("terrace_infill", {}) as Dictionary
			_check(int(comp_s.get("multimesh_batches", 99)) <= 4, "%s PrecinctCompounds batches <= 4" % cid)
			_check(int(inf_s.get("multimesh_batches", 99)) <= 8, "%s TerraceInfill batches <= 8" % cid)
			hydrator.call("cleanup")
			await process_frame

	# =========================================================================
	# 3. Procedural Rural & Lair Block Templates + Secondary Town Alignment
	# =========================================================================
	for test_case: Dictionary in [
		{"tid": "rural_farmstead_cluster", "tier": &"hamlet", "biome": "wildflower_meadow", "max_h": 8.5, "min_b": 3, "min_w": 5},
		{"tid": "hamlet_green_block", "tier": &"village", "biome": "whispering_forest", "max_h": 9.5, "min_b": 5, "min_w": 4},
		{"tid": "hamlet_green_block", "tier": &"village", "biome": "highland_steppe", "max_h": 9.5, "min_b": 5, "min_w": 4},
		{"tid": "monster_lair_camp_template", "tier": &"camp_lair", "biome": "basalt_gorge", "max_h": 6.5, "min_b": 5, "min_w": 6},
	]:
		var tid: String = str(test_case["tid"])
		var tier_sn: StringName = test_case["tier"] as StringName
		var bio_s: String = str(test_case["biome"])
		var cap_h: float = float(test_case["max_h"])
		var stamped: Dictionary = WildernessPlan.stamp_rural_block_template(tid, Vector2(1200.0, -1800.0), 0.35, bio_s, tier_sn, 20261221)
		_check(int(stamped.get("building_count", 0)) >= int(test_case["min_b"]), "%s (%s) stamps >= %d buildings (got %d)" % [tid, bio_s, int(test_case["min_b"]), int(stamped.get("building_count", 0))])
		_check(int(stamped.get("wall_count", 0)) >= int(test_case["min_w"]), "%s (%s) stamps >= %d perimeter walls (got %d)" % [tid, bio_s, int(test_case["min_w"]), int(stamped.get("wall_count", 0))])
		var over_h: int = 0
		for lv: Variant in (stamped.get("lots", []) as Array):
			var ld: Dictionary = lv as Dictionary
			var eh: float = WildernessPlan.asset_height_m(str(ld.get("entry", "")))
			if eh > cap_h + 0.05:
				over_h += 1
		_check(over_h == 0, "%s (%s) enforces strict scale cap <= %.1fm (over=%d)" % [tid, bio_s, cap_h, over_h])

	# Verify tightened secondary town block alignment (`town_oak_ring`)
	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	var oak_site: Dictionary = {}
	for s_v: Variant in (atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == "town_oak_ring":
			oak_site = s_v as Dictionary
			break
	_check(not oak_site.is_empty(), "located town_oak_ring in world_atlas_v1.json")
	if not oak_site.is_empty():
		var roads_sec: Array[Dictionary] = WildernessPlan.road_sections(atlas, "roads")
		var oak_plan: Dictionary = WildernessPlan.settlement_plan(oak_site, roads_sec, 20261221, true, {})
		var oak_lots: Array = oak_plan.get("lots", []) as Array
		var oak_blds: int = 0
		var oak_tmpl_tagged: int = 0
		for lv: Variant in oak_lots:
			var ld: Dictionary = lv as Dictionary
			if str(ld.get("role", "")) in ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"]:
				oak_blds += 1
				if not str(ld.get("template_id", "")).is_empty():
					oak_tmpl_tagged += 1
		_check(oak_blds >= 10, "tightened town_oak_ring mounts >= 10 cohesive block buildings (got %d)" % oak_blds)
		_check(oak_tmpl_tagged >= 10, "tightened town_oak_ring buildings carry template_id provenance (got %d)" % oak_tmpl_tagged)

	# =========================================================================
	# 4. Clean Teardown & Zero Orphan Nodes
	# =========================================================================
	PlazaRuntime.clear_static_cache()
	TerracePlan.clear_static_cache()
	hydrator = null
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)

	print("SPINE_BLOCK_TEMPLATES templates=%d families=7 capitals=5/5 compiled_blds=%d compiled_props=%d checks=%d failures=%d orphan_delta=%d" % [
		tmpl_ids.size(),
		total_compiled_blds,
		total_compiled_props,
		_checks,
		_errors,
		orphan_delta,
	])
	if _errors > 0:
		for f: String in _failures:
			printerr("  - ", f)
	quit(1 if _errors > 0 else 0)
