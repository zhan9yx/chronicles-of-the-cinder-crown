extends SceneTree

## M2-08 Systemic District & Town Functional Socket Dressing verifier.
## Run: godot --headless --path godot --script res://tests/headless_m2_08_city_dressing.gd
##
## Covers L01..L20 + 6 district profiles (harbor, market, artisan, inner_city, high_city,
## village), Rust urban_grammar parity, semantic pool filtering, reserved circulation and
## door/lane clearance, grounding, determinism, <= 5 static draw calls and orphan-free teardown.

const Expansion = preload("res://scripts/seed_city_expansion.gd")
const Plan = preload("res://data/capital_site_plan.json")
const Atlas = preload("res://data/world_atlas_v1.json")
const RUST_PROFILE := "../rust/seed_core/src/urban_grammar/district_profile.rs"
const SEED := 20261224
const PROFILES := ["harbor", "market", "artisan", "inner_city", "high_city", "village"]
const PARAMS := ["lamp_spacing_m", "stall_bay_spacing_m", "seating_ring_radius_m",
	"combat_event_radius_m", "greenbelt_width_m", "frontage_apron_width_m"]

var _checks := 0
var _errors := 0
var _hydrator := SeedAssetHydrator.new()
var _pool := Expansion.WorldPool.shared()
var _plan: Dictionary = Plan.data
var _atlas: Dictionary = Atlas.data
var _pits: Array[Vector2] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error("M2_08 FAIL: " + msg)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must run headless")
	_check(_pool.status().get("ok", false), "native world asset pool %s" % _pool.status())
	if _errors == 0:
		var orphan_base := Node.get_orphan_node_ids().size()
		_verify_grammar_and_rust_parity()
		_verify_semantic_gates()
		var reports := _verify_plans()
		_verify_determinism(reports)
		_verify_grounding_rejections()
		_verify_mount_and_teardown()
		_verify_live_capital_hook()
		_check(Node.get_orphan_node_ids().size() == orphan_base, "orphan_delta == 0 (got %d)" % (Node.get_orphan_node_ids().size() - orphan_base))
	print("M2_08_CITY_DRESSING checks=", _checks, " failures=", _errors)
	quit(1 if _errors else 0)


# ---------------------------------------------------------------------------
# Grammar documents vs seed_core::urban_grammar
# ---------------------------------------------------------------------------

func _snake(name: String) -> String:
	return name.to_snake_case()


func _rust_profiles() -> Dictionary:
	var path := ProjectSettings.globalize_path("res://").path_join(RUST_PROFILE).simplify_path()
	var text := FileAccess.get_file_as_string(path)
	_check(not text.is_empty(), "rust district_profile.rs readable at " + path)
	var out := {"profiles": {}, "landmarks": {}}
	var head := RegEx.create_from_string("DistrictArchetype::(\\w+) => DistrictUrbanProfile \\{")
	var matches := head.search_all(text)
	for i in matches.size():
		var m: RegExMatch = matches[i]
		var stop := matches[i + 1].get_start() if i + 1 < matches.size() else text.find("pub fn capital_landmark_archetype")
		var body := text.substr(m.get_end(), stop - m.get_end())
		var rec := {}
		for p: RegExMatch in RegEx.create_from_string("(\\w+_m): ([0-9.]+),").search_all(body):
			rec[p.get_string(1)] = float(p.get_string(2))
		rec["zone_tag"] = RegEx.create_from_string("zone_tag: \"(\\w+)\"").search(body).get_string(1)
		var stories := RegEx.create_from_string("facade_story_range: \\[(\\d+), (\\d+)\\]").search(body)
		rec["stories"] = [int(stories.get_string(1)), int(stories.get_string(2))]
		rec["colonnade"] = RegEx.create_from_string("colonnade_enclosure: (\\w+)").search(body).get_string(1) == "true"
		rec["focal"] = _snake(RegEx.create_from_string("focal_kind: FocalLandmarkKind::(\\w+)").search(body).get_string(1))
		out.profiles[_snake(m.get_string(1))] = rec
	for m: RegExMatch in RegEx.create_from_string("((?:\"L\\d\\d\"\\s*\\|?\\s*)+)=> Some\\(DistrictArchetype::(\\w+)\\)").search_all(text):
		for code: RegExMatch in RegEx.create_from_string("L\\d\\d").search_all(m.get_string(1)):
			out.landmarks[code.get_string()] = _snake(m.get_string(2))
	return out


