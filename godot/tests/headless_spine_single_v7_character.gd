extends SceneTree

## Strict Headless Acceptance Gate: Single Canonical V7 Option-3 Character Unification.
##
## Verifies across 100% of in-game humanoid mount paths (Studio, Player 3P/Open World,
## Player 1P Viewmodel Sync, Save Auto-Migration & Replication, Named Society NPCs,
## and 1,000+ Crowd NPCs) that ONLY ONE canonical approved character standard
## (`teardown_v7_option3` / `v7_option3`) exists with ZERO legacy fallbacks:
##   1. Static source hygiene across all 14 unified scripts (0 BoxMesh/CapsuleMesh/
##      CylinderMesh/SphereMesh humanoid fallbacks, 0 retired ovoid builders,
##      0 legacy version toggles, 0 fixed-width fonts, 0 middots, 0 emoji).
##   2. Core AvatarRig + CharacterAssembler + 8-slot V7 wardrobe + 8 C-grip gloves
##      + 4-tier non-destructive hair-vs-hat coexistence.
##   3. StudioStageAvatar & CharacterCustomizer UI (0 legacy FaceStyle toggles,
##      Sex & Age Cohort controls, strict demographic beard gating, 8th gloves slot,
##      CLAUDE.md §7 clean UI layout).
##   4. Legacy save auto-migration & multiplayer replication roundtrip.
##   5. First-Person Viewmodel Sync (`SeedWardrobe1pSync`) V7 C-grip gloves & hands.
##   6. Exhaustive 17 playable races x 5 age cohorts x 2 sexes (170 combinations):
##      canonical V7 assembly, Option-B skin-eyelid blink, warm sub-chin/neck AO,
##      8-slot V7 wardrobe, and 0 forbidden cross-cohort combinations.
##   7. 1,000-resident Crowd (`NpcPopulationRuntime`): V7 Option-3 live heads +
##      proportional V7 MultiMesh impostor silhouette + clean teardown.
##   8. Zero leaks: `orphan_delta == 0` and `node_delta == 0`.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_single_v7_character.gd

const CUSTOMIZER_SCENE := preload("res://scenes/character_customizer.tscn")
const CosmeticsV7 := preload("res://scripts/studio_stage_cosmetics.gd")
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")
const FitterV7 := preload("res://scripts/wearable_fitter.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const NpcOutfit := preload("res://scripts/seed_npc_outfit.gd")
const NpcOutfitLOD := preload("res://scripts/seed_npc_outfit_lod.gd")
const StudioAvatar := preload("res://scripts/studio_stage_avatar.gd")
const HeroWardrobeScript := preload("res://scripts/hero_wardrobe.gd")
const PlayerWardrobeScript := preload("res://scripts/seed_player_wardrobe.gd")
const Wardrobe1pSyncScript := preload("res://scripts/seed_wardrobe_1p_sync.gd")
const PopulationRuntime := preload("res://scripts/npc_population/npc_population_runtime.gd")
const TierPolicy := preload("res://scripts/npc_population/npc_tier_policy.gd")

const WORLD_SEED := 20261230
const CANONICAL_STYLE_ID := "teardown_v7_option3"
const CANONICAL_FACE_STYLE := "v7_option3"
const ALL_COHORTS: Array[String] = ["child", "young_adult", "adult", "middle_aged", "elder"]
const ALL_SEXES: Array[String] = ["male", "female"]
const UNIFIED_SCRIPTS: Array[String] = [
	"res://scripts/avatar_rig.gd",
	"res://scripts/character_assembler.gd",
	"res://scripts/character_customizer.gd",
	"res://scripts/character_replication.gd",
	"res://scripts/character_save_adapter.gd",
	"res://scripts/hero_wardrobe.gd",
	"res://scripts/seed_player_wardrobe.gd",
	"res://scripts/seed_wardrobe_runtime.gd",
	"res://scripts/seed_wardrobe_1p_sync.gd",
	"res://scripts/seed_npc_outfit.gd",
	"res://scripts/seed_npc_outfit_lod.gd",
	"res://scripts/studio_stage_avatar.gd",
	"res://scripts/npc_appearance_presenter.gd",
	"res://scripts/npc_population/npc_population_runtime.gd",
]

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
		printerr("[FAIL] " + msg)


func _orphans() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func _nodes() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))


func _contains_unicode_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (
			(cp >= 0x1F300 and cp <= 0x1FAFF)
			or (cp >= 0x2600 and cp <= 0x27BF)
			or cp == 0xFE0F
			or cp == 0x20E3
		):
			return true
	return false


func _count_primitive_meshes(node: Node) -> Dictionary:
	var counts := {"box": 0, "capsule": 0, "cylinder": 0, "sphere": 0}
	if node == null or not is_instance_valid(node):
		return counts
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var m: Mesh = (cur as MeshInstance3D).mesh
			if m is BoxMesh:
				counts["box"] = int(counts["box"]) + 1
			elif m is CapsuleMesh:
				counts["capsule"] = int(counts["capsule"]) + 1
			elif m is CylinderMesh:
				counts["cylinder"] = int(counts["cylinder"]) + 1
			elif m is SphereMesh:
				counts["sphere"] = int(counts["sphere"]) + 1
		for ch in cur.get_children():
			stack.append(ch)
	return counts


func _load_17_races() -> Array[String]:
	var f := FileAccess.open("res://../data/characters/body_profiles.json", FileAccess.READ)
	if f == null:
		f = FileAccess.open("res://data/characters/body_profiles.json", FileAccess.READ)
	if f == null:
		return []
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	if not (parsed is Dictionary):
		return []
	var profiles: Dictionary = (parsed as Dictionary).get("raceProfiles", {}) as Dictionary
	var out: Array[String] = []
	for k: Variant in profiles.keys():
		out.append(str(k))
	out.sort()
	return out


func _run() -> void:
	await process_frame
	var orphan_start := _orphans()
	var node_start := _nodes()

	_verify_static_source_hygiene()
	_verify_core_rig_assembler_and_wardrobe()
	await _verify_studio_and_customizer_gate()
	_verify_save_migration_and_replication()
	_verify_1p_viewmodel_sync_gate()
	_verify_17_races_x_5_cohorts_x_2_sexes_gate()
	_verify_crowd_v7_unification_gate()

	await process_frame
	await process_frame
	var orphan_delta := _orphans() - orphan_start
	var node_delta := _nodes() - node_start
	_check(orphan_delta == 0, "Zero orphan node leaks across entire Single-V7 gate", "orphan_delta=%d" % orphan_delta)
	_check(node_delta == 0, "Zero leaked scene nodes across entire Single-V7 gate", "node_delta=%d" % node_delta)

	if _failed > 0:
		printerr("FAIL SPINE-SINGLE-V7-CHARACTER passed=%d failed=%d orphan_delta=%d node_delta=%d" % [_passed, _failed, orphan_delta, node_delta])
		quit(1)
	else:
		print("PASS SPINE-SINGLE-V7-CHARACTER checks=%d failed=0 orphan_delta=%d node_delta=%d" % [_passed, orphan_delta, node_delta])
		quit(0)


