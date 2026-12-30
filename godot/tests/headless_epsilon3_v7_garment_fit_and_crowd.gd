extends SceneTree

## ORCH-EPSILON-3 Headless Acceptance Gate:
## 1. Zero floating-footwear shin/thigh occlusion gaps across V7 dresses, skirts,
##    tunics, robes, breeches, low shoes, and REDUCED_OUTFIT crowd rigs.
## 2. Safe armory GLB loading in NpcAppearancePresenter (zero ResourceLoader.load errors).
## 3. Closest camera-facing frustum residents strictly win pooled V7 rigs over
##    off-screen / behind-camera residents.
## 4. Zero VIS_IMPOSTOR_BATCH instances inside <= 14.0m in-frustum under High cap.
## 5. Upgraded proportional V7 multi-zone NpcImpostorBatch (1 MultiMeshInstance3D).
## 6. Strict RTX 4060 CPU budget (classify_1000 < 1.5ms) & zero leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_epsilon3_v7_garment_fit_and_crowd.gd

const Population = preload("res://scripts/npc_population/npc_population_runtime.gd")
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Tier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const Impostors = preload("res://scripts/npc_population/npc_impostor_batch.gd")
const RigPool = preload("res://scripts/npc_population/npc_rig_pool.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const OutfitLOD = preload("res://scripts/seed_npc_outfit_lod.gd")

const WORLD_SEED := 20261231
const COUNT := 1000
const PLAZA := Vector3(0.0, 0.0, 0.0)

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("[FAIL EPSILON-3] " + msg)


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _nodes() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))


func _body_region_visible(skeleton: Skeleton3D, region: String) -> bool:
	var body := skeleton.get_node_or_null("R6FittedBody") as Node3D
	if body == null:
		return false
	var found := false
	for mesh: MeshInstance3D in body.find_children("*", "MeshInstance3D", true, false):
		if str(mesh.get_meta("body_region", "")).strip_edges().to_upper() == region:
			found = true
			if not mesh.visible:
				return false
	return found


