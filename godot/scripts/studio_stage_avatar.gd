extends RefCounted

const Hero := preload("res://scripts/hero_wardrobe.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const Cosmetics := preload("res://scripts/studio_stage_cosmetics.gd")
const Fitter := preload("res://scripts/wearable_fitter.gd")
const CANONICAL_STYLE_ID := "teardown_v7_option3"
const CANONICAL_FACE_STYLE := "v7_option3"
const BUNDLE := "res://data/studio_parts_v1.json"
const SPLIT_SPECIES := [
	"c2_rc_race_dawn_aasimar",
	"c2_rc_race_cinder_tiefling",
	"c2_rc_race_ancient_dragonborn",
	"c2_rc_race_astral_bladekin",
	"c2_rc_race_sporelight_myconid_kin",
]
const MYCONID_RACE := "c2_rc_race_sporelight_myconid_kin"
const DRAGONBORN_RACE := "c2_rc_race_ancient_dragonborn"
const COSMETIC_SLOTS := ["face", "eye_patch", "nose_patch", "mouth_patch", "hair", "beard", "brow", "ears", "face_accessory", "species_crest"]

var rig: AvatarRig
var assembler: CharacterAssembler
var receipt := {}
var _cosmetics := Cosmetics.new()
var _segments: Array[MeshInstance3D] = []
var _outfit_signature := ""
var _species_body: Node3D
var _species_bare := false
var _fitted := false
var _body_error := ""
var _bound_reference_height_m: float = 1.79


static func _fit_body(live: bool) -> Dictionary:
	# SeedHeroFit accepts a file path. Keep the transient input private to this
	# invocation, then release it automatically with the FileAccess handle.
	var source := Cosmetics.hero_source()
	var expected := int(source.get("bytes", 0))
	if expected <= 0 or expected > 32 * 1024 * 1024:
		return {"ok": false, "error": "missing_packaged_hero"}
	var bytes := Marshalls.base64_to_raw(source.gzip).decompress(expected, FileAccess.COMPRESSION_GZIP)
	var temp := FileAccess.create_temp(FileAccess.WRITE_READ, "cinder_hero", "json")
	if not temp or bytes.size() != expected or not temp.store_buffer(bytes):
		return {"ok": false, "error": "invalid_packaged_hero"}
	temp.flush()
	var omit := PackedStringArray(source.garmentIds) if live else PackedStringArray()
	return WearableFitter.fit_hero_bundle(temp.get_path_absolute(), omit)


func bind(target: AvatarRig, assembly: CharacterAssembler, live := false) -> void:
	rig = target
	assembler = assembly
	# Reuse the native fitter, its audits and its geometry consumer. No calibration
	# mesh or preview primitive can substitute for a failed hero build.
	var fit := _fit_body(live)
	if not fit.get("ok", false):
		_body_error = fit.get("error", "missing_hero")
		return
	var source := Hero.HeroRig.new()
	_body_error = source.stage(fit)
	if not _body_error.is_empty():
		source.free()
		return
	source.apply_pose("neutral")
	# The point-sampled motion system and wearable loader must see the exact
	# cage used to inverse-bind the authored body. Resolve by name, never index.
	var skeleton := rig.skeleton
	for index in source.get_bone_count():
		var bone := source.get_bone_name(index)
		var dest := skeleton.find_bone(bone)
		var rest := source.get_bone_rest(index)
		skeleton.set_bone_rest(dest, rest)
		skeleton.set_bone_pose_position(dest, rest.origin)
		if rig.original_pivots.has(bone):
			rig.original_pivots[bone] = rest.origin
	for segment: MeshInstance3D in source.find_children("*", "MeshInstance3D", true, false):
		var bone: String = segment.get_parent().bone_name
		# The modular head includes its own recessed eyes, jaw and hair.
		if segment.get_meta("body_region") == "HEAD" and segment.get_meta("garment_id") == "":
			continue
		segment.get_parent().remove_child(segment)
		segment.set_meta("studio_bone", bone)
		segment.set_meta("preserve_authored_materials", true)
		segment.set_meta("bind_position", segment.position)
		segment.material_override = segment.material_override.duplicate()
		segment.visible = segment.get_meta("garment_id") == ""
		rig.get_or_create_anchor(bone).add_child(segment)
		_segments.append(segment)
	rig.ensure_facial_bones()
	rig.ensure_split_skirt_bones()
	var head_idx: int = skeleton.find_bone("head")
	if head_idx >= 0:
		var crown_est: float = skeleton.get_bone_global_rest(head_idx).origin.y + 0.250
		if crown_est > 1.2 and crown_est < 2.2:
			_bound_reference_height_m = crown_est
	rig.sync_v7_seam_guards(rig.active_race_id, _bound_reference_height_m)
	source.free()


func _equip(recipe: Dictionary, outfit: Dictionary) -> Dictionary:
	var body: Dictionary = recipe.get("bodyProfile", {}).duplicate()
	body["heightScale"] = recipe.get("heightScale", 1.0)
	var signature := JSON.stringify([recipe.raceId, outfit, body])
	if _outfit_signature == signature:
		return {"ok": true}
	var valid := Wardrobe.validate_outfit(recipe, outfit)
	if not valid.ok:
		return valid
	var plans := []
	for slot: String in outfit:
		var item: Dictionary = outfit[slot]
		if item.get("asset_id", "").is_empty():
			continue
		var result := Wardrobe.make_mount_plan(recipe.raceId, item.asset_id, "studio_" + slot, slot, item, body)
		if not result.ok:
			return result
		plans.append(result.plan)
	var removes := assembler.get_mounted_records().keys()
	if not plans.is_empty() or not removes.is_empty():
		var tx := assembler.prepare_batch(plans, removes)
		if not tx.ok:
			return tx
		var done := assembler.commit_tx(tx.tx_id)
		if not done.ok:
			return done
	_outfit_signature = signature
	return {"ok": true}


func _apply_species(race: String, bare: bool, fitted: bool) -> Dictionary:
	var is_split := race in SPLIT_SPECIES
	var separate := is_split or fitted
	var use_aasimar_species := race == Wardrobe.AASIMAR and not fitted
	var replace: bool = (
		not _species_body
		or _species_body.get_meta("r6_body_race_id", "") != race
		or fitted != _fitted
		or (use_aasimar_species and bare != _species_bare)
	)
	if separate and replace:
		var replacement := (
			Wardrobe.make_species_body(race, bare, rig.skeleton)
			if use_aasimar_species
			else Wardrobe.make_fitted_body(race, rig.skeleton)
		)
		if not replacement:
			return {"ok": false, "error": "missing_species_body"}
		# Always hide the pre-composited R6 head attachment so the canonical V7
		# Option-3 1.25 cm voxel head (Option-B blink, warm chin AO, Option-A hair)
		# stays live across Studio, Live Open World, and fitted 8-slot wardrobe.
		for child in replacement.get_children():
			if child is BoneAttachment3D and (child as BoneAttachment3D).bone_name == "head":
				(child as BoneAttachment3D).visible = false
		if _species_body:
			_species_body.free()
		rig.skeleton.add_child(replacement)
		_species_body = replacement
		_species_bare = bare
	elif not separate and _species_body:
		_species_body.free()
		_species_body = null
	_fitted = fitted
	return Wardrobe.mount_species_features(rig, rig.skeleton, race)


func apply(recipe: Dictionary, show_outfit: bool, hide_helmet: bool) -> Dictionary:
	if not _body_error.is_empty():
		return {"ok": false, "error": _body_error}
	if not recipe.get("raceId") is String or not recipe.get("wardrobe", {}) is Dictionary:
		return {"ok": false, "error": "invalid_studio_recipe"}
	var race: String = recipe.raceId
	var picks: Dictionary = recipe.get("wardrobe", {}).duplicate(true)
	# A demo set is never an inventory item or a substitute for an invalid
	# selection. The example bundle declares no whole-body occlusion masks.
	var demo := show_outfit and picks.is_empty()
	if not show_outfit:
		picks.clear()
	if hide_helmet:
		picks.erase("headwear_hat")
	return _apply_body(recipe, race, demo, hide_helmet, picks, false)


## Never stage, replace or delete an inventory mount on a playable avatar.
## Bind with live=true to omit every demo garment from the native fit itself.
func apply_live(recipe: Dictionary, candidate_outfit: Dictionary = {}) -> Dictionary:
	if not _body_error.is_empty():
		return {"ok": false, "error": _body_error}
	if not recipe.get("raceId") is String:
		return {"ok": false, "error": "invalid_live_recipe"}
	if not candidate_outfit.is_empty():
		var valid := Wardrobe.validate_outfit(recipe, candidate_outfit)
		if not valid.ok:
			return valid
	return _apply_body(recipe, recipe.raceId, false, true, candidate_outfit.duplicate(true), true)


func _apply_body(recipe: Dictionary, race: String, demo: bool, hide_helmet: bool, picks: Dictionary, live: bool) -> Dictionary:
	if race.is_empty() or not recipe.get("bodyProfile", {}) is Dictionary:
		return {"ok": false, "error": "invalid_studio_body"}
	# Canonical Single V7 Option-3 pipeline: normalize every studio/live recipe
	# onto v7_option3 (Option-B blinking eyes, warm sub-chin AO, Option-A hair)
	# and enforce strict sex/age-cohort demographic beard gating.
	var v7_recipe: Dictionary = recipe.duplicate(true)
	v7_recipe["styleId"] = CANONICAL_STYLE_ID
	v7_recipe["faceStyle"] = Cosmetics.V7_OPTION3_STYLE
	var sex_val: String = str(v7_recipe.get("sex", "male")).strip_edges().to_lower()
	if sex_val != "male" and sex_val != "female":
		sex_val = "male"
	var age_cohort: String = str(v7_recipe.get("ageCohort", v7_recipe.get("age_cohort", "adult"))).strip_edges().to_lower()
	if not age_cohort in ["child", "young_adult", "adult", "middle_aged", "elder"]:
		age_cohort = "adult"
	v7_recipe["sex"] = sex_val
	v7_recipe["ageCohort"] = age_cohort
	var beard_allowed: bool = age_cohort != "child" and (sex_val == "male" or race.contains("dwarf"))
	if not beard_allowed:
		v7_recipe["beardId"] = null
		if v7_recipe.get("option3Presets") is Dictionary:
			(v7_recipe["option3Presets"] as Dictionary)["beardId"] = "none"

	# Validate and unpack before committing a wardrobe swap. A missing face or
	# hair mesh must leave even the previously fitted body and its dyes intact.
	var prepared := _cosmetics.prepare(v7_recipe)
	if not prepared.ok:
		return prepared
	if not live:
		var equipped := _equip(v7_recipe, picks)
		if not equipped.ok:
			return equipped
	# Equipping V7 C-grip gloves alone preserves the editable V7 Option-3 head;
	# full-body R6 fitted outfits toggle fitted_body while still obeying V7 pitch/seams.
	var fitted := false
	for p_slot: Variant in picks.keys():
		if str(p_slot) != "gloves":
			fitted = true
			break
	var species := _apply_species(race, not demo, fitted)
	if not species.ok:
		return species
	var face := _cosmetics.apply_to(rig, v7_recipe, prepared)
	var face_style := Cosmetics.V7_OPTION3_STYLE
	var ear_id := str(v7_recipe.get("earHornAttachmentId") if v7_recipe.get("earHornAttachmentId") != null else "")
	var hair_id := str(v7_recipe.get("hairstyleId") if v7_recipe.get("hairstyleId") != null else "")
	var suppress_myconid_hair := race == MYCONID_RACE and (ear_id == "myconid_spore_cap_01" or hair_id.is_empty() or hair_id == "none" or hair_id == "shaved_close_07" or hair_id == "clean_shaved")
	var suppress_double_halo := race == Wardrobe.AASIMAR and bool(species.get("applied", false)) and ear_id == "aasimar_halo_01"
	for slot: String in COSMETIC_SLOTS:
		var part := rig.get_modular_part(slot)
		if not part:
			continue
		var vis := true
		if slot == "hair" and suppress_myconid_hair:
			vis = false
		elif slot == "ears" and suppress_double_halo:
			vis = false
		part.visible = vis
	var crown := demo and not hide_helmet and not _species_body
	if assembler.get_mounted_records().is_empty():
		var demo_tier: String = Fitter.classify_v7_hair_coexistence_tier("hero_lion_circlet", {"host_slot": "headwear_hat"}) if crown else "OPEN_CROWN"
		var demo_var: String = "hair.under_hat" if crown else str(Fitter.V7_HAIR_VARIANT_BY_TIER.get(demo_tier, "hair.default"))
		rig.apply_hair_coexistence(demo_var, "hero_lion_circlet" if crown else "")
	var height := clampf(float(v7_recipe.get("heightCm", 179)) / 100.0, 0.8, 2.6)
	if age_cohort == "child":
		height = clampf(height * 0.70, 0.8, 1.45)
	elif age_cohort == "elder":
		height = clampf(height * 0.94, 0.8, 2.5)
	var body: Dictionary = v7_recipe.get("bodyProfile", {})
	var shoulders := float(body.get("shoulderPermille", 1000)) / 1000.0
	var waist := float(body.get("waistPermille", 1000)) / 1000.0
	var hip := float(body.get("hipPermille", 1000)) / 1000.0
	var muscle := float(body.get("musclePermille", 1000)) / 1000.0
	var girth := (shoulders + waist + hip) / 3.0
	rig.scale = Vector3.ONE if fitted else Vector3(girth, height / _bound_reference_height_m, 0.6 + 0.4 * muscle)
	var v7_seam: Dictionary = rig.sync_v7_seam_guards(race, height, body)
	var body_segments := 0
	var clothes := 0
	for segment in _segments:
		var garment: String = segment.get_meta("garment_id")
		var region: String = segment.get_meta("body_region")
		var bone: String = segment.get_meta("studio_bone")
		if garment.is_empty():
			segment.visible = not _species_body and assembler.get_masked_zone_refcount(region) == 0
			if region in ["HAND_L", "HAND_R", "NECK"]:
				var skin: Color = rig.get_palette_channels().skin_living
				segment.material_override.albedo_color = skin / Color("#d2a17a")
			body_segments += int(segment.visible)
		else:
			segment.visible = not _species_body and (crown if garment == "hero_lion_circlet" else demo)
			clothes += int(segment.visible)
		# Scale in cage space, about the anatomical centreline, never from
		# independently recentered garment bounds. Always start from bind data.
		var width := girth
		if bone in ["chest", "shoulder.L", "shoulder.R"]:
			width = shoulders
		elif bone == "spine":
			width = waist
		elif bone == "pelvis":
			width = hip
		var bind_position: Vector3 = segment.get_meta("bind_position")
		segment.scale.x = width / girth
		segment.position.x = bind_position.x * segment.scale.x
	if _species_body:
		body_segments = _species_body.get_child_count()
	rig.set_meta("canonical_character_style", CANONICAL_STYLE_ID)
	rig.set_meta("v7_single_standard", true)
	rig.set_meta("v7_option_b_blink", true)
	rig.set_meta("v7_sub_chin_ao", true)
	rig.set_meta("preview_race_id", race)
	rig.set_meta("preview_sex", sex_val)
	rig.set_meta("preview_age_cohort", age_cohort)
	rig.set_meta("preview_build_id", v7_recipe.get("buildId", body.get("archetype", "standard")))
	rig.set_meta("preview_face_style", face_style)
	rig.set_meta("preview_face_preset_id", face.face)
	rig.set_meta("preview_eye_shape_id", face.eye_shape)
	rig.set_meta("preview_nose_style_id", face.nose_style)
	rig.set_meta("preview_mouth_style_id", face.mouth_style)
	rig.set_meta("preview_face_accessory_id", face.face_accessory)
	receipt = {
		"ok": true, "height_m": height, "body_segments": body_segments,
		"demo_outfit": demo, "demo_segments": clothes, "demo_crown": crown,
		"source": race if _species_body else BUNDLE, "halo": species.get("applied", false),
		"style_id": CANONICAL_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"sex": sex_val,
		"age_cohort": age_cohort,
		"option_b_blink_ready": true,
		"sub_chin_ao_active": true,
		"face_style": face_style,
		"split_species": race in SPLIT_SPECIES,
		"myconid_hair_suppressed": suppress_myconid_hair,
		"cosmetics": face, "outfit": picks, "fitted_body": fitted,
		"fit_scope": "authored_default_only" if fitted else "editable_appearance",
		"v7_rig_bound": true,
		"v7_proportion_spec": rig.proportion_spec_version,
		"v7_seam_ok": bool(v7_seam.get("ok", false)),
		"v7_pivots_intact": bool(v7_seam.get("pivots_intact", false)),
	}
	return receipt.duplicate(true)