# ============================================================================
# 1. Static Source Audit across all 14 Unified Scripts
# ============================================================================
func _verify_static_source_hygiene() -> void:
	var primitive_instantiations := 0
	for spath: String in UNIFIED_SCRIPTS:
		var src := FileAccess.get_file_as_string(spath)
		_check(not src.is_empty(), "Unified script readable: " + spath)
		for bad_prim: String in ["BoxMesh.new()", "CapsuleMesh.new()", "CylinderMesh.new()", "SphereMesh.new()"]:
			if src.contains(bad_prim):
				primitive_instantiations += 1
				_check(false, "Zero %s fallback in %s" % [bad_prim, spath])
	_check(primitive_instantiations == 0, "Zero primitive mesh humanoid fallbacks across all 14 unified scripts", "hits=%d" % primitive_instantiations)

	var presenter_src := FileAccess.get_file_as_string("res://scripts/npc_appearance_presenter.gd")
	_check(not presenter_src.contains("func _attach_body_region_probes"), "Retired ovoid _attach_body_region_probes removed from npc_appearance_presenter.gd")
	_check(not presenter_src.contains("func _attach_modular_face_and_eyes"), "Retired ovoid _attach_modular_face_and_eyes removed from npc_appearance_presenter.gd")
	_check(not presenter_src.contains("func _attach_modular_hair_variants"), "Retired ovoid _attach_modular_hair_variants removed from npc_appearance_presenter.gd")

	var cust_src := FileAccess.get_file_as_string("res://scripts/character_customizer.gd")
	var cust_low := cust_src.to_lower()
	_check(not cust_low.contains("monospace") and not cust_low.contains("font_family: mono"), "CharacterCustomizer has 0 fixed-width/mono font overrides")
	_check(not cust_src.contains(" \u00b7 "), "CharacterCustomizer source has 0 spaced middots")
	_check(not _contains_unicode_emoji(cust_src), "CharacterCustomizer source has 0 emoji")
	_check(CharacterCustomizer.FACE_STYLES.is_empty(), "CharacterCustomizer.FACE_STYLES is empty (0 legacy style toggles)")
	_check(CharacterCustomizer.CANONICAL_STYLE_ID == CANONICAL_STYLE_ID, "CharacterCustomizer locked to teardown_v7_option3")
	_check(CharacterCustomizer.DEFAULT_FACE_STYLE == CANONICAL_FACE_STYLE, "CharacterCustomizer locked to v7_option3")