func _verify_grammar_and_rust_parity() -> void:
	var g := SeedCityDresser.load_district_grammar(true)
	_check(g.get("ok", false), "district grammar loads %s" % g)
	if not g.get("ok", false):
		return
	var rust := _rust_profiles()
	var profiles: Dictionary = g.profiles.profiles
	_check(profiles.keys().size() == 6, "exactly 6 district profiles")
	for pid: String in PROFILES:
		_check(profiles.has(pid), "profile " + pid)
		var p: Dictionary = profiles.get(pid, {})
		var r: Dictionary = rust.profiles.get(p.get("rust_archetype", ""), {})
		_check(not r.is_empty(), "%s maps to a Rust archetype" % pid)
		if r.is_empty():
			continue
		_check(p.zone_tags[0] == r.zone_tag, "%s primary zone tag %s == Rust %s" % [pid, p.zone_tags[0], r.zone_tag])
		_check(p.focal_kind == r.focal, "%s focal kind matches Rust" % pid)
		_check(int(p.facade_story_range[0]) == r.stories[0] and int(p.facade_story_range[1]) == r.stories[1], "%s story range" % pid)
		_check(bool(p.colonnade_enclosure) == r.colonnade, "%s colonnade enclosure" % pid)
		for key: String in PARAMS:
			_check(is_equal_approx(float(p.params[key]), float(r[key])), "%s %s %s == Rust %s" % [pid, key, p.params[key], r[key]])
		var zone_ids := {}
		for zone: Dictionary in p.zones:
			_check(not zone_ids.has(zone.id), "%s unique zone %s" % [pid, zone.id])
			zone_ids[zone.id] = true
			for pat: Dictionary in zone.patterns:
				_check(g.roles.roles.has(pat.role), "%s/%s role %s exists" % [pid, zone.id, pat.role])
		_check(not (p.reserved as Array).is_empty(), "%s reserves circulation space" % pid)
		_check((p.reserved as Array).any(func(s: Dictionary) -> bool: return s.kind == "vehicle_lane"), "%s declares a vehicle lane" % pid)
	for rid: String in g.roles.roles.keys():
		var role: Dictionary = g.roles.roles[rid]
		_check(role.rust_socket_role in g.roles.rustSocketRoles, "role %s uses a Rust SocketRole" % rid)
	var codes := {}
	for pc: Dictionary in g.capital.precincts:
		codes[pc.landmark_id] = true
		var rust_arch: String = rust.landmarks.get(pc.landmark_id, "")
		_check(profiles.get(pc.profile, {}).get("rust_archetype", "") == rust_arch,
			"%s profile %s matches Rust capital_landmark_archetype %s" % [pc.id, pc.profile, rust_arch])
		_check(_plan.landmarks.any(func(l: Dictionary) -> bool: return l.id == pc.landmark_id), pc.id + " exists in site plan")
	for i in range(1, 21):
		_check(codes.has("L%02d" % i), "precinct covers L%02d" % i)
	_check(rust.landmarks.size() == 20, "Rust maps 20 landmarks")
	for tp: Dictionary in g.towns.precincts:
		_check(tp.profile == "village", tp.id + " uses village profile")
	var raw := FileAccess.get_file_as_string("res://data/district_grammar/district_profiles_v1.json") \
		+ FileAccess.get_file_as_string("res://data/district_grammar/socket_roles_v1.json") \
		+ FileAccess.get_file_as_string("res://data/district_grammar/capital_precincts_v1.json") \
		+ FileAccess.get_file_as_string("res://data/district_grammar/town_precincts_v1.json")
	_check(not raw.contains(" %s " % char(0x00B7)), "no spaced middots in grammar JSON")


# ---------------------------------------------------------------------------
# Semantic pool consumption
# ---------------------------------------------------------------------------