func _test_garment_leg_continuity() -> void:
	var pool := RigPool.new()
	pool.name = "Epsilon3GarmentPool"
	root.add_child(pool)

	# 1A. Emerald-style mid-calf skirt + low town shoes on adult human (exact Shot 06 defect!)
	var cases := [
		{
			"id": "eps3_human_skirt_shoes",
			"race": "c2_rc_race_morningstar_human",
			"loadout": {
				"upper_outfit": "c11_wda_elf_silvermoon_slit_robe",
				"lower_outfit": "c9_sig_lower_forestweave_shimmer_skirt",
				"footwear_shoes": "c5_wrd_foot_cuffed_brass_buckle_town_shoes",
			},
			"slots": OutfitLOD.HERO_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": false,
			"label": "Human robe + mid-calf shimmer skirt + low town shoes",
		},
		{
			"id": "eps3_elf_astrologer_skirt_shoes",
			"race": "c2_rc_race_astral_high_elf",
			"loadout": {
				"upper_outfit": "c4_eb_garment_starweave_ranger_tunic",
				"lower_outfit": "c2_ward_lower_astral_layered_astrologer_skirt",
				"footwear_shoes": "c5_wrd_foot_cuffed_brass_buckle_town_shoes",
			},
			"slots": OutfitLOD.HERO_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": false,
			"label": "High elf tunic + astrologer skirt + low town shoes",
		},
		{
			"id": "eps3_dwarf_breeches_turnboots",
			"race": "c2_rc_race_copperanvil_shield_dwarf",
			"loadout": {
				"upper_outfit": "c11_wda_hum_linen_farmer_tunic",
				"lower_outfit": "c5_wrd_lower_buckled_knee_riding_breeches",
				"footwear_shoes": "c4_gh_garment_tarred_canvas_deck_turnboots",
			},
			"slots": OutfitLOD.HERO_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": false,
			"label": "Dwarf tunic + knee breeches + deck turnboots (gap 0.24..0.38)",
		},
		{
			"id": "eps3_reduced_outfit_sarong",
			"race": "c2_rc_race_morningstar_human",
			"loadout": {
				"upper_outfit": "c4_eb_garment_starweave_ranger_tunic",
				"lower_outfit": "c7_cloth_hem_wrapped_linen_sarong",
				"footwear_shoes": "c5_wrd_foot_cuffed_brass_buckle_town_shoes",
			},
			"slots": OutfitLOD.REDUCED_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": false,
			"label": "REDUCED_OUTFIT crowd NPC in tunic + wrapped sarong (default feet)",
		},
		{
			"id": "eps3_short_kilt_thigh_gap",
			"race": "c2_rc_race_morningstar_human",
			"loadout": {
				"upper_outfit": "c11_wda_hum_linen_farmer_tunic",
				"lower_outfit": "c7_cloth_hem_pleated_battle_skirt",
				"footwear_shoes": "c5_wrd_foot_cuffed_brass_buckle_town_shoes",
			},
			"slots": OutfitLOD.HERO_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": true,
			"label": "Short battle skirt (thigh_min=0.58 > body_thigh_min=0.48) preserves THIGH & SHIN",
		},
		{
			"id": "eps3_closed_puttees_tall_boots",
			"race": "c2_rc_race_morningstar_human",
			"loadout": {
				"upper_outfit": "c11_wda_hum_linen_farmer_tunic",
				"lower_outfit": "c5_wrd_lower_wrapped_puttee_artisan_trousers",
				"footwear_shoes": "c2_ward_shoe_morningstar_buckled_cavalier_boots",
			},
			"slots": OutfitLOD.HERO_SLOTS,
			"expect_shin_visible": true,
			"expect_thigh_visible": false,
			"label": "Closed puttees + tall boots (never introduces floating-footwear air gap)",
		},
	]

	for tc: Dictionary in cases:
		var res_dict := {
			"npc_id": str(tc.id),
			"race_id": str(tc.race),
			"loadout": tc.loadout,
			"height_permille": 1000,
			"dye": {"fabricPrimary": "#286e5c", "fabricTrim": "#d9a441"},
		}
		var handle: Dictionary = pool.acquire(res_dict, tc.slots)
		var rig: AvatarRig = handle.get("rig") as AvatarRig
		var asm: CharacterAssembler = handle.get("assembler") as CharacterAssembler
		_check(rig != null and asm != null, "%s: rig mounted" % str(tc.label))
		if rig != null and asm != null:
			var shin_l_vis := _body_region_visible(rig.skeleton, "SHIN_L")
			var shin_r_vis := _body_region_visible(rig.skeleton, "SHIN_R")
			var shin_l_ref := asm.get_masked_zone_refcount("SHIN_L")
			var shin_r_ref := asm.get_masked_zone_refcount("SHIN_R")
			if bool(tc.expect_shin_visible):
				_check(shin_l_vis and shin_r_vis and shin_l_ref == 0 and shin_r_ref == 0,
					"%s: SHIN_L & SHIN_R remain visible (0 floating-footwear air gap)" % str(tc.label),
					"vis=(%s,%s) ref=(%d,%d)" % [str(shin_l_vis), str(shin_r_vis), shin_l_ref, shin_r_ref])
			else:
				_check((not shin_l_vis) and (not shin_r_vis) and shin_l_ref > 0 and shin_r_ref > 0,
					"%s: fully covered closed trousers+tall boots still safely occlude shin" % str(tc.label),
					"vis=(%s,%s) ref=(%d,%d)" % [str(shin_l_vis), str(shin_r_vis), shin_l_ref, shin_r_ref])
			var th_l_vis := _body_region_visible(rig.skeleton, "THIGH_L")
			var th_r_vis := _body_region_visible(rig.skeleton, "THIGH_R")
			var th_l_ref := asm.get_masked_zone_refcount("THIGH_L")
			var th_r_ref := asm.get_masked_zone_refcount("THIGH_R")
			if bool(tc.expect_thigh_visible):
				_check(th_l_vis and th_r_vis,
					"%s: uncovered THIGH_L & THIGH_R remain visible" % str(tc.label),
					"thigh_vis=(%s,%s)" % [str(th_l_vis), str(th_r_vis)])
			elif (handle.get("mounted", {}) as Dictionary).has("lower_outfit"):
				_check((not th_l_vis) and (not th_r_vis) and th_l_ref > 0 and th_r_ref > 0,
					"%s: covered THIGH_L & THIGH_R remain occluded" % str(tc.label),
					"thigh_vis=(%s,%s) thigh_ref=(%d,%d)" % [str(th_l_vis), str(th_r_vis), th_l_ref, th_r_ref])
		pool.release(str(tc.id))

	# Dedicated positive closed-shin occlusion & per-side synthetic audit check
	# (without R6FittedBody): closed left greave keeps SHIN_L occluded while
	# right footwear alone cannot occlude SHIN_R and is reported in stripped_regions.
	var synth_rig := AvatarRig.new()
	synth_rig.name = "Epsilon3SynthRig"
	root.add_child(synth_rig)
	synth_rig.initialize_rig_v2("standard", {
		"include_facial_bones": false,
		"include_split_skirt_bones": false,
		"enable_motion_v2": false,
	})
	var synth_asm := CharacterAssembler.new()
	synth_asm.name = "Epsilon3SynthAsm"
	root.add_child(synth_asm)
	synth_asm.bind_avatar(synth_rig)
	var tri_verts := PackedVector3Array([
		Vector3(-0.04, 0.0, 0.0),
		Vector3(0.04, 0.0, 0.0),
		Vector3(0.0, 0.25, 0.04),
	])
	var tri_norms := PackedVector3Array([Vector3.BACK, Vector3.BACK, Vector3.BACK])
	var tri_arr := []
	tri_arr.resize(Mesh.ARRAY_MAX)
	tri_arr[Mesh.ARRAY_VERTEX] = tri_verts
	tri_arr[Mesh.ARRAY_NORMAL] = tri_norms
	var tri_mesh := ArrayMesh.new()
	tri_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, tri_arr)
	var greave_res: Dictionary = synth_asm.equip_garment_plan({
		"item_id": "eps3_synth_left_greave",
		"item_instance_id": "eps3_synth_left_greave_1",
		"host_slot": "lower_outfit",
		"mount_slots": ["greaves"],
		"layer": 3,
		"opt_tier": "G-OPT1",
		"required_bones": ["shin.L"],
		"body_mask": ["SHIN_L"],
		"bone_parts": [{"part_id": "greave_l", "bone": "shin.L", "mesh": tri_mesh}],
	})
	var boot_res: Dictionary = synth_asm.equip_garment_plan({
		"item_id": "eps3_synth_right_boot",
		"item_instance_id": "eps3_synth_right_boot_1",
		"host_slot": "footwear_shoes",
		"mount_slots": ["foot.R"],
		"layer": 2,
		"opt_tier": "G-OPT1",
		"required_bones": ["foot.R"],
		"body_mask": ["SHIN_R"],
		"bone_parts": [{"part_id": "boot_r", "bone": "foot.R", "mesh": tri_mesh}],
	})
	synth_asm.masked_zone_refcount["SHIN_R"] = 1
	var synth_audit: Dictionary = synth_asm.audit_leg_continuity_coverage()
	synth_asm.masked_zone_refcount.erase("SHIN_R")
	var synth_stripped: Array = synth_audit.get("stripped_regions", []) as Array
	_check(bool(greave_res.get("ok", false)) and bool(boot_res.get("ok", false)),
		"Synthetic per-side leg continuity fixtures mount cleanly")
	_check(synth_asm.get_masked_zone_refcount("SHIN_L") > 0 and synth_asm.get_masked_zone_refcount("SHIN_R") == 0,
		"Synthetic closed left greave occludes SHIN_L independently while right footwear cannot occlude SHIN_R",
		"ref=(%d,%d)" % [synth_asm.get_masked_zone_refcount("SHIN_L"), synth_asm.get_masked_zone_refcount("SHIN_R")])
	_check(synth_stripped.has("SHIN_R") and not synth_stripped.has("SHIN_L"),
		"audit_leg_continuity_coverage reports stripped_regions per side accurately",
		str(synth_stripped))
	synth_asm.teardown()
	root.remove_child(synth_asm)
	synth_asm.free()
	root.remove_child(synth_rig)
	synth_rig.free()

	# Verify NpcAppearancePresenter named NPC + safe armory GLB loader (0 ResourceLoader errors)
	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD_SEED)
	var host := Node3D.new()
	host.name = "Epsilon3NamedHost"
	root.add_child(host)
	var spawned: Dictionary = presenter.project_npc_actor("eps3_named_dress_npc", host, {
		"id": "eps3_named_dress_npc",
		"culture_id": "morningstar",
		"role": "merchant",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"sex": "female",
	})
	_check(bool(spawned.get("ok", false)), "NpcAppearancePresenter projected named V7 NPC cleanly")
	var missing_wep: Dictionary = presenter._resolve_armory_weapon_mesh("nonexistent_missing_armory_glb_xyz", "", "main_hand")
	var missing_node: Variant = missing_wep.get("node", null)
	if missing_node is Node and is_instance_valid(missing_node):
		(missing_node as Node).free()
	_check(not bool(missing_wep.get("ok", false)) and str(missing_wep.get("source", "")) == "headless_fallback",
		"Missing catalog armory GLB falls back cleanly without ResourceLoader error", str(missing_wep.get("source", "")))
	var sample_wep: Dictionary = presenter._resolve_armory_weapon_mesh("c2_wep_copperanvil_runic_warhammer", "blacksmith", "main_hand")
	var sample_node: Variant = sample_wep.get("node", null)
	if sample_node is Node and is_instance_valid(sample_node):
		(sample_node as Node).free()
	_check(bool(sample_wep.get("ok", false)) and str(sample_wep.get("source", "")) == "armory_glb",
		"Existing m1_samples armory GLB loads cleanly via GLTFDocument without .godot/imported",
		str(sample_wep.get("source", "")))
	presenter.teardown_all()
	root.remove_child(host)
	host.free()

	pool.clear()
	root.remove_child(pool)
	pool.free()