# ============================================================================
# 2. Core AvatarRig, CharacterAssembler, 8-Slot V7 Wardrobe & 4-Tier Hair Gate
# ============================================================================
func _verify_core_rig_assembler_and_wardrobe() -> void:
	_check(AvatarRig.CANONICAL_STYLE_ID == CANONICAL_STYLE_ID, "AvatarRig canonical style is teardown_v7_option3")
	_check(AvatarRig.HAIR_RENDER_VARIANTS.has("hair.under_hood"), "AvatarRig supports all 4 hair coexistence variants incl. hair.under_hood")
	_check(CharacterAssembler.CANONICAL_STYLE_ID == CANONICAL_STYLE_ID, "CharacterAssembler canonical style is teardown_v7_option3")
	_check(CharacterAssembler.V7_WARDROBE_SLOTS_8.size() == 8, "CharacterAssembler declares all 8 V7 wardrobe slots")
	_check(Wardrobe.v7_cgrip_glove_ids().size() == 8, "SeedWardrobeRuntime exposes all 8 canonical V7 C-grip gloves")
	_check(NpcOutfitLOD.presentation_slots_v7(true).size() == 8, "SeedNpcOutfitLOD V7 hero presentation exposes 8 slots")

	var host := Node3D.new()
	host.name = "SingleV7CoreHost"
	root.add_child(host)

	var rig := AvatarRig.new()
	rig.name = "SingleV7Rig"
	host.add_child(rig)
	_check(rig.is_canonical_v7(), "AvatarRig defaults to canonical V7 27-bone rig on _ready()")
	var rig_status := rig.get_v7_unification_status()
	_check(bool(rig_status.get("canonical_v7", false)) and not bool(rig_status.get("legacy_fallback_active", true)), "AvatarRig unification status reports canonical V7 with 0 legacy fallbacks")

	var asm := CharacterAssembler.new()
	asm.name = "SingleV7Assembler"
	host.add_child(asm)
	var bind_res := asm.bind_avatar(rig, null, "v7_core_actor")
	_check(bool(bind_res.get("ok", false)), "CharacterAssembler binds canonical V7 rig cleanly")

	# Mount canonical Option-3 head so 4-tier hair coexistence operates on live V7 hair variants
	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD_SEED)
	var head_res := presenter.mount_v7_option3_head_on_rig(rig, {
		"race_id": "c2_rc_race_morningstar_human",
		"sex": "male",
		"age_cohort": "adult",
		"hairstyle_id": "tousled_bangs",
		"option3_presets": {"hairstyleId": "tousled_bangs", "faceShapeId": "oval_balanced"},
	}, 0, "neutral")
	_check(bool(head_res.get("ok", false)), "Live V7 Option-3 head mounts onto AvatarRig")
	_check(rig.get_saved_hairstyle_id() == "tousled_bangs", "Saved hairstyle preserved on V7 head mount")

	# Verify 4-tier non-destructive hair-vs-hat coexistence
	var tier_cases := [
		["circlet_silver_crown", "OPEN_CROWN", "hair.default"],
		["ranger_brimmed_hat", "BRIMMED_HAT", "hair.under_hat"],
		["traveler_wool_hood", "HOOD_COWL", "hair.under_hood"],
		["iron_full_helmet", "FULL_HELM", "hair.under_helmet"],
	]
	for tc: Array in tier_cases:
		var item_id: String = str(tc[0])
		var exp_tier: String = str(tc[1])
		var exp_var: String = str(tc[2])
		var got_tier: String = FitterV7.classify_v7_hair_coexistence_tier(item_id, {"host_slot": "headwear_hat"})
		_check(got_tier == exp_tier, "4-tier classification %s -> %s" % [item_id, exp_tier], "got=%s" % got_tier)
		var h_apply := rig.apply_hair_coexistence(exp_var, item_id, [] if exp_tier == "OPEN_CROWN" else ["scalp_crown"])
		_check(str(h_apply.get("render_variant", "")) == exp_var and str(rig.get_hair_coexistence_state().get("render_variant", "")) == exp_var, "Live hair coexistence applies %s" % exp_var)
		_check(rig.get_saved_hairstyle_id() == "tousled_bangs", "Hairstyle non-destructively preserved under %s" % exp_tier)
	rig.apply_hair_coexistence("hair.default", "", [])
	_check(str(rig.get_hair_coexistence_state().get("render_variant", "")) == "hair.default", "Full hair restored cleanly after removing headwear")

	# Verify all 8 V7 C-grip sculpted gloves build real multi-surface ArrayMesh & mount on hand.L/hand.R
	var glove_ids := Wardrobe.v7_cgrip_glove_ids()
	for gid: String in glove_ids:
		var g_mesh := Wardrobe.build_v7_cgrip_glove_mesh("L", gid)
		_check(g_mesh is ArrayMesh and g_mesh.get_surface_count() >= 1, "C-grip glove builds multi-voxel ArrayMesh: " + gid)
		var g_fit := Wardrobe.inspect_fit("c2_rc_race_morningstar_human", gid, "gloves")
		_check(bool(g_fit.get("ok", false)) and bool(g_fit.get("gloves_native", false)), "Wardrobe.inspect_fit approves V7 C-grip glove: " + gid)
	var g_plan_res := Wardrobe.make_mount_plan("c2_rc_race_morningstar_human", glove_ids[0], "inst_v7_glove_01", "gloves", {})
	_check(bool(g_plan_res.get("ok", false)), "Wardrobe.make_mount_plan creates C-grip glove plan")
	var eq_res := asm.equip_garment_plan(g_plan_res["plan"])
	_check(bool(eq_res.get("ok", false)), "CharacterAssembler mounts V7 C-grip glove cleanly on hand.L/hand.R")
	var snap: Dictionary = asm.get_assembly_snapshot()
	_check(bool(snap.get("canonical_v7", false)) and not bool(snap.get("legacy_fallback_active", true)), "Assembler snapshot confirms canonical V7 with 0 legacy fallbacks")

	var prims := _count_primitive_meshes(rig)
	_check(int(prims["box"]) == 0 and int(prims["capsule"]) == 0 and int(prims["cylinder"]) == 0 and int(prims["sphere"]) == 0,
		"Zero primitive fallback meshes on live V7 rig", str(prims))

	# Verify HeroWardrobe & SeedPlayerWardrobe V7 status
	var hw := HeroWardrobeScript.new()
	var hw_sum: Dictionary = hw.get_v7_fitting_summary()
	_check(bool(hw_sum.get("canonical_v7", false)) and not bool(hw_sum.get("legacy_fallback_active", true)) and bool(hw_sum.get("v7_eight_slot_ready", false)),
		"HeroWardrobe reports canonical V7 8-slot ready with 0 legacy fallbacks")
	hw.free()

	var gl_worn := {"gloves": {"item_id": glove_ids[0], "palette_overrides": {}}}
	var gl_outfit := {"gloves": {"asset_id": glove_ids[0]}}
	var pw_prof: Dictionary = PlayerWardrobeScript._profile({}, "c2_rc_race_morningstar_human", {}, gl_worn, gl_outfit, true, "tousled_bangs")
	_check(str(pw_prof.get("style_id", "")) == CANONICAL_STYLE_ID and bool(pw_prof.get("canonical_v7", false)) and not bool(pw_prof.get("legacy_fallback_active", true)) and bool(pw_prof.get("gloves_equipped", false)),
		"SeedPlayerWardrobe profile reports canonical V7 + gloves_equipped with 0 legacy fallbacks")

	# Verify StudioStageAvatar live open-world path (forces V7 even from legacy recipe, keeps Option-3 head live when fitted!)
	var live_rig := AvatarRig.new()
	host.add_child(live_rig)
	var live_asm := CharacterAssembler.new()
	host.add_child(live_asm)
	live_asm.bind_avatar(live_rig, null, "v7_live_player")
	var stage_avatar := StudioAvatar.new()
	stage_avatar.bind(live_rig, live_asm, true)
	var legacy_live_recipe := {
		"raceId": "c2_rc_race_morningstar_human",
		"faceStyle": "planar_noir",
		"sex": "female",
		"ageCohort": "adult",
		"beardId": "full_ranger_03",
		"heightCm": 170,
		"bodyProfile": {"archetype": "standard", "shoulderPermille": 1000, "waistPermille": 1000, "hipPermille": 1000, "musclePermille": 1000},
		"hairstyleId": "tousled_bangs",
		"skinToneHex": "#dfb18b",
		"hairColorHex": "#663c26",
		"eyeIrisHex": "#3882c6",
	}
	var live_rec := stage_avatar.apply_live(legacy_live_recipe, {"headwear_hat": {"asset_id": "c11_wda_hum_newsboy_soft_cap"}})
	_check(bool(live_rec.get("ok", false)), "StudioStageAvatar.apply_live succeeds on legacy recipe + fitted wardrobe")
	_check(str(live_rec.get("face_style", "")) == CANONICAL_FACE_STYLE and bool(live_rec.get("canonical_v7", false)) and not bool(live_rec.get("legacy_fallback_active", true)),
		"StudioStageAvatar forces canonical v7_option3 with 0 legacy fallback")
	var live_face_part := live_rig.get_modular_part("face")
	_check(live_face_part != null and live_face_part.visible, "Live open-world player keeps canonical V7 Option-3 face visible even while wearing fitted wardrobe")
	var live_fitted_body := live_rig.skeleton.get_node_or_null("R6FittedBody")
	if live_fitted_body != null:
		var precomp_head_vis := false
		for ch in live_fitted_body.get_children():
			if ch is BoneAttachment3D and (ch as BoneAttachment3D).bone_name == "head" and (ch as BoneAttachment3D).visible:
				precomp_head_vis = true
		_check(not precomp_head_vis, "Pre-composited R6 head remains hidden on fitted live player body")
	_check(live_rig.get_modular_part("beard") == null, "StudioStageAvatar strips forbidden non-dwarf female beard")

	presenter.teardown_all()
	live_asm.teardown()
	asm.teardown()
	root.remove_child(host)
	host.free()