func _verify_semantic_gates() -> void:
	var city := SeedCityDresser.new()
	var g := SeedCityDresser.load_district_grammar()
	var used := {}
	for pid: String in PROFILES:
		var p: Dictionary = g.profiles.profiles[pid]
		for zone: Dictionary in p.zones:
			for pat: Dictionary in zone.patterns:
				var covered: bool = bool(zone.get("covered", false)) and bool(p.colonnade_enclosure)
				var spec := city._grammar_role_spec(g, pat.role)
				var zones: Array = pat.get("zone_tags", spec.get("zone_tags", p.zone_tags))
				var ids := city._grammar_eligible(_pool, spec, PackedStringArray(zones), covered)
				used["%s/%s" % [pid, pat.role]] = ids.size()
				for id: String in ids:
					_audit_row(id, spec, covered, "%s/%s" % [pid, pat.role])
	var empty := used.keys().filter(func(k: String) -> bool: return used[k] == 0)
	print("M2_08_SEMANTIC role_slots=", used.size(), " empty=", empty)
	_check(empty.is_empty(), "every profile role resolves reviewed candidates (empty %s)" % [empty])
	# Bake-gated view: the same roles restricted to rows with a current local bake.
	var unbaked := []
	for key: String in used.keys():
		var pid := key.get_slice("/", 0)
		var rid := key.get_slice("/", 1)
		var p: Dictionary = g.profiles.profiles[pid]
		var spec := city._grammar_role_spec(g, rid)
		var baked := city._grammar_eligible(_pool, spec, PackedStringArray(spec.get("zone_tags", p.zone_tags)), true, _hydrator)
		for id: String in baked:
			_check(_pool.bake_rejection(_pool.get_entry(id), _hydrator.get_formal_asset_metadata(id)).is_empty(), "%s %s has a current bake" % [key, id])
		if baked.is_empty():
			unbaked.append(key)
	print("M2_08_BAKED roles_without_local_bake=", unbaked)
	# Hard negatives: forced canonical ids must still fail the semantic gates.
	var storage := city._grammar_role_spec(g, "cargo_stack")
	storage.canonical = ["mc_civ_dry_tiered_lion_fountain", "c10_alp_blue_ice_crevasse_drift"] + storage.canonical
	storage.queries = storage.queries + ["prop/decoration", "biome_wonder/landform"]
	var forced := city._grammar_eligible(_pool, storage, PackedStringArray(["harbor", "market", "inner_city", "wilderness"]), false)
	_check(not forced.has("mc_civ_dry_tiered_lion_fountain"), "fountain never placed as storage")
	_check(not forced.has("c10_alp_blue_ice_crevasse_drift"), "landform_recipe diorama never placed as prop")
	var blocked_routes := 0
	for row: Dictionary in _pool.query_candidates({"category": "prop", "mode": "preview_only"}) + _pool.query_candidates({"category": "biome_wonder", "mode": "landform_generator"}):
		blocked_routes += 1
		_check(not city._grammar_row_eligible(_pool, row, ["ground", "road_shoulder", "floor"], [9, 9, 9], [], [], [row.assetId], "forbid", true, "socket"),
			"%s (%s) rejected" % [row.assetId, _pool.world_mesh_route(row.assetId)])
	_check(blocked_routes > 0, "landform / calibration rows exercised")
	city.free()


func _audit_row(id: String, spec: Dictionary, covered: bool, label: String) -> void:
	var row := _pool.get_entry(id)
	var reg := SeedCityDresser._grammar_registry_row(id)
	var world: Dictionary = row.get("world", {})
	_check(row.get("reviewStatus") == "reviewed" and not row.get("previewOnlyMesh", true) and row.get("scaleSemantic") == null,
		"%s %s reviewed world-scale row" % [label, id])
	_check(_pool.world_mesh_route(id) == "world_glb", "%s %s routes to world_glb (not quality_blocked/calibration/landform)" % [label, id])
	_check(world.get("integration", {}).get("mode") == "socket" and world.get("rarity") != "unique", "%s %s socket non-unique" % [label, id])
	_check(row.category in ["prop", "furnishing"], "%s %s prop/furnishing category" % [label, id])
	var surface: String = world.get("placement", {}).get("surface", "")
	_check(surface in ["ground", "road_shoulder"] or (covered and surface == "floor"), "%s %s exterior surface %s" % [label, id, surface])
	if spec.get("fluid", "forbid") == "dry_shell":
		_check(reg.get("hasFluidContainers", false) and spec.mount == "interactive", "%s %s dry shell is interactive vessel" % [label, id])
	else:
		_check(not reg.get("hasFluidContainers", true), "%s %s carries no fluid container" % [label, id])
	if spec.mount == "static":
		_check(not reg.get("hasClothParts", true), "%s %s static batch has no cloth" % [label, id])