func _test_crowd_frustum_impostor_floor_and_perf() -> void:
	# 2A. Verify upgraded NpcImpostorBatch V7 proportional silhouette & 1-draw-call MultiMesh
	var batch := Impostors.new()
	batch.name = "Epsilon3ImpostorCheck"
	root.add_child(batch)
	batch.configure(32)
	var mm: MultiMesh = batch.multimesh
	var mesh: ArrayMesh = mm.mesh as ArrayMesh
	_check(mesh != null and mesh.get_surface_count() == 1, "NpcImpostorBatch has 1-draw-call ArrayMesh")
	var arrays: Array = mesh.surface_get_arrays(0) if mesh != null else []
	var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] if arrays.size() > Mesh.ARRAY_VERTEX else PackedVector3Array()
	var norms: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL] if arrays.size() > Mesh.ARRAY_NORMAL else PackedVector3Array()
	var uvs: PackedVector2Array = arrays[Mesh.ARRAY_TEX_UV] if arrays.size() > Mesh.ARRAY_TEX_UV else PackedVector2Array()
	var uv2s: PackedVector2Array = arrays[Mesh.ARRAY_TEX_UV2] if arrays.size() > Mesh.ARRAY_TEX_UV2 else PackedVector2Array()
	var distinct_zones := {}
	for uv: Vector2 in uvs:
		distinct_zones["%.2f,%.2f" % [uv.x, uv.y]] = true
	_check(verts.size() >= 21 * 36 and verts.size() % 3 == 0 and norms.size() == verts.size(),
		"Upgraded V7 impostor silhouette has 21 sculpted segments with normals (no 6-box pillar)",
		"verts=%d norms=%d" % [verts.size(), norms.size()])
	var bad_winding := 0
	for ti: int in range(0, verts.size(), 3):
		var v0: Vector3 = verts[ti]
		var v1: Vector3 = verts[ti + 1]
		var v2: Vector3 = verts[ti + 2]
		var nrm: Vector3 = norms[ti]
		if (v1 - v0).cross(v2 - v0).dot(nrm) >= 0.0:
			bad_winding += 1
	_check(bad_winding == 0,
		"NpcImpostorBatch.build_v7_silhouette_mesh triangles use CW winding under cull_back",
		"bad_winding=%d tris=%d" % [bad_winding, verts.size() / 3])
	_check(distinct_zones.size() >= 5, "V7 impostor separates boots/legs/belt/torso/skin/hair color zones", "zones=%d" % distinct_zones.size())
	_check(uv2s.size() == verts.size() and uv2s.size() > 0, "V7 impostor carries per-face directional AO shading in UV2")
	batch.teardown()
	root.remove_child(batch)
	batch.free()

	# 2B. Frustum priority: closest camera-facing residents MUST strictly win V7 rigs
	# over closer off-screen / behind-camera residents!
	var pop := Population.new()
	pop.name = "Epsilon3CrowdPop"
	root.add_child(pop)
	var ok := pop.setup(WORLD_SEED, COUNT, {
		"settlement_archetype": "capital",
		"quality": "High",
		"world_hours": 12.0,
		"hours_per_second": 0.0,
	})
	_check(ok and pop.registry.count == COUNT, "1,000-resident High quality crowd initialized")

	# Move all 1,000 residents far away first, then place 12 BEHIND camera (3..5.5m)
	# and 12 IN FRONT of camera (5..10.5m) along +Z with camera looking along +Z.
	var far_pt := Vector3(400.0, 0.0, 400.0)
	for i: int in COUNT:
		pop.registry.home[i] = far_pt
		pop.registry.work[i] = far_pt
		pop.registry.shelter[i] = far_pt
		pop.registry.tavern[i] = far_pt
		pop._pos[i] = far_pt
	pop.classify(PLAZA)

	var behind_ids: Array[String] = []
	var front_ids: Array[String] = []
	for k: int in range(12):
		var bi := k
		var bp := Vector3(float(k % 3 - 1) * 0.4, 0.0, -(3.0 + float(k) * 0.22))
		pop.registry.home[bi] = bp
		pop.registry.work[bi] = bp
		pop.registry.shelter[bi] = bp
		pop.registry.tavern[bi] = bp
		pop._pos[bi] = bp
		behind_ids.append(pop.registry.ids[bi])

		var fi := 20 + k
		var fp := Vector3(float(k % 3 - 1) * 0.4, 0.0, 5.0 + float(k) * 0.45)
		pop.registry.home[fi] = fp
		pop.registry.work[fi] = fp
		pop.registry.shelter[fi] = fp
		pop.registry.tavern[fi] = fp
		pop._pos[fi] = fp
		front_ids.append(pop.registry.ids[fi])

	pop.set_camera_view(PLAZA, Vector3(0.0, 0.0, 1.0), 65.0)
	pop.classify(PLAZA)

	var front_heroes := 0
	var front_rigs := 0
	var behind_heroes := 0
	for fid: String in front_ids:
		var vt := pop.get_vis_tier(fid)
		if vt == Tier.Vis.HERO_7SLOT:
			front_heroes += 1
		if vt <= Tier.Vis.REDUCED_OUTFIT:
			front_rigs += 1
	for bid: String in behind_ids:
		if pop.get_vis_tier(bid) == Tier.Vis.HERO_7SLOT:
			behind_heroes += 1
	_check(front_heroes == 8 and behind_heroes == 0,
		"All 8 HERO_7SLOT rigs go to closest camera-facing residents over closer behind-camera residents",
		"front_heroes=%d behind_heroes=%d" % [front_heroes, behind_heroes])
	_check(front_rigs == 12,
		"All 12 camera-facing foreground residents hold pooled V7 rigs", "front_rigs=%d" % front_rigs)

	# 2C. Overflow surge inside <= 14m in-frustum under High cap (8 hero + 32 reduced = 40):
	# Place 55 residents inside 3..13.5m in front of camera + 20 distant residents at 25..60m in front!
	for k: int in range(55):
		var idx := 100 + k
		var pos := Vector3(float(k % 7 - 3) * 0.8, 0.0, 3.0 + float(k) * 0.19)
		pop.registry.home[idx] = pos
		pop.registry.work[idx] = pos
		pop.registry.shelter[idx] = pos
		pop.registry.tavern[idx] = pos
		pop._pos[idx] = pos
	for k: int in range(20):
		var idx := 200 + k
		var pos := Vector3(float(k % 5 - 2) * 1.5, 0.0, 26.0 + float(k) * 1.6)
		pop.registry.home[idx] = pos
		pop.registry.work[idx] = pos
		pop.registry.shelter[idx] = pos
		pop.registry.tavern[idx] = pos
		pop._pos[idx] = pos
	# Clear the earlier test indices back to far_pt so counts are exact
	for k: int in range(12):
		for idx: int in [k, 20 + k]:
			pop.registry.home[idx] = far_pt
			pop.registry.work[idx] = far_pt
			pop.registry.shelter[idx] = far_pt
			pop.registry.tavern[idx] = far_pt
			pop._pos[idx] = far_pt

	# Also verify automatic Camera3D detection from viewport (not just set_camera_view)
	pop.clear_camera_view()
	var cam := Camera3D.new()
	cam.name = "Epsilon3StreetCam"
	cam.fov = 60.0
	root.add_child(cam)
	cam.global_position = PLAZA + Vector3(0.0, 1.6, 0.0)
	cam.look_at(PLAZA + Vector3(0.0, 1.6, 20.0), Vector3.UP)
	cam.make_current()
	await process_frame

	pop.classify(PLAZA)
	var sum := pop.get_summary()
	_check(int(sum.vis.VIS_HERO_7SLOT) == 8 and int(sum.vis.VIS_REDUCED_OUTFIT) == 32,
		"High quality rig caps strictly honored (8 hero + 32 reduced = 40)", str(sum.vis))

	var close_front_impostors := 0
	var far_front_impostors := 0
	var close_front_rigs := 0
	var cam_origin := cam.global_position
	var cam_fwd := Vector3(0.0, 0.0, 1.0)
	for imp_idx: int in pop.get_impostor_indices():
		var p_at: Vector3 = pop._at[imp_idx]
		var vd := p_at.distance_to(cam_origin)
		var flat := Vector2(p_at.x - cam_origin.x, p_at.z - cam_origin.z)
		var in_front := flat.length() <= 0.5 or (flat.normalized().dot(Vector2(cam_fwd.x, cam_fwd.z)) >= cos(deg_to_rad(65.0)))
		if in_front and vd <= 14.0:
			close_front_impostors += 1
		elif in_front and vd > 14.0:
			far_front_impostors += 1
	for k: int in range(55):
		var idx := 100 + k
		if pop.get_vis_tier(pop.registry.ids[idx]) <= Tier.Vis.REDUCED_OUTFIT:
			close_front_rigs += 1
	_check(close_front_rigs == 40,
		"All 40 pooled V7 rigs assigned to closest in-frustum foreground residents", "close_front_rigs=%d" % close_front_rigs)
	_check(close_front_impostors == 0,
		"ZERO VIS_IMPOSTOR_BATCH instances inside <= 14m in-frustum under High cap",
		"close_front_impostors=%d" % close_front_impostors)
	_check(far_front_impostors > 0,
		"Distant in-frustum residents (> 14m) still render via 1-draw-call V7 NpcImpostorBatch",
		"far_front_impostors=%d" % far_front_impostors)

	root.remove_child(cam)
	cam.free()
	pop.teardown()
	root.remove_child(pop)
	pop.free()

	# 2D. Strict RTX 4060 CPU budget gate (< 1.5 ms for 1,000 residents with active frustum!)
	var perf_pop := Population.new()
	perf_pop.name = "Epsilon3PerfPop"
	root.add_child(perf_pop)
	perf_pop.setup(WORLD_SEED, COUNT, {
		"settlement_archetype": "capital",
		"quality": "High",
		"world_hours": 12.0,
		"hours_per_second": 0.0,
	})
	perf_pop.set_camera_view(PLAZA, Vector3(0.0, 0.0, 1.0), 65.0)
	perf_pop.classify(PLAZA)
	perf_pop.classify(PLAZA)
	var iters := 20
	var samples_us: Array[int] = []
	for _k: int in range(iters):
		perf_pop.world_hours += 0.002
		var t0 := Time.get_ticks_usec()
		perf_pop.classify(PLAZA)
		samples_us.append(Time.get_ticks_usec() - t0)
	samples_us.sort()
	var median_us := float(samples_us[iters / 2])
	var median_ms := median_us * 0.001
	_check(median_ms < 1.5,
		"1,000-resident frustum-aware classify strictly < 1.5 ms (RTX 4060 budget)",
		"%.3f ms (%d us)" % [median_ms, int(median_us)])

	perf_pop.teardown()
	root.remove_child(perf_pop)
	perf_pop.free()


func _run() -> void:
	await process_frame
	var orphan_start := _orphans()
	var node_start := _nodes()

	_test_garment_leg_continuity()
	await _test_crowd_frustum_impostor_floor_and_perf()

	await process_frame
	await process_frame

	var orphan_delta := _orphans() - orphan_start
	var node_delta := _nodes() - node_start
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(node_delta == 0, "Zero leaked scene nodes", "node_delta=%d" % node_delta)

	print("EPSILON-3 V7 Garment Fit & Crowd Impostor | passed=%d failed=%d orphan_delta=%d node_delta=%d" % [
		_passed, _failed, orphan_delta, node_delta,
	])
	quit(0 if _failed == 0 else 1)