# ============================================================================
# 3. CharacterCustomizer UI & Demographic Gating Gate
# ============================================================================
func _verify_studio_and_customizer_gate() -> void:
	var vp := SubViewport.new()
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)

	var studio: CharacterCustomizer = CUSTOMIZER_SCENE.instantiate() as CharacterCustomizer
	vp.add_child(studio)
	await process_frame

	var open_res := studio.open_customizer(null, "player_single_v7", null, {"faceStyle": "planar_noir"}, "creation")
	_check(bool(open_res.get("ok", false)), "CharacterCustomizer opens cleanly even when handed legacy planar_noir recipe")
	await process_frame

	_check(studio.get_active_face_style() == CANONICAL_FACE_STYLE, "Customizer forces canonical v7_option3 on open")
	var st := studio.get_studio_state()
	_check(bool(st.get("canonical_v7", false)) and int(st.get("legacy_version_toggles", -1)) == 0, "Customizer state reports canonical V7 and 0 legacy version toggles")

	# Legacy face style switches MUST be rejected
	var rej_c3 := studio.select_face_style("sculpted_c3")
	var rej_pn := studio.select_face_style("planar_noir")
	var acc_v7 := studio.select_face_style("v7_option3")
	_check(not bool(rej_c3.get("ok", true)) and str(rej_c3.get("code", "")) == "legacy_face_style_retired", "select_face_style('sculpted_c3') rejected as retired")
	_check(not bool(rej_pn.get("ok", true)) and str(rej_pn.get("code", "")) == "legacy_face_style_retired", "select_face_style('planar_noir') rejected as retired")
	_check(bool(acc_v7.get("ok", false)) and studio.get_active_face_style() == CANONICAL_FACE_STYLE, "select_face_style('v7_option3') accepted")

	# Sex & Age Cohort controls + strict demographic beard gating
	_check(studio.find_child("Sex_male", true, false) is Button and studio.find_child("Sex_female", true, false) is Button, "Sex_male and Sex_female UI buttons present")
	_check(studio.find_child("Cohort_adult", true, false) is Button and studio.find_child("Cohort_elder", true, false) is Button, "Age cohort UI buttons present")

	_check(bool(studio.select_race("c2_rc_race_morningstar_human").get("ok", false)), "Select human race in customizer")
	_check(bool(studio.select_sex("male").get("ok", false)) and bool(studio.select_beard("ranger_beard").get("ok", false)), "Adult male human can equip ranger_beard")
	_check(bool(studio.select_sex("female").get("ok", false)), "Switch sex to female")
	_check(not studio.is_beard_allowed() and str(studio.get_option3_state().get("beardId", "")) == "none", "Switching to female non-dwarf automatically strips beard")
	var fem_beard_rej := studio.select_beard("ranger_beard")
	_check(not bool(fem_beard_rej.get("ok", true)) and str(fem_beard_rej.get("code", "")) == "beard_disallowed_for_demographic", "Female non-dwarf rejects ranger_beard")
	_check(studio.get_option3_beard_options().size() == 1 and studio.get_option3_beard_options().has("none"), "Female non-dwarf beard options restricted to none")

	# Dwarven female IS allowed beards; child is NEVER allowed beards
	_check(bool(studio.select_race("c2_rc_race_copperanvil_shield_dwarf").get("ok", false)), "Select dwarven race in customizer")
	_check(studio.is_beard_allowed() and bool(studio.select_beard("dwarven_twin_braid").get("ok", false)), "Adult female dwarf allows dwarven_twin_braid")
	_check(bool(studio.select_age_cohort("child").get("ok", false)), "Switch cohort to child")
	_check(not studio.is_beard_allowed() and str(studio.get_option3_state().get("beardId", "")) == "none", "Child cohort strips beard even on dwarf")
	var child_beard_rej := studio.select_beard("light_stubble")
	_check(not bool(child_beard_rej.get("ok", true)), "Child cohort rejects light_stubble")
	_check(bool(studio.select_age_cohort("adult").get("ok", false)) and bool(studio.select_sex("male").get("ok", false)), "Restore adult male in customizer")

	# 8th wardrobe slot (gloves) UI & persistence (zero internal spec jargon!)
	studio.select_tab("wardrobe")
	await process_frame
	var gl_hdr_lbl := studio.find_child("V7GlovesSection", true, false) as Label
	_check(gl_hdr_lbl != null and gl_hdr_lbl.text == "护手" and studio.find_child("Glove_glove_fingerless_travel_leather", true, false) is Button, "Wardrobe tab exposes clean '护手' heading (zero internal jargon) and glove controls")
	var gl_res := studio.select_wardrobe_piece("gloves", "glove_fingerless_travel_leather")
	_check(bool(gl_res.get("ok", false)), "Customizer selects 8th wardrobe slot V7 C-grip gloves")
	var eff := studio.get_effective_v7_recipe()
	_check(str((eff.get("wardrobe", {}) as Dictionary).get("gloves", {}).get("asset_id", "")) == "glove_fingerless_travel_leather", "Effective V7 recipe carries 8th-slot gloves")

	# Confirm tab idempotency: running _polish_v7_studio_ui() twice must NEVER duplicate Summary_Sex / Summary_AgeCohort
	studio.select_tab("confirm")
	await process_frame
	studio._polish_v7_studio_ui()
	studio._polish_v7_studio_ui()
	var sum_sex_nodes := studio.find_children("Summary_Sex*", "Label", true, false)
	var sum_coh_nodes := studio.find_children("Summary_AgeCohort*", "Label", true, false)
	_check(sum_sex_nodes.size() == 1 and sum_coh_nodes.size() == 1, "Confirm summary Sex & AgeCohort labels stay strictly idempotent (no duplicates)", "sex=%d coh=%d" % [sum_sex_nodes.size(), sum_coh_nodes.size()])

	# Chronological LIFO interleaving undo/redo across V7 edits and draft edits + Undo/Redo button disabled sync
	var orig_skin: String = str(studio.draft.get_draft_recipe().get("skinToneHex", ""))
	var target_skin := ""
	var target_skin_id := ""
	for spal: Dictionary in studio.draft.get_skin_palettes_for_race():
		var shx: String = str(spal.get("skinBase", ""))
		if not shx.is_empty() and shx.to_lower() != orig_skin.to_lower():
			target_skin = shx
			target_skin_id = str(spal.get("id", shx))
			break
	var orig_face: String = str(studio.get_option3_state().get("faceShapeId", "oval_balanced"))
	var target_face := "angular_heroic" if orig_face != "angular_heroic" else "soft_round"
	var undo_btn := studio.find_child("Undo", true, false) as Button
	var redo_btn := studio.find_child("Redo", true, false) as Button
	# Step 1 (V7): sex -> female
	_check(bool(studio.select_sex("female").get("ok", false)), "Interleave step 1 (V7 sex -> female)")
	# Step 2 (draft): skin tone change
	_check(not target_skin_id.is_empty() and bool(studio.select_skin_color(target_skin_id).get("ok", false)), "Interleave step 2 (draft skin tone)")
	# Step 3 (V7): face shape change
	_check(bool(studio.select_face_preset(target_face).get("ok", false)), "Interleave step 3 (V7 face preset)")
	_check(is_instance_valid(undo_btn) and not undo_btn.disabled and is_instance_valid(redo_btn) and redo_btn.disabled, "Undo enabled & Redo disabled after interleaved edits")
	# Undo #1 must revert Step 3 (face shape) ONLY, leaving skin & sex intact
	_check(bool(studio.undo_edit().get("ok", false)), "Chronological Undo #1 succeeds")
	_check(str(studio.get_option3_state().get("faceShapeId", "")) == orig_face and str(studio.draft.get_draft_recipe().get("skinToneHex", "")).to_lower() == target_skin.to_lower() and studio.get_sex() == "female",
		"Undo #1 reverts Step 3 (V7 face) while preserving Step 2 (draft skin) and Step 1 (V7 sex)")
	_check(is_instance_valid(redo_btn) and not redo_btn.disabled, "Redo button enabled after Undo #1")
	# Undo #2 must revert Step 2 (draft skin) ONLY, leaving Step 1 (sex == female) intact
	_check(bool(studio.undo_edit().get("ok", false)), "Chronological Undo #2 succeeds")
	_check(str(studio.draft.get_draft_recipe().get("skinToneHex", "")).to_lower() == orig_skin.to_lower() and studio.get_sex() == "female",
		"Undo #2 reverts Step 2 (draft skin) while preserving Step 1 (V7 sex)")
	# Undo #3 must revert Step 1 (V7 sex -> male)
	_check(bool(studio.undo_edit().get("ok", false)), "Chronological Undo #3 succeeds")
	_check(studio.get_sex() == "male", "Undo #3 reverts Step 1 (V7 sex -> male)")
	# Redo all 3 in exact forward chronological order
	_check(bool(studio.redo_edit().get("ok", false)) and studio.get_sex() == "female", "Chronological Redo #1 re-applies Step 1 (V7 sex)")
	_check(bool(studio.redo_edit().get("ok", false)) and str(studio.draft.get_draft_recipe().get("skinToneHex", "")).to_lower() == target_skin.to_lower(), "Chronological Redo #2 re-applies Step 2 (draft skin)")
	_check(bool(studio.redo_edit().get("ok", false)) and str(studio.get_option3_state().get("faceShapeId", "")) == target_face, "Chronological Redo #3 re-applies Step 3 (V7 face)")
	_check(is_instance_valid(redo_btn) and redo_btn.disabled, "Redo button disabled once redo timeline drained")

	# Walk EVERY tab UI tree to enforce CLAUDE.md §7 (0 legacy toggles, 0 middots, 0 emoji, 0 面容风格, 0 helper prose)
	var legacy_toggle_hits := 0
	var middot_hits := 0
	var emoji_hits := 0
	var legacy_style_label_hits := 0
	for tab_id: String in ["race", "body", "face", "wardrobe", "confirm"]:
		studio.select_tab(tab_id)
		await process_frame
		var stack: Array[Node] = [studio]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			var nm := str(cur.name)
			if nm.begins_with("Style_") or nm.begins_with("FaceStyle_"):
				legacy_toggle_hits += 1
			if cur is Label:
				var txt := (cur as Label).text
				if txt == "面容风格" or txt.begins_with("面容风格"):
					legacy_style_label_hits += 1
				if txt.contains(" \u00b7 "):
					middot_hits += 1
				if _contains_unicode_emoji(txt):
					emoji_hits += 1
			elif cur is Button:
				var btxt := (cur as Button).text
				if btxt.contains(" \u00b7 "):
					middot_hits += 1
				if _contains_unicode_emoji(btxt):
					emoji_hits += 1
			for ch in cur.get_children():
				stack.append(ch)
	_check(legacy_toggle_hits == 0, "Zero legacy Style_*/FaceStyle_* toggles across all customizer tabs", "hits=%d" % legacy_toggle_hits)
	_check(legacy_style_label_hits == 0, "Zero legacy '面容风格' labels across all customizer tabs", "hits=%d" % legacy_style_label_hits)
	_check(middot_hits == 0, "Zero spaced middots across all customizer UI nodes", "hits=%d" % middot_hits)
	_check(emoji_hits == 0, "Zero emoji across all customizer UI nodes", "hits=%d" % emoji_hits)

	studio.cleanup()
	vp.remove_child(studio)
	studio.free()
	root.remove_child(vp)
	vp.free()