# ---------------------------------------------------------------------------
# Planning: L01..L20 + towns
# ---------------------------------------------------------------------------

func _flat_support(x: float, z: float, ref_y: float) -> Dictionary:
	for pit: Vector2 in _pits:
		if Vector2(x, z).distance_to(pit) < 0.35:
			return {"ok": false}
	return {"ok": true, "y": ref_y}


func _context(city: SeedCityDresser) -> Dictionary:
	return {
		"plan": _plan,
		"atlas": _atlas,
		"support_fn": _flat_support,
		"building_rects": city.get_building_exclusion_rects(),
		"corridors": city._connector_corridors,
		"hydrator": _hydrator,
	}


func _all_precincts(city: SeedCityDresser) -> Array:
	return city.get_capital_precincts() + city.get_town_precincts()


func _verify_plans() -> Dictionary:
	var city := SeedCityDresser.new()
	city._build_exclusion_volumes(_plan, {}, _plan.connectors)
	var ctx := _context(city)
	var reports := {}
	var by_profile := {}
	var roles_by_profile := {}
	for precinct: Dictionary in _all_precincts(city):
		var rep := city.plan_district_precinct(precinct, SEED, ctx)
		_check(rep.get("ok", false), "%s plans %s" % [precinct.id, rep.get("error", "")])
		if not rep.get("ok", false):
			continue
		reports[rep.district_id] = rep
		by_profile[rep.profile] = int(by_profile.get(rep.profile, 0)) + rep.placement_count
		if not roles_by_profile.has(rep.profile):
			roles_by_profile[rep.profile] = {}
		for s: Dictionary in rep.sockets:
			roles_by_profile[rep.profile][s.rust_socket_role] = true
		print("M2_08_PLAN %s %-10s placed=%d rejected=%s" % [rep.district_id, rep.profile, rep.placement_count, rep.rejected_by_reason])
		_check(rep.placement_count >= 4, "%s dresses at least 4 functional sockets (got %d)" % [rep.district_id, rep.placement_count])
		_check(int(rep.interactive_planned) <= 24, rep.district_id + " interactive budget")
		_verify_clearances(city, rep, ctx)
		_verify_functional_relationships(rep)
	for pid: String in PROFILES:
		_check(int(by_profile.get(pid, 0)) >= 12, "%s profile places >= 12 sockets overall (got %d)" % [pid, int(by_profile.get(pid, 0))])
		_check((roles_by_profile.get(pid, {}) as Dictionary).size() >= 4, "%s covers >= 4 Rust socket roles %s" % [pid, roles_by_profile.get(pid, {}).keys()])
	print("M2_08_PROFILES ", by_profile)
	city.free()
	return reports


func _verify_clearances(city: SeedCityDresser, rep: Dictionary, ctx: Dictionary) -> void:
	var did: String = rep.district_id
	var frame: Dictionary = rep.frame
	var sockets: Array = rep.sockets
	var own: String = frame.landmark_id
	var others := (ctx.building_rects as Array).filter(func(r: Dictionary) -> bool: return r.get("id", "") != own)
	var seen := {}
	for i in sockets.size():
		var s: Dictionary = sockets[i]
		_check(not seen.has(s.placement_id), did + " unique placement id")
		seen[s.placement_id] = true
		_check(s.support_gap_m <= 0.025 and is_equal_approx(s.position.y, float(frame.ref_y)), "%s %s grounded (gap %.3f)" % [did, s.socket_id, s.support_gap_m])
		_check(Expansion.clears_doors(s.position, s.radius, others), "%s %s clears neighbour entrance aprons" % [did, s.socket_id])
		if not frame.footprint.is_empty():
			var fp: Dictionary = frame.footprint
			var inside: bool = s.position.x > fp.x0 and s.position.x < fp.x1 and s.position.z > fp.z0 and s.position.z < fp.z1
			_check(not inside, "%s %s outside own footprint" % [did, s.socket_id])
		for shape: Dictionary in rep.reserved:
			if s.rust_socket_role == "focal_landmark" and shape.shape == "ring" and s.local_uv.distance_to(shape.center) <= float(shape.inner_r):
				continue
			_check(not SeedCityDresser._grammar_shape_hits(shape, s.local_uv, s.local_axes, s.half_extents, 0.0),
				"%s %s clear of %s %s" % [did, s.socket_id, shape.kind, shape.id])
		for cor: Dictionary in ctx.corridors:
			var rel: Vector2 = Vector2(s.position.x, s.position.z) - (cor.from_xz as Vector2)
			var along: float = rel.dot(cor.dir)
			var hits: bool = float(frame.ref_y) >= float(cor.y_min) and float(frame.ref_y) <= float(cor.y_max) \
				and along >= -3.8 - s.radius and along <= float(cor.len) + 3.8 + s.radius and absf(rel.dot(cor.perp)) <= float(cor.half_width) + s.radius
			_check(not hits, "%s %s clear of connector carriageway" % [did, s.socket_id])
		for j in range(i + 1, sockets.size()):
			var o: Dictionary = sockets[j]
			_check(not SeedCityDresser._grammar_obb_overlap(s.local_uv, s.local_axes, s.half_extents, o.local_uv, o.local_axes, o.half_extents),
				"%s %s does not intersect %s" % [did, s.socket_id, o.socket_id])


func _facing(s: Dictionary) -> Vector2:
	return s.local_axes[1]


func _verify_functional_relationships(rep: Dictionary) -> void:
	var did: String = rep.district_id
	var d: float = rep.frame.D
	var focal_center := Vector2.ZERO
	for s: Dictionary in rep.sockets:
		if s.rust_socket_role == "focal_landmark":
			focal_center = s.local_uv
	for s: Dictionary in rep.sockets:
		var uv: Vector2 = s.local_uv
		match s.role:
			"mooring_bollard":
				_check(uv.y >= d - 2.0 and _facing(s).y > 0.99, "%s bollard on quay edge facing water" % did)
			"cargo_stack", "cargo_crane":
				_check(uv.y < d * 0.56, "%s cargo stays on the warehouse side of the haul lane" % did)
			"market_stall":
				var inward := Vector2(-signf(uv.x), 0.0) if absf(uv.x) > rep.frame.H * 0.7 else Vector2(0.0, -1.0)
				_check(_facing(s).dot(inward) > 0.99, "%s stall faces the shopper lane" % did)
			"plaza_bench":
				if s.zone_id == "seating_ring" or s.zone_id == "civic_seating":
					var to_focal: Vector2 = (focal_center - uv).normalized()
					_check(_facing(s).dot(to_focal) > 0.95, "%s bench faces the focal plaza" % did)
			"fuel_rack", "raw_material_stack":
				for f: Dictionary in rep.sockets:
					if f.role == "artisan_forge":
						_check(uv.distance_to(f.local_uv) >= 3.5, "%s flammable stock away from forge" % did)
			"peddler_stall":
				_check(absf(_facing(s).y) > 0.99, "%s village stall faces the dirt lane" % did)
		if rep.profile in ["inner_city", "high_city"] and s.rust_socket_role != "focal_landmark":
			var axis: Dictionary = (rep.reserved as Array).filter(func(r: Dictionary) -> bool: return r.kind == "ceremonial_axis")[0]
			_check(uv.y > float(axis.v1) or absf(uv.x) - s.half_extents.length() >= float(axis.half_width_m),
				"%s %s keeps the ceremonial axis open" % [did, s.socket_id])
		if s.mount == "static":
			_check(not s.dry_fluid_container, "%s static sockets never claim fluid ports" % did)
	if rep.profile == "artisan" and rep.sockets.any(func(s: Dictionary) -> bool: return s.role == "artisan_forge"):
		_check(rep.sockets.any(func(s: Dictionary) -> bool: return s.role == "artisan_workbench"), did + " forge yard sits beside workbenches")