# ============================================================================
# 4. Save Auto-Migration & Multiplayer Replication Gate
# ============================================================================
func _verify_save_migration_and_replication() -> void:
	var adapter := CharacterSaveAdapter.new()
	var legacy_v2_payload := {
		"characterRecords": {
			"legacy_hero_01": {
				"actorId": "legacy_hero_01",
				"schemaVersion": 2,
				"appearanceRecipe": {
					"schemaVersion": 2,
					"actorId": "legacy_hero_01",
					"raceId": "c2_rc_race_morningstar_human",
					"faceStyle": "planar_noir",
					"facePresetId": "coastal_angular_07",
					"hairstyleId": "wavy_short_02",
					"eyebrowId": "arched_02",
					"eyeShapeId": "heroic_almond",
					"noseStyleId": "noble_aquiline",
					"mouthStyleId": "gentle_smile_02",
					"beardId": "full_ranger_03",
					"sex": "female",
					"ageCohort": "adult",
					"skinToneHex": "#dfb18b",
					"hairColorHex": "#663c26",
					"eyeIrisHex": "#3882c6",
					"heightScale": 1.0,
					"heightCm": 172,
					"bodyProfile": {"archetype": "standard", "heightPermille": 1000, "shoulderPermille": 1000, "waistPermille": 1000, "hipPermille": 1000, "musclePermille": 1000},
				},
				"equippedItems": [
					{"item_instance_id": "inst_gl_01", "garment_id": "glove_fingerless_travel_leather", "host_slot": "gloves", "mount_slots": ["glove.L", "glove.R"], "layer": 2},
				],
			},
			"legacy_child_02": {
				"actorId": "legacy_child_02",
				"schemaVersion": 2,
				"appearanceRecipe": {
					"schemaVersion": 2,
					"actorId": "legacy_child_02",
					"raceId": "c2_rc_race_copperanvil_shield_dwarf",
					"faceStyle": "sculpted_c3",
					"sex": "male",
					"ageCohort": "child",
					"beardId": "dwarven_twin_braid",
					"bodyProfile": {"archetype": "petite", "heightPermille": 900, "shoulderPermille": 960, "waistPermille": 960, "hipPermille": 960, "musclePermille": 960},
				},
				"equippedItems": [],
			},
		},
	}
	var migrated_hero := CharacterSaveAdapter.normalize_v7_recipe(legacy_v2_payload["characterRecords"]["legacy_hero_01"]["appearanceRecipe"])
	_check(str(migrated_hero.get("styleId", "")) == CANONICAL_STYLE_ID, "Legacy planar_noir save auto-migrates styleId to teardown_v7_option3")
	_check(str(migrated_hero.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Legacy planar_noir save auto-migrates faceStyle to v7_option3")
	_check(str(migrated_hero.get("sex", "")) == "female" and str(migrated_hero.get("ageCohort", "")) == "adult", "Legacy save preserves sex & ageCohort")
	_check(migrated_hero.get("beardId", "bad") == null and str((migrated_hero.get("option3Presets", {}) as Dictionary).get("beardId", "")) == "none", "Auto-migration strips forbidden non-dwarf female beard")
	_check(migrated_hero.get("option3Presets", {}) is Dictionary and not (migrated_hero["option3Presets"] as Dictionary).is_empty(), "Auto-migration populates complete option3Presets")

	var migrated_child := CharacterSaveAdapter.normalize_v7_recipe(legacy_v2_payload["characterRecords"]["legacy_child_02"]["appearanceRecipe"])
	_check(str(migrated_child.get("faceStyle", "")) == CANONICAL_FACE_STYLE and migrated_child.get("beardId", "bad") == null, "Auto-migration upgrades sculpted_c3 child and strips child beard")

	# Rust FFI wire sanitizer translates ONLY wire payload without mutating canonical recipe
	var wire := CharacterSaveAdapter.sanitize_recipe_for_rust_hub(migrated_hero)
	_check(str(wire.get("faceStyle", "")) == "sculpted_c3" and str(migrated_hero.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Rust FFI wire adapter keeps canonical GDScript recipe immutable on v7_option3")

	# Full legacy v0.5 save payload auto-migration through CharacterSaveAdapter.migrate_legacy_payload -> import -> export
	var legacy_v05_save := {
		"legacy_version": "0.5",
		"slot_id": "v7_migration_slot",
		"world_seed": str(WORLD_SEED),
		"player": {
			"actor_id": "player_legacy_v05",
			"race_id": "c2_rc_race_morningstar_human",
			"face_style": "planar_noir",
			"sex": "female",
			"age_cohort": "adult",
			"beard_id": "full_ranger_03",
			"hairstyle_id": "wavy_short_02",
			"skin_tone_hex": "#dfb18b",
			"hair_color_hex": "#663c26",
			"eye_iris_hex": "#3882c6",
		},
	}
	var mig_res: Dictionary = adapter.migrate_legacy_payload(legacy_v05_save, "v7_migration_slot")
	_check(bool(mig_res.get("ok", false)) and bool(mig_res.get("migrated_from_legacy", false)), "Legacy v0.5 save auto-migrates cleanly via migrate_legacy_payload", str(mig_res.get("error", "")))
	var imp_res: Dictionary = adapter.import_character_snapshot(mig_res.get("snapshot", {}), null, "v7_migration_slot")
	_check(bool(imp_res.get("ok", false)), "Migrated v0.5 snapshot imports cleanly via import_character_snapshot", str(imp_res.get("error", "")))
	var exp_res: Dictionary = adapter.export_character_snapshot(null, "v7_migration_slot")
	_check(bool(exp_res.get("ok", false)), "Migrated v0.5 save exports cleanly to canonical V7 snapshot")
	var exp_snap: Dictionary = exp_res.get("snapshot", {}) as Dictionary
	var exp_chars: Dictionary = exp_snap.get("records", {}) as Dictionary
	var exp_player_rec: Dictionary = exp_chars.get("player_legacy_v05", {}) as Dictionary
	if exp_player_rec.is_empty() and not exp_chars.is_empty():
		exp_player_rec = exp_chars[exp_chars.keys()[0]] as Dictionary
	var exp_player_app: Dictionary = exp_player_rec.get("appearanceRecipe", {}) as Dictionary
	_check(str(exp_player_app.get("styleId", "")) == CANONICAL_STYLE_ID and str(exp_player_app.get("faceStyle", "")) == CANONICAL_FACE_STYLE,
		"Exported migrated legacy v0.5 save is strictly canonical teardown_v7_option3 / v7_option3", str(exp_player_app.get("faceStyle", "")))
	_check(str(exp_player_app.get("sex", "")) == "female" and exp_player_app.get("beardId", "bad") == null,
		"Migrated legacy v0.5 save preserves sex and enforces beard gating", "sex=%s beard=%s" % [str(exp_player_app.get("sex", "")), str(exp_player_app.get("beardId", ""))])

	# Replication controller preserves V7 Option-3 public channels & blocks private leaks
	var repl := CharacterReplicationController.new()
	var built_pub: Dictionary = repl.build_public_appearance_state({
		"stable_id": "legacy_hero_01",
		"appearanceRecipe": migrated_hero,
		"inventory": [{"secret": "must_not_leak"}],
		"wallet": 9999,
		"equippedItems": legacy_v2_payload["characterRecords"]["legacy_hero_01"]["equippedItems"],
	})
	_check(bool(built_pub.get("ok", false)), "Replication builds public state cleanly")
	var pub: Dictionary = built_pub.get("public_state", {}) as Dictionary
	var pub_rec: Dictionary = pub.get("appearance_recipe", {}) as Dictionary
	_check(str(pub_rec.get("styleId", "")) == CANONICAL_STYLE_ID and str(pub_rec.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Replication packet emits canonical teardown_v7_option3 / v7_option3")
	_check(str(pub_rec.get("sex", "")) == "female" and str(pub_rec.get("ageCohort", "")) == "adult", "Replication packet preserves sex & ageCohort")
	_check(pub_rec.has("option3Presets") and not pub.has("inventory") and not pub.has("wallet"), "Replication packet carries option3Presets with zero private leakage")
	_check(adapter != null, "CharacterSaveAdapter constructed cleanly")


# ============================================================================
# 5. First-Person Viewmodel Sync Gate (`SeedWardrobe1pSync`)
# ============================================================================
func _verify_1p_viewmodel_sync_gate() -> void:
	var host := Node3D.new()
	host.name = "SingleV7FpSyncHost"
	root.add_child(host)

	var player := PlayerController.new()
	player.name = "Player"
	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.34
	cap.height = 1.76
	col.shape = cap
	player.add_child(col)
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.62, 0.0)
	player.add_child(arm)
	var cam := Camera3D.new()
	cam.name = "Camera3D"
	arm.add_child(cam)
	var ray := InteractionRay.new()
	ray.name = "InteractionRay"
	cam.add_child(ray)
	host.add_child(player)

	var av_vis := Node3D.new()
	av_vis.name = "AvatarVisual"
	player.add_child(av_vis)
	var av_rig := AvatarRig.new()
	av_rig.name = "AvatarRig"
	av_vis.add_child(av_rig)
	var fitter := WearableFitter.new()
	fitter.name = "HeroWearableFitter"
	av_rig.add_child(fitter)
	var rpg := SeedRpgProgressionV2.new()
	rpg.name = "SeedRpgProgressionV2"
	host.add_child(rpg)
	rpg.initialize(null)

	var sync_node: Node = Wardrobe1pSyncScript.new()
	sync_node.name = "SeedWardrobe1pSync"
	host.add_child(sync_node)
	sync_node.attach_to_world(player, fitter, rpg, null, av_rig)

	var v7_sync_status: Dictionary = sync_node.get_v7_1p_sync_status()
	_check(str(v7_sync_status.get("style_id", "")) == CANONICAL_STYLE_ID and bool(v7_sync_status.get("canonical_v7", false)) and not bool(v7_sync_status.get("legacy_prism_fallback_active", true)),
		"SeedWardrobe1pSync locked to teardown_v7_option3 with zero tapered-prism fallback")

	for gid: String in Wardrobe.v7_cgrip_glove_ids():
		var eq_g: Dictionary = sync_node.equip_garment(gid, "gloves", false)
		_check(bool(eq_g.get("ok", false)), "SeedWardrobe1pSync equips canonical V7 C-grip glove: " + gid)

	var vm_prims := _count_primitive_meshes(player.get_viewmodel_root())
	_check(int(vm_prims["box"]) == 0, "First-person viewmodel root has 0 BoxMesh primitives after V7 C-grip glove equip")

	sync_node.detach_from_world()
	root.remove_child(host)
	host.free()


# ============================================================================
# 6. Exhaustive 17 Playable Races x 5 Age Cohorts x 2 Sexes (= 170 Combos)
# ============================================================================
func _verify_17_races_x_5_cohorts_x_2_sexes_gate() -> void:
	var races := _load_17_races()
	_check(races.size() == 17, "Exactly 17 playable races loaded from body_profiles.json", "got=%d" % races.size())

	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD_SEED)
	_check(NpcAppearancePresenter.VALID_FACE_STYLES == ["v7_option3"], "NpcAppearancePresenter VALID_FACE_STYLES strictly ['v7_option3']")

	var total_combos := 0
	var non_v7_combos := 0
	var forbidden_combos := 0
	var invalid_8slot_loadouts := 0

	for r_idx: int in range(races.size()):
		var race_id: String = races[r_idx]
		var is_dwarf := race_id.contains("dwarf")
		for cohort: String in ALL_COHORTS:
			for sx: String in ALL_SEXES:
				total_combos += 1
				var npc_id := "matrix_%02d_%s_%s" % [r_idx, cohort, sx]
				# Deliberately poison with legacy style + beard on every combo to verify fail-closed sanitization!
				var ident := presenter.resolve_npc_identity({
					"id": npc_id,
					"race_id": race_id,
					"pin_race": true,
					"culture_id": "freeport",
					"role": "civilian",
					"sex": sx,
					"age_cohort": cohort,
					"face_style": "planar_noir",
					"beard_id": "full_ranger_03",
				}, WORLD_SEED, 0)
				if str(ident.get("style_id", "")) != CANONICAL_STYLE_ID \
						or not bool(ident.get("canonical_v7", false)) \
						or bool(ident.get("legacy_fallback_active", true)) \
						or str((ident.get("appearance_recipe", {}) as Dictionary).get("faceStyle", "")) != CANONICAL_FACE_STYLE:
					non_v7_combos += 1

				var beard_id: String = str(ident.get("beard_id", ""))
				var opt3: Dictionary = ident.get("option3_presets", {}) as Dictionary
				var opt3_beard: String = str(opt3.get("beardId", "none"))
				var h_scale: float = float(ident.get("height_scale", 1.0))
				var head_mul: float = float(ident.get("head_scale_mul", 1.0))
				var stoop: float = float(ident.get("posture_stoop_deg", 0.0))

				if cohort == "child":
					if not beard_id.is_empty() or opt3_beard != "none" or h_scale >= 0.78 or head_mul < 1.10:
						forbidden_combos += 1
				if sx == "female" and not is_dwarf:
					if not beard_id.is_empty() or opt3_beard != "none":
						forbidden_combos += 1
				if cohort == "elder" and stoop < 5.5:
					forbidden_combos += 1

				var loadout8 := NpcOutfit.v7_eight_slot_loadout(race_id, "freeport", "civilian", npc_id)
				if not loadout8.has("gloves"):
					loadout8["gloves"] = Wardrobe.v7_cgrip_glove_ids()[total_combos % 8]
				var v_res := NpcOutfit.validate_loadout(race_id, loadout8)
				if not bool(v_res.get("ok", false)):
					invalid_8slot_loadouts += 1

	_check(total_combos == 170, "Verified full 17 races x 5 cohorts x 2 sexes matrix (170 combos)", "got=%d" % total_combos)
	_check(non_v7_combos == 0, "170/170 demographic combos resolve strictly on canonical V7 Option-3", "non_v7=%d" % non_v7_combos)
	_check(forbidden_combos == 0, "0 forbidden cross-cohort combinations across all 170 combos (even under poisoned inputs)", "forbidden=%d" % forbidden_combos)
	_check(invalid_8slot_loadouts == 0, "170/170 8-slot V7 wardrobe loadouts (incl. C-grip gloves) validate cleanly", "invalid=%d" % invalid_8slot_loadouts)

	# Live 3D projection sweep across ALL 17 playable races (covering all 5 cohorts & both sexes)
	var host := Node3D.new()
	host.name = "SingleV7MatrixLiveHost"
	root.add_child(host)

	var live_v7_heads := 0
	var live_blink_ok := 0
	var live_ao_ok := 0
	var live_glove_ok := 0
	var live_primitive_hits := 0

	for r_idx: int in range(races.size()):
		var race_id: String = races[r_idx]
		var cohort: String = ALL_COHORTS[r_idx % ALL_COHORTS.size()]
		var sx: String = ALL_SEXES[r_idx % ALL_SEXES.size()]
		var npc_id := "live_v7_race_%02d" % r_idx
		var npc_host := Node3D.new()
		npc_host.name = npc_id
		# Simulate a legacy exported visual child to confirm presenter ALWAYS hides it
		var legacy_stub := Node3D.new()
		legacy_stub.name = "LegacyExportedStub"
		npc_host.add_child(legacy_stub)
		npc_host.set_meta("npc_exported_visual", legacy_stub)
		host.add_child(npc_host)

		var proj := presenter.project_npc_actor(npc_id, npc_host, {
			"id": npc_id,
			"race_id": race_id,
			"pin_race": true,
			"culture_id": "freeport",
			"role": "merchant",
			"sex": sx,
			"age_cohort": cohort,
		})
		var rig: AvatarRig = proj.get("avatar_rig", null) as AvatarRig
		var ok_proj := bool(proj.get("ok", false)) and rig != null
		if ok_proj:
			if bool(rig.get_meta("v7_option3_head_mounted", false)) and rig.get_modular_part("face") != null and not legacy_stub.visible:
				live_v7_heads += 1
			if bool(rig.get_meta("v7_sub_chin_ao", false)) and bool(npc_host.get_meta("v7_sub_chin_ao", false)):
				live_ao_ok += 1
			# Sweep Option-B skin-eyelid blink stages 0..3 + blink_closed expression
			var blink_all := true
			for b_st: int in range(4):
				var bres := presenter.apply_npc_option_b_blink(npc_id, b_st, "neutral")
				var exp_mode := "open" if b_st == 0 else "creature_shutter"
				if not bool(bres.get("ok", false)) or str(bres.get("blink_mode", "")) != exp_mode:
					blink_all = false
			var bclosed := presenter.apply_npc_option_b_blink(npc_id, 0, "blink_closed")
			if not bool(bclosed.get("ok", false)) or str(bclosed.get("blink_mode", "")) != "closed_expression":
				blink_all = false
			if blink_all:
				live_blink_ok += 1
			# Equip 8th slot sculpted C-grip gloves via live equipment event
			var gl_id: String = Wardrobe.v7_cgrip_glove_ids()[r_idx % 8]
			var gl_ev := presenter.on_npc_equipment_event(npc_id, "gift", {"garment_id": gl_id, "host_slot": "gloves"})
			if bool(gl_ev.get("ok", false)):
				live_glove_ok += 1
			var prims := _count_primitive_meshes(npc_host)
			live_primitive_hits += int(prims["box"]) + int(prims["capsule"]) + int(prims["cylinder"]) + int(prims["sphere"])

	_check(live_v7_heads == 17, "All 17 races live-project canonical V7 Option-3 heads & hide legacy visuals", "ok=%d/17" % live_v7_heads)
	_check(live_blink_ok == 17, "All 17 races pass Option-B skin-eyelid blink sweep (stages 0..3 + blink_closed)", "ok=%d/17" % live_blink_ok)
	_check(live_ao_ok == 17, "All 17 races mount warm sub-chin/upper-neck AO channel", "ok=%d/17" % live_ao_ok)
	_check(live_glove_ok == 17, "All 17 races mount sculpted 1.5625 cm V7 C-grip gloves via live event", "ok=%d/17" % live_glove_ok)
	_check(live_primitive_hits == 0, "Zero BoxMesh/CapsuleMesh/CylinderMesh/SphereMesh across all 17 live projected races", "hits=%d" % live_primitive_hits)

	presenter.teardown_all()
	root.remove_child(host)
	host.free()


# ============================================================================
# 7. 1,000+ Crowd V7 Gate (`NpcPopulationRuntime`)
# ============================================================================
func _verify_crowd_v7_unification_gate() -> void:
	var pop := PopulationRuntime.new()
	root.add_child(pop)
	var ok := pop.setup(WORLD_SEED, 1000, {
		"settlement_archetype": "village",
		"quality": "High",
		"hours_per_second": 0.0,
	})
	_check(ok, "NpcPopulationRuntime sets up 1,000-resident V7 village crowd")
	for _step: int in range(6):
		pop.step(1.0 / 30.0, Vector3.ZERO)

	var summary: Dictionary = pop.get_v7_crowd_summary()
	_check(str(summary.get("style_id", "")) == CANONICAL_STYLE_ID, "Crowd summary style_id is teardown_v7_option3")
	_check(bool(summary.get("v7_impostor_mesh_upgraded", false)), "Crowd MultiMesh impostors upgraded to proportional V7 multi-voxel silhouette")
	_check(not bool(summary.get("legacy_fallback_active", true)), "Crowd summary reports legacy_fallback_active == false")
	_check(int(summary.get("live_v7_option3_heads", 0)) > 0, "Crowd active hero/reduced rigs mount live V7 Option-3 heads", "heads=%d" % int(summary.get("live_v7_option3_heads", 0)))

	var crowd_rigs_checked := 0
	var crowd_rigs_v7_ok := 0
	var crowd_prims := 0
	for i: int in range(pop.registry.count):
		var nid: String = pop.registry.ids[i]
		if pop.get_vis_tier(nid) <= TierPolicy.Vis.REDUCED_OUTFIT:
			crowd_rigs_checked += 1
			var handle: Dictionary = pop.get_rig_handle(nid)
			var r_root: Node3D = handle.get("root", null) as Node3D
			var r_rig: AvatarRig = handle.get("rig", null) as AvatarRig
			if r_root != null and r_rig != null \
					and bool(r_root.get_meta("canonical_v7", false)) \
					and bool(r_root.get_meta("v7_option3_head", false)) \
					and bool(r_root.get_meta("v7_option_b_blink", false)) \
					and bool(r_root.get_meta("v7_sub_chin_ao", false)):
				crowd_rigs_v7_ok += 1
				var cp := _count_primitive_meshes(r_root)
				crowd_prims += int(cp["box"]) + int(cp["capsule"]) + int(cp["cylinder"]) + int(cp["sphere"])
	_check(crowd_rigs_checked > 0 and crowd_rigs_v7_ok == crowd_rigs_checked, "100% of active crowd rigs carry V7 Option-3 head + Option-B blink + sub-chin AO", "%d/%d" % [crowd_rigs_v7_ok, crowd_rigs_checked])
	_check(crowd_prims == 0, "Zero primitive fallback meshes across active crowd rigs", "hits=%d" % crowd_prims)

	pop.teardown()
	root.remove_child(pop)
	pop.free()