# ---------------------------------------------------------------------------
# Determinism & grounding
# ---------------------------------------------------------------------------

func _digests(order: Array, seed_value: int) -> Dictionary:
	var city := SeedCityDresser.new()
	city._build_exclusion_volumes(_plan, {}, _plan.connectors)
	var ctx := _context(city)
	var out := {}
	for precinct: Dictionary in order:
		var rep := city.plan_district_precinct(precinct, seed_value, ctx)
		out[rep.district_id] = rep.layout_digest_sha256
	city.free()
	return out


func _verify_determinism(reports: Dictionary) -> void:
	var probe := SeedCityDresser.new()
	var order := _all_precincts(probe)
	probe.free()
	var forward := _digests(order, SEED)
	var reversed_order := order.duplicate()
	reversed_order.reverse()
	var backward := _digests(reversed_order, SEED)
	var other := _digests(order, SEED + 1)
	var changed := 0
	for did: String in reports.keys():
		_check(forward[did] == reports[did].layout_digest_sha256 and backward[did] == forward[did],
			did + " digest stable across runs and precinct order")
		if other[did] != forward[did]:
			changed += 1
	_check(changed >= 3, "world_seed participates in selection (%d precincts changed)" % changed)


func _verify_grounding_rejections() -> void:
	var city := SeedCityDresser.new()
	city._build_exclusion_volumes(_plan, {}, _plan.connectors)
	var ctx := _context(city)
	var precinct: Dictionary = city.get_capital_precincts().filter(func(p: Dictionary) -> bool: return p.id == "L06")[0]
	var base := city.plan_district_precinct(precinct, SEED, ctx)
	var victim: Dictionary = base.sockets[0]
	_pits = [Vector2(victim.position.x, victim.position.z)]
	var pitted := city.plan_district_precinct(precinct, SEED, ctx)
	_pits.clear()
	_check(not pitted.sockets.any(func(s: Dictionary) -> bool: return s.socket_id == victim.socket_id), "socket over a hole is not placed")
	_check(pitted.rejected.any(func(r: Dictionary) -> bool: return r.socket_id == victim.socket_id and r.reason == "unsupported"), "hole rejection reason unsupported")
	var step_x: float = victim.position.x
	ctx.support_fn = func(x: float, _z: float, ref_y: float) -> Dictionary:
		return {"ok": true, "y": ref_y + (0.2 if x > step_x else 0.0)}
	var stepped := city.plan_district_precinct(precinct, SEED, ctx)
	_check(stepped.rejected.any(func(r: Dictionary) -> bool: return r.reason == "uneven_footing"), "props straddling a 20 cm step are rejected")
	for s: Dictionary in stepped.sockets:
		_check(s.support_gap_m <= 0.025, "stepped deck socket %s gap %.3f" % [s.socket_id, s.support_gap_m])
	ctx.obstacles = [{"pos": victim.position, "radius": 1.0}]
	ctx.support_fn = _flat_support
	var occupied := city.plan_district_precinct(precinct, SEED, ctx)
	_check(occupied.rejected.any(func(r: Dictionary) -> bool: return r.socket_id == victim.socket_id and r.reason == "occupied"), "existing props block sockets")
	city.free()


# ---------------------------------------------------------------------------
# Mounting, draw calls and teardown
# ---------------------------------------------------------------------------

func _dress_cycle(verify: bool) -> Dictionary:
	var city := SeedCityDresser.new()
	root.add_child(city)
	city._build_exclusion_volumes(_plan, {}, _plan.connectors)
	var ctx := _context(city)
	var cap := city.dress_capital_precincts(SEED, _plan, _hydrator, ctx)
	var towns := city.dress_town_precincts(SEED, _atlas, _hydrator, ctx)
	if verify:
		_check(cap.precinct_count == 20 and towns.precinct_count == 3, "20 capital + 3 town precincts dressed")
		var dresser := city.get_grammar_dresser()
		var dry_planned := 0
		for did: String in (cap.by_district.keys() + towns.by_district.keys()):
			var rep := city.get_district_grammar_report(did)
			var rec := dresser.get_district_record(did)
			_check(not rec.is_empty(), did + " mounted")
			_check(int(rep.static_draw_calls) <= 5, "%s <= 5 static draw calls (got %d)" % [did, rep.static_draw_calls])
			_check(int(rep.skipped_unbaked) == 0, "%s zero unbaked/fallback props (%d)" % [did, rep.skipped_unbaked])
			_check(int(rep.interactive_count) == int(rep.interactive_planned), "%s interactive sockets hydrated individually" % did)
			_check(int(rep.static_instance_count) + int(rep.interactive_count) == int(rep.placement_count), did + " every socket mounted once")
			var poses: Array[Vector3] = []
			for mmi: MultiMeshInstance3D in rec.multimesh_nodes:
				poses.append_array(mmi.get_meta("instance_positions"))
			for irec: Dictionary in rec.interactive_records:
				poses.append((irec.node as Node3D).global_position)
			for s: Dictionary in rep.sockets:
				if s.dry_fluid_container:
					dry_planned += 1
				var want: Vector3 = s.position + Vector3.UP * float(s.mount_lift)
				var batched: bool = rec.merged_clutter_mesh != null and s.mount == "static"
				_check(batched or poses.any(func(p: Vector3) -> bool: return p.distance_to(want) < 0.011),
					"%s %s mounted on its grounded socket" % [did, s.socket_id])
		_check(dresser.get_dry_fluid_containers().size() == dry_planned, "dry-shell vessels ledgered empty (%d)" % dry_planned)
		for fc: Dictionary in dresser.get_dry_fluid_containers():
			_check(float(fc.initial_volume_liters) == 0.0 and fc.closed_shell, "dry shell starts empty")
		print("M2_08_MOUNT capital=", cap.placed, " towns=", towns.placed, " max_dc=", maxi(cap.max_static_draw_calls, towns.max_static_draw_calls))
	city.clear_district_grammar()
	_check(city.get_grammar_dresser() == null and city.get_child_count() == 0, "grammar teardown frees the dresser")
	root.remove_child(city)
	city.free()
	return {"cap": cap, "towns": towns}


func _verify_mount_and_teardown() -> void:
	var orphans := Node.get_orphan_node_ids().size()
	_dress_cycle(true)
	var objects := Performance.get_monitor(Performance.OBJECT_COUNT)
	var resources := Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT)
	_dress_cycle(false)
	_check(Performance.get_monitor(Performance.OBJECT_COUNT) == objects, "steady-state object count across dress/teardown cycles (%d -> %d)" % [objects, Performance.get_monitor(Performance.OBJECT_COUNT)])
	_check(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT) <= resources, "no resource/RID growth across cycles (%d -> %d)" % [resources, Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT)])
	_check(Node.get_orphan_node_ids().size() == orphans, "mount cycles leak no orphan nodes")


## Full-plan dress_capital runs the grammar after legacy dressing and avoids legacy props.
func _verify_live_capital_hook() -> void:
	var city := SeedCityDresser.new()
	root.add_child(city)
	var stats := city.dress_capital(_hydrator, _plan, {}, _plan.terraces, _plan.connectors)
	var grammar: Dictionary = stats.get("district_grammar", {})
	_check(grammar.get("precinct_count", 0) == 20, "live dress_capital dresses 20 L precincts")
	_check(int(grammar.get("placed", 0)) > 0 and int(grammar.get("max_static_draw_calls", 99)) <= 5, "live grammar placed %d, max dc %d" % [grammar.get("placed", 0), grammar.get("max_static_draw_calls", 99)])
	var legacy := city.get_placed_props()
	for did: String in grammar.get("by_district", {}).keys():
		for s: Dictionary in city.get_district_grammar_report(did).sockets:
			for rec: Dictionary in legacy:
				var p: Vector3 = rec.pos
				if absf(p.y - s.position.y) <= 4.0:
					_check(Vector2(p.x, p.z).distance_to(Vector2(s.position.x, s.position.z)) >= float(rec.footprint_radius) + s.radius,
						"%s %s clear of legacy prop %s" % [did, s.socket_id, rec.id])
	print("M2_08_LIVE legacy_props=", legacy.size(), " grammar=", grammar.get("placed", 0), " by_district=", grammar.get("by_district", {}).keys().size())
	root.remove_child(city)
	city.free()
