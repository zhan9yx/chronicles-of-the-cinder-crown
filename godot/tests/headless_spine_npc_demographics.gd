extends SceneTree

## godot --headless --path godot --script res://tests/headless_spine_npc_demographics.gd
## WP-NPC-DEMOGRAPHICS: Multi-dimensional sex x age x race NPC appearance spine test.
## Verifies SSOT rules parity, 1,000-resident settlement archetype distributions
## (capital, village, frontier_outpost), zero forbidden cross-dimension combos,
## lossless 12+ channel forwarding through NpcPopulationRuntime into
## NpcAppearancePresenter, cohort body/head/posture scaling, and clean teardown.
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")
const Population = preload("res://scripts/npc_population/npc_population_runtime.gd")
const Tier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const CosmeticsV7 = preload("res://scripts/studio_stage_cosmetics.gd")

const WORLD := 20261229
const COUNT := 1000
const DT := 1.0 / 30.0
const PLAZA := Vector3(0.0, 0.0, 0.0)
const GODOT_RULES_PATH := "res://data/characters/npc_demographic_rules.v1.json"
const ROOT_RULES_PATH := "res://../data/characters/npc_demographic_rules.v1.json"
const ARCHETYPES: Array[String] = ["capital", "village", "frontier_outpost"]

var _passed := 0
var _failed := 0
var _summary_lines: Array[String] = []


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


func _load_json(path: String) -> Dictionary:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	return parsed as Dictionary if parsed is Dictionary else {}


func _sha256_file(path: String) -> String:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return ""
	var bytes := f.get_buffer(f.get_length())
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func _matches_any_keyword(text: String, keywords: Array) -> bool:
	var low := text.to_lower()
	for kw_v: Variant in keywords:
		var kw := str(kw_v).strip_edges().to_lower()
		if not kw.is_empty() and low.contains(kw):
			return true
	return false


func _run() -> void:
	var orphan_start := _orphans()
	var node_start := _nodes()

	var rules := _verify_ssot_rules()
	_verify_wave_c6_profiles(rules)
	_verify_v7_pure_human_presets(rules)
	_verify_settlement_registries(rules)
	_verify_presenter_fallback_and_scaling(rules)
	_verify_runtime_lossless_forwarding(rules)

	await process_frame
	var orphan_delta := _orphans() - orphan_start
	var node_delta := _nodes() - node_start
	_check(orphan_delta == 0, "orphan_delta == 0", str(orphan_delta))
	_check(node_delta == 0, "node_delta == 0", str(node_delta))

	for line: String in _summary_lines:
		print(line)
	print("SPINE-NPC-DEMOGRAPHICS passed=%d failed=%d orphan_delta=%d node_delta=%d" % [_passed, _failed, orphan_delta, node_delta])
	quit(0 if _failed == 0 else 1)


func _verify_ssot_rules() -> Dictionary:
	var godot_rules := _load_json(GODOT_RULES_PATH)
	var root_rules := _load_json(ROOT_RULES_PATH)
	_check(not godot_rules.is_empty(), "godot mirror npc_demographic_rules.v1.json parses")
	_check(not root_rules.is_empty(), "root SSOT npc_demographic_rules.v1.json parses")
	var godot_sha := _sha256_file(GODOT_RULES_PATH)
	var root_sha := _sha256_file(ROOT_RULES_PATH)
	_check(not godot_sha.is_empty() and godot_sha == root_sha, "SSOT and Godot mirror JSON are byte-identical", "%s vs %s" % [root_sha.left(12), godot_sha.left(12)])

	var archetypes: Dictionary = godot_rules.get("settlement_archetypes", {}) as Dictionary
	for arch: String in ARCHETYPES:
		_check(archetypes.has(arch), "settlement archetype defined: %s" % arch)

	var prof_ov: Dictionary = godot_rules.get("profession_overlays", {}) as Dictionary
	var stat_p: Dictionary = godot_rules.get("stat_profiles", {}) as Dictionary
	var host_p: Dictionary = godot_rules.get("hostile_mob_profiles", {}) as Dictionary
	_check(godot_rules.has("profession_overlays") and godot_rules["profession_overlays"] is Dictionary and prof_ov.size() >= 16, "Wave C6 profession_overlays populated (>= 16 roles)", str(prof_ov.size()))
	_check(godot_rules.has("stat_profiles") and godot_rules["stat_profiles"] is Dictionary and stat_p.size() >= prof_ov.size(), "Wave C6 stat_profiles populated matching overlays", str(stat_p.size()))
	_check(godot_rules.has("hostile_mob_profiles") and godot_rules["hostile_mob_profiles"] is Dictionary and host_p.size() == 9, "Wave C6 hostile_mob_profiles populated (9/9 lair factions)", str(host_p.size()))
	return godot_rules


func _verify_wave_c6_profiles(rules: Dictionary) -> void:
	var prof_ov: Dictionary = rules.get("profession_overlays", {}) as Dictionary
	var stat_p: Dictionary = rules.get("stat_profiles", {}) as Dictionary
	var host_p: Dictionary = rules.get("hostile_mob_profiles", {}) as Dictionary
	var lair_doc := _load_json("res://../data/worldgen/monster_lair_templates.v1.json")
	if lair_doc.is_empty():
		lair_doc = _load_json("res://data/worldgen/monster_lair_templates.v1.json")
	var banned_balance_keys: Array[String] = [
		"xp", "xp_table", "level_curve", "skill_tree", "class_tree",
		"base_hp", "hp", "atk", "def", "damage", "formula", "mana", "stamina",
	]
	var bad_stat_entries := 0
	for sk_v: Variant in stat_p.keys():
		var sd: Dictionary = stat_p[sk_v] as Dictionary
		if str(sd.get("progression_contract", "")) != "SeedRpgProgressionV2":
			bad_stat_entries += 1
		if str(sd.get("scaling_hook", "")).is_empty():
			bad_stat_entries += 1
		for bk: String in banned_balance_keys:
			if sd.has(bk):
				bad_stat_entries += 1
		for field_k: Variant in sd.keys():
			var fv: Variant = sd[field_k]
			if fv is int or fv is float:
				bad_stat_entries += 1
	_check(bad_stat_entries == 0, "stat_profiles use SeedRpgProgressionV2 contract with zero hardcoded XP/balance numbers", str(bad_stat_entries))

	var lair_factions: Array = lair_doc.get("factions", []) as Array
	var missing_lair_factions := 0
	for lf_v: Variant in lair_factions:
		if lf_v is Dictionary:
			var lfid: String = str((lf_v as Dictionary).get("faction_id", ""))
			if not host_p.has(lfid):
				missing_lair_factions += 1
	_check(lair_factions.size() == 9 and missing_lair_factions == 0, "hostile_mob_profiles covers 9/9 monster_lair_templates factions", "factions=%d missing=%d" % [lair_factions.size(), missing_lair_factions])

	var bad_non_v7 := 0
	for hk_v: Variant in host_p.keys():
		var hk: String = str(hk_v)
		var hd: Dictionary = host_p[hk_v] as Dictionary
		if hk == "bandit_hideout":
			if str(hd.get("rig_domain", "")) != "v7_human" or not bool(hd.get("allow_v7_human_rig", false)):
				bad_non_v7 += 1
		else:
			if str(hd.get("rig_domain", "")) != "creature_bespoke" or bool(hd.get("allow_v7_human_rig", true)):
				bad_non_v7 += 1
	_check(bad_non_v7 == 0, "zero non-human hostile factions permit V7 human rig", str(bad_non_v7))

	var reg := Registry.new()
	var smith_hum: Dictionary = reg.get_profession_overlay("blacksmith", "human", "adult")
	var smith_elf: Dictionary = reg.get_profession_overlay("blacksmith", "c2_rc_race_wood_elf", "adult")
	var guard_child: Dictionary = reg.get_profession_overlay("guard", "human", "child")
	var smith_stat: Dictionary = reg.get_stat_profile("blacksmith")
	_check(not smith_hum.is_empty() and not (smith_hum.get("common_traveler_wearable_ids", []) as Array).is_empty(), "registry returns pure-human blacksmith overlay with COMMON-14 wearables")
	_check(not smith_elf.is_empty() and (smith_elf.get("common_traveler_wearable_ids", []) as Array).is_empty() and bool(smith_elf.get("wearables_stripped_for_non_human", false)), "registry strips COMMON-14 wearables from non-human blacksmith")
	_check(guard_child.is_empty(), "registry gates child cohort out of guard profession overlay")
	_check(str(smith_stat.get("progression_contract", "")) == "SeedRpgProgressionV2" and not str(smith_stat.get("scaling_hook", "")).is_empty(), "registry returns SeedRpgProgressionV2 stat profile hook")
	_check(reg.list_hostile_mob_factions().size() == 9, "registry lists all 9 hostile mob factions")
	var gob_prof: Dictionary = reg.get_hostile_mob_profile("goblin_warren_camp")
	_check(str(gob_prof.get("rig_domain", "")) == "creature_bespoke" and not bool(gob_prof.get("allow_v7_human_rig", true)), "registry hostile goblin profile enforces creature_bespoke")
	_check(reg.generate(WORLD, 64, {"hostile_variant_id": "goblin_warren_camp"}) and reg.hostile_variant_slot_of(0).is_empty(), "registry strips non-V7 hostile_variant_id from V7 town crowd")
	_check(not reg.profession_overlay_id_of(0).is_empty() and not reg.stat_profile_hook_of(0).is_empty(), "registry attaches profession_overlay_id and stat_profile_hook to residents")
	_summary_lines.append("WAVE-C6-PROFILES overlays=%d stats=%d hostile=%d bad_non_v7=%d" % [prof_ov.size(), stat_p.size(), host_p.size(), bad_non_v7])


func _verify_v7_pure_human_presets(rules: Dictionary) -> void:
	var section: Dictionary = rules.get("v7_pure_human_presets", {}) as Dictionary
	_check(not section.is_empty(), "v7_pure_human_presets section present in SSOT")
	var expected_counts := {
		"hair_presets": 38,
		"face_presets": 36,
		"child_garments": 24,
		"elder_garments": 24,
		"common_traveler_wearables": 25,
	}
	var reg := Registry.new()
	var reg_counts: Dictionary = reg.get_v7_preset_counts()
	var total_checked := 0
	var non_human_allow_leaks := 0
	var bad_race_tags := 0
	var all_ids: Array[String] = []
	var child_garment_ids: Array[String] = []
	var elder_garment_ids: Array[String] = []
	var facial_hair_ids: Array[String] = []

	var forbidden_races: Array[String] = [
		"orc", "goblin", "dragonkin", "lizardfolk", "werewolf", "troll",
		"elf", "dwarf", "fey", "undead", "fiend", "giantkin", "beastkin",
		"c2_rc_race_wood_elf", "c2_rc_race_astral_high_elf", "c2_rc_race_underdark_drow",
		"c2_rc_race_copperanvil_shield_dwarf", "c2_rc_race_deepforge_gold_dwarf",
		"c2_rc_race_diplomat_half_elf", "c2_rc_race_ironthorn_half_orc",
		"c2_rc_race_ancient_dragonborn", "c2_rc_race_cinder_tiefling",
		"c2_rc_race_dawn_aasimar", "c2_rc_race_frostspine_goliath",
		"c2_rc_race_rivervale_lightfoot_halfling", "c2_rc_race_clockwork_rock_gnome",
		"c2_rc_race_astral_bladekin", "c2_rc_race_sporelight_myconid_kin",
		"human_orc", "",
	]

	for pool_key: String in expected_counts.keys():
		var want: int = int(expected_counts[pool_key])
		var list: Array = section.get(pool_key, []) as Array
		_check(list.size() == want, "SSOT %s count == %d" % [pool_key, want], str(list.size()))
		_check(int(reg_counts.get(pool_key, -1)) == want, "Registry %s count == %d" % [pool_key, want], str(reg_counts.get(pool_key, -1)))
		for raw_item: Variant in list:
			var item: Dictionary = raw_item as Dictionary
			var iid: String = str(item.get("id", ""))
			var allowed_races: Array = item.get("allowed_races", []) as Array
			if allowed_races.size() != 1 or str(allowed_races[0]) != "human":
				bad_race_tags += 1
			all_ids.append(iid)
			total_checked += 1
			if pool_key == "child_garments":
				child_garment_ids.append(iid)
			elif pool_key == "elder_garments":
				elder_garment_ids.append(iid)
			elif pool_key == "hair_presets" and str(item.get("slot", "")) == "facial_hair":
				facial_hair_ids.append(iid)

	_check(total_checked == 147, "all 122 V7-PRESET-01..04 + 25 COMMON-14 entries present (147)", str(total_checked))
	_check(int(reg_counts.get("total", -1)) == 147, "Registry reports total 147 pure-human presets", str(reg_counts.get("total", -1)))
	_check(bad_race_tags == 0, "every single V7-PRESET-01..04 and COMMON-14 entry enforces allowed_races == ['human']", str(bad_race_tags))

	# Non-human rejection across registry & studio cosmetics helpers
	for bad_race: String in forbidden_races:
		if not reg.get_v7_pure_human_presets_for(bad_race, "male", "adult").is_empty():
			non_human_allow_leaks += 1
		if not CosmeticsV7.get_v7_pure_human_presets(bad_race, "female", "child").is_empty():
			non_human_allow_leaks += 1
		for sample_id: String in [
			"hair_univ_child_messy_crop",
			"hair_univ_elder_dwarf_banded_crest",
			"race_univ_face_adult_chiseled_cheek",
			"grm_univ_kid_linen_play_tunic",
			"grm_univ_elder_long_scholar_coat",
			"com_bag_canvas_rucksack",
		]:
			if reg.is_v7_preset_allowed(sample_id, bad_race, "male", "adult"):
				non_human_allow_leaks += 1
			if reg.is_v7_preset_allowed(sample_id, bad_race, "male", "child"):
				non_human_allow_leaks += 1
			if reg.is_v7_preset_allowed(sample_id, bad_race, "male", "elder"):
				non_human_allow_leaks += 1
			if CosmeticsV7.is_v7_pure_human_preset_allowed(sample_id, bad_race, "female", "elder"):
				non_human_allow_leaks += 1
	_check(non_human_allow_leaks == 0, "zero demihuman/monstrous race leaks across all preset guards", str(non_human_allow_leaks))

	# Cross-cohort leakage checks: child garments NEVER leak to non-child; elder garments NEVER leak to child/young_adult/adult
	var child_garment_leaks := 0
	for cid: String in child_garment_ids:
		for non_child: String in ["young_adult", "adult", "middle_aged", "elder"]:
			if reg.is_v7_preset_allowed(cid, "human", "male", non_child) or reg.is_v7_preset_allowed(cid, "human", "female", non_child):
				child_garment_leaks += 1
	_check(child_garment_leaks == 0, "child garments never leak to non-child cohorts", str(child_garment_leaks))

	var elder_garment_leaks := 0
	for eid: String in elder_garment_ids:
		for non_elder: String in ["child", "young_adult", "adult"]:
			if reg.is_v7_preset_allowed(eid, "human", "male", non_elder) or reg.is_v7_preset_allowed(eid, "human", "female", non_elder):
				elder_garment_leaks += 1
	_check(elder_garment_leaks == 0, "elder garments never leak to child/young_adult/adult cohorts", str(elder_garment_leaks))

	var facial_hair_leaks := 0
	for fid: String in facial_hair_ids:
		if reg.is_v7_preset_allowed(fid, "human", "male", "child") or reg.is_v7_preset_allowed(fid, "human", "female", "elder"):
			facial_hair_leaks += 1
	_check(facial_hair_leaks == 0, "facial_hair presets never leak to child or female", str(facial_hair_leaks))

	# Positive pure-human + sex-specific sanity checks
	_check(reg.is_v7_preset_allowed("hair_univ_child_sprout_pigtails", "human", "female", "child"), "female human child allowed sprout pigtails")
	_check(not reg.is_v7_preset_allowed("hair_univ_child_sprout_pigtails", "human", "male", "child"), "male human child rejected sprout pigtails")
	_check(reg.is_v7_preset_allowed("hair_univ_child_messy_crop", "c2_rc_race_morningstar_human", "male", "child"), "morningstar human child boy allowed messy crop")
	_check(not reg.is_v7_preset_allowed("hair_univ_child_messy_crop", "c2_rc_race_morningstar_human", "female", "child"), "morningstar human child girl rejected male-unisex messy crop")
	_check(reg.is_v7_preset_allowed("hair_univ_layered_feathered_shag", "human", "male", "adult") and reg.is_v7_preset_allowed("hair_univ_layered_feathered_shag", "human", "female", "adult"), "unisex-only hairstyle allowed for both male and female adult humans")
	_check(reg.is_v7_preset_allowed("com_bag_child_linen_knapsack", "c2_rc_race_steppe_nomad_human", "female", "child"), "steppe human child allowed child linen knapsack")
	_check(not reg.is_v7_preset_allowed("com_bag_child_linen_knapsack", "c2_rc_race_steppe_nomad_human", "female", "adult"), "steppe human adult rejected child linen knapsack")
	_check(reg.is_v7_preset_allowed("com_clk_elder_knitted_shawl", "human", "female", "elder"), "human elder allowed elder knitted shawl")
	_check(not reg.is_v7_preset_allowed("com_clk_elder_knitted_shawl", "human", "female", "child"), "human child rejected elder knitted shawl")

	# Presenter isolation check: pure humans receive preset bundles, non-humans receive ineligible empty bundle
	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD)
	var hum_child := presenter.resolve_npc_identity({
		"npc_id": "v7ph_human_child",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"sex": "female",
		"age_cohort": "child",
		"role": "civilian",
		"v7_traveler_wearable_id": "com_bag_child_linen_knapsack",
	}, WORLD)
	var hum_child_bundle: Dictionary = hum_child.get("v7_pure_human_presets", {}) as Dictionary
	_check(bool(hum_child.get("v7_pure_human_eligible", false)) and bool(hum_child_bundle.get("eligible", false)), "presenter marks pure-human child eligible for V7 presets")
	_check(str(hum_child_bundle.get("traveler_wearable_id", "")) == "com_bag_child_linen_knapsack", "presenter honors valid human child COMMON-14 item")
	_check(str(hum_child_bundle.get("facial_hair_preset_id", "")) == "", "presenter gives human child zero facial hair preset")
	var child_cg_ok := true
	for cgid: Variant in (hum_child_bundle.get("cohort_garment_ids", []) as Array):
		if not str(cgid).begins_with("grm_univ_kid_"):
			child_cg_ok = false
	_check(child_cg_ok and not (hum_child_bundle.get("cohort_garment_ids", []) as Array).is_empty(), "presenter assigns only grm_univ_kid_* cohort garments to human child")

	var non_hum_elf := presenter.resolve_npc_identity({
		"npc_id": "v7ph_elf_adult",
		"race_id": "c2_rc_race_wood_elf",
		"pin_race": true,
		"sex": "male",
		"age_cohort": "adult",
		"role": "scout",
		"v7_hair_preset_id": "hair_univ_knight_swept_taper",
		"v7_traveler_wearable_id": "com_bag_canvas_rucksack",
	}, WORLD)
	var elf_bundle: Dictionary = non_hum_elf.get("v7_pure_human_presets", {}) as Dictionary
	_check(not bool(non_hum_elf.get("v7_pure_human_eligible", true)) and not bool(elf_bundle.get("eligible", true)), "presenter rejects wood elf from pure-human presets")
	_check(str(elf_bundle.get("traveler_wearable_id", "")) == "" and str(elf_bundle.get("hair_preset_id", "")) == "", "presenter strips pure-human overrides from wood elf")

	var non_hum_dragon := presenter.resolve_npc_identity({
		"npc_id": "v7ph_dragonborn_elder",
		"race_id": "c2_rc_race_ancient_dragonborn",
		"pin_race": true,
		"sex": "male",
		"age_cohort": "elder",
		"role": "merchant",
		"v7_traveler_wearable_id": "com_clk_elder_knitted_shawl",
	}, WORLD)
	_check(not bool(non_hum_dragon.get("v7_pure_human_eligible", true)) and ((non_hum_dragon.get("v7_pure_human_presets", {}) as Dictionary).get("cohort_garment_ids", []) as Array).is_empty(), "presenter rejects dragonborn elder from pure-human presets")
	presenter.teardown_all()
	_summary_lines.append("V7-PURE-HUMAN-PRESETS total=147 non_human_leaks=%d child_leaks=%d elder_leaks=%d fh_leaks=%d" % [non_human_allow_leaks, child_garment_leaks, elder_garment_leaks, facial_hair_leaks])


func _verify_settlement_registries(rules: Dictionary) -> void:
	var archetypes: Dictionary = rules.get("settlement_archetypes", {}) as Dictionary
	var cohorts_cfg: Dictionary = rules.get("age_cohorts", {}) as Dictionary
	var sex_cfg: Dictionary = rules.get("sex_rules", {}) as Dictionary
	var elder_hair_ids: Array = rules.get("elder_hairstyle_ids", []) as Array
	var silver_pal_ids: Array = rules.get("silver_grey_hair_palette_ids", []) as Array

	var child_rule: Dictionary = cohorts_cfg.get("child", {}) as Dictionary
	var child_blocked_hair: Array = child_rule.get("blocked_hairstyle_ids", []) as Array
	var child_blocked_outfit_kw: Array = child_rule.get("blocked_outfit_keywords", []) as Array
	var child_range: Array = child_rule.get("height_scale_range", [0.62, 0.76]) as Array

	var elder_rule: Dictionary = cohorts_cfg.get("elder", {}) as Dictionary
	var elder_blocked_hair: Array = elder_rule.get("blocked_hairstyle_ids", []) as Array
	var elder_range: Array = elder_rule.get("height_scale_range", [0.89, 0.98]) as Array

	var female_rule: Dictionary = sex_cfg.get("female", {}) as Dictionary
	var female_beard_races: Array = female_rule.get("beard_allowed_parent_races", ["dwarf"]) as Array

	var child_ratios_by_arch: Dictionary = {}

	for arch_idx: int in ARCHETYPES.size():
		var arch: String = ARCHETYPES[arch_idx]
		var arch_cfg: Dictionary = archetypes.get(arch, {}) as Dictionary
		var target_cohorts: Dictionary = arch_cfg.get("age_cohort_ratios", {}) as Dictionary
		var target_sex: Dictionary = arch_cfg.get("sex_ratios", {}) as Dictionary

		var reg := Registry.new()
		var reg_replay := Registry.new()
		var reg_alt := Registry.new()
		var seed_val := WORLD + arch_idx * 17
		_check(reg.generate(seed_val, COUNT, {"settlement_archetype": arch}), "%s registry generated 1,000 residents" % arch)
		_check(reg_replay.generate(seed_val, COUNT, {"settlement_archetype": arch}) and reg.digest == reg_replay.digest, "%s registry deterministic replay" % arch)
		_check(reg_alt.generate(seed_val + 1, COUNT, {"settlement_archetype": arch}) and reg.digest != reg_alt.digest, "%s different seed changes digest" % arch)

		# Verify SoA array lengths
		_check(
			reg.sex.size() == COUNT
			and reg.age_cohort.size() == COUNT
			and reg.eyebrow_id.size() == COUNT
			and reg.eye_shape_id.size() == COUNT
			and reg.nose_style_id.size() == COUNT
			and reg.mouth_style_id.size() == COUNT
			and reg.lip_palette_id.size() == COUNT
			and reg.hairstyle_id.size() == COUNT
			and reg.hair_palette_id.size() == COUNT
			and reg.beard_id.size() == COUNT
			and reg.profession_slot.size() == COUNT
			and reg.profession_overlay_id.size() == COUNT
			and reg.stat_profile_hook.size() == COUNT
			and reg.hostile_variant_slot.size() == COUNT,
			"%s all demographic & Option-3 facial SoA arrays sized to 1,000" % arch
		)

		var sex_counts := {"male": 0, "female": 0}
		var cohort_counts := {"child": 0, "young_adult": 0, "adult": 0, "middle_aged": 0, "elder": 0}
		var race_counts: Dictionary = {}

		var child_with_beard := 0
		var child_with_elder_hair := 0
		var child_with_blocked_hair := 0
		var child_with_blocked_outfit := 0
		var child_height_violation := 0
		var child_head_scale_violation := 0
		var non_dwarf_female_beard := 0
		var elder_count := 0
		var elder_silver_hair := 0
		var elder_with_blocked_hair := 0
		var elder_height_violation := 0
		var elder_stoop_violation := 0
		var empty_facial_channels := 0
		var invalid_loadouts := 0
		var unfit_slots := 0

		for i: int in COUNT:
			var sx := reg.sex_of(i)
			var ac := reg.age_cohort_of(i)
			var race_id := reg.race_of(i)
			var parent_race := _parent_race_from_id(race_id)
			var h_scale := float(reg.height_permille[i]) * 0.001
			var head_mul := reg.head_scale_of(i)
			var stoop := reg.posture_stoop_of(i)
			var hair_id := reg.hairstyle_id[i]
			var hair_pal := reg.hair_palette_id[i]
			var beard := reg.beard_id[i]

			if sex_counts.has(sx):
				sex_counts[sx] = int(sex_counts[sx]) + 1
			if cohort_counts.has(ac):
				cohort_counts[ac] = int(cohort_counts[ac]) + 1
			race_counts[race_id] = int(race_counts.get(race_id, 0)) + 1

			if reg.face_preset_id[i].is_empty() or hair_id.is_empty() or hair_pal.is_empty() \
					or reg.eyebrow_id[i].is_empty() or reg.eye_shape_id[i].is_empty() \
					or reg.nose_style_id[i].is_empty() or reg.mouth_style_id[i].is_empty() \
					or reg.lip_palette_id[i].is_empty() or reg.skin_palette_id[i].is_empty() \
					or reg.iris_palette_id[i].is_empty() or reg.profession_slot[i].is_empty() \
					or reg.profession_overlay_id[i].is_empty() or reg.stat_profile_hook[i].is_empty():
				empty_facial_channels += 1

			var loadout := reg.loadout_of(i)
			if not Outfit.validate_loadout(race_id, loadout).ok:
				invalid_loadouts += 1
			for slot_key: String in loadout:
				if not Wardrobe.inspect_fit(race_id, loadout[slot_key], slot_key).ok:
					unfit_slots += 1

			if ac == "child":
				if not beard.is_empty():
					child_with_beard += 1
				if elder_hair_ids.has(hair_id):
					child_with_elder_hair += 1
				if child_blocked_hair.has(hair_id):
					child_with_blocked_hair += 1
				if h_scale >= 0.78 or h_scale < float(child_range[0]) - 0.002 or h_scale > float(child_range[1]) + 0.002:
					child_height_violation += 1
				if head_mul < 1.10:
					child_head_scale_violation += 1
				for slot_key: String in loadout:
					if _matches_any_keyword(str(loadout[slot_key]), child_blocked_outfit_kw):
						var has_clean_option := false
						for opt: Dictionary in Outfit.slot_options(race_id, slot_key):
							if not _matches_any_keyword(str(opt.get("id", "")), child_blocked_outfit_kw):
								has_clean_option = true
								break
						if has_clean_option or slot_key != "lower_outfit":
							child_with_blocked_outfit += 1
							break

			if sx == "female" and not beard.is_empty():
				if not female_beard_races.has(parent_race):
					non_dwarf_female_beard += 1

			if ac == "elder":
				elder_count += 1
				if silver_pal_ids.has(hair_pal):
					elder_silver_hair += 1
				if elder_blocked_hair.has(hair_id):
					elder_with_blocked_hair += 1
				if h_scale < float(elder_range[0]) - 0.002 or h_scale > float(elder_range[1]) + 0.002:
					elder_height_violation += 1
				if stoop < 5.5:
					elder_stoop_violation += 1

		# Verify age cohort ratios match npc_demographic_rules.v1.json within tolerance
		for cohort_name: String in ["child", "young_adult", "adult", "middle_aged", "elder"]:
			var expected := float(target_cohorts.get(cohort_name, 0.0))
			var observed := float(cohort_counts[cohort_name]) / float(COUNT)
			var tol := 0.018 if expected <= 0.05 else 0.045
			_check(
				cohort_counts[cohort_name] > 0 and absf(observed - expected) <= tol,
				"%s age_cohort ratio %s within tolerance" % [arch, cohort_name],
				"obs=%.3f exp=%.3f tol=%.3f n=%d" % [observed, expected, tol, cohort_counts[cohort_name]]
			)

		# Verify sex ratios match npc_demographic_rules.v1.json within tolerance
		for sx_name: String in ["male", "female"]:
			var expected_s := float(target_sex.get(sx_name, 0.50))
			var observed_s := float(sex_counts[sx_name]) / float(COUNT)
			_check(
				absf(observed_s - expected_s) <= 0.055,
				"%s sex ratio %s within tolerance" % [arch, sx_name],
				"obs=%.3f exp=%.3f n=%d" % [observed_s, expected_s, sex_counts[sx_name]]
			)

		child_ratios_by_arch[arch] = float(cohort_counts["child"]) / float(COUNT)
		var elder_silver_ratio := float(elder_silver_hair) / float(maxi(1, elder_count))

		_check(child_with_beard == 0, "%s zero child with beard" % arch, str(child_with_beard))
		_check(child_with_elder_hair == 0, "%s zero child with elder hair" % arch, str(child_with_elder_hair))
		_check(child_with_blocked_hair == 0, "%s zero child with blocked adult hair" % arch, str(child_with_blocked_hair))
		_check(child_with_blocked_outfit == 0, "%s zero child with blocked armor/regalia outfit" % arch, str(child_with_blocked_outfit))
		_check(child_height_violation == 0, "%s all child heights strictly < 0.78 and in [0.62, 0.76]" % arch, str(child_height_violation))
		_check(child_head_scale_violation == 0, "%s all child head_scale_mul >= 1.10" % arch, str(child_head_scale_violation))
		_check(non_dwarf_female_beard == 0, "%s zero non-dwarven female with beard" % arch, str(non_dwarf_female_beard))
		_check(elder_silver_ratio >= 0.75, "%s elder silver/grey hair ratio >= 0.75" % arch, "%.3f (%d/%d)" % [elder_silver_ratio, elder_silver_hair, elder_count])
		_check(elder_with_blocked_hair == 0, "%s zero elder with juvenile hair" % arch, str(elder_with_blocked_hair))
		_check(elder_height_violation == 0, "%s all elder heights in [0.89, 0.98]" % arch, str(elder_height_violation))
		_check(elder_stoop_violation == 0, "%s all elder posture_stoop_deg >= 5.5" % arch, str(elder_stoop_violation))
		_check(empty_facial_channels == 0, "%s all 1,000 residents have complete facial/demographic channels" % arch, str(empty_facial_channels))
		_check(invalid_loadouts == 0 and unfit_slots == 0, "%s all 1,000 loadouts validate cleanly" % arch, "invalid=%d unfit=%d" % [invalid_loadouts, unfit_slots])

		_summary_lines.append(
			"DEMOGRAPHICS[%s] n=%d races=%d sex=(M:%d F:%d) cohorts=(child:%d young:%d adult:%d mid:%d elder:%d) elder_silver=%.1f%% forbidden=0" % [
				arch,
				COUNT,
				race_counts.size(),
				sex_counts["male"],
				sex_counts["female"],
				cohort_counts["child"],
				cohort_counts["young_adult"],
				cohort_counts["adult"],
				cohort_counts["middle_aged"],
				cohort_counts["elder"],
				elder_silver_ratio * 100.0,
			]
		)

	_check(
		float(child_ratios_by_arch.get("village", 0.0)) > float(child_ratios_by_arch.get("capital", 0.0))
		and float(child_ratios_by_arch.get("capital", 0.0)) > float(child_ratios_by_arch.get("frontier_outpost", 0.0)),
		"settlement child gradient village > capital > frontier_outpost",
		str(child_ratios_by_arch)
	)


func _verify_presenter_fallback_and_scaling(rules: Dictionary) -> void:
	var presenter := NpcAppearancePresenter.new()
	presenter.configure(WORLD)

	# 1. Poisoned child spec -> presenter MUST sanitize every incompatible field fail-closed
	var poisoned_child := presenter.resolve_npc_identity({
		"npc_id": "test_poisoned_child_01",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"culture_id": "freeport",
		"sex": "male",
		"age_cohort": "child",
		"height_permille": 1090,
		"beard_id": "sage_long_beard_09",
		"hairstyle_id": "elder_receding_15",
		"hair_palette_id": "hair_snow_white",
		"outfit_id": "freeport_guard_iron_pauldron",
		"eyebrow_id": "scar_split_07",
		"nose_style_id": "veteran_ridge_06",
		"mouth_style_id": "firm_stern_03",
		"eye_shape_id": "round_bright_02",
	}, WORLD)
	_check(str(poisoned_child.get("age_cohort", "")) == "child", "presenter preserves child cohort")
	_check(str(poisoned_child.get("beard_id", "")) == "", "presenter strips beard from poisoned child", str(poisoned_child.get("beard_id", "")))
	_check(str(poisoned_child.get("hairstyle_id", "")) != "elder_receding_15", "presenter replaces elder hair on child", str(poisoned_child.get("hairstyle_id", "")))
	_check(str(poisoned_child.get("hair_palette_id", "")) != "hair_snow_white", "presenter replaces white hair on child", str(poisoned_child.get("hair_palette_id", "")))
	_check(str(poisoned_child.get("outfit_id", "")) != "freeport_guard_iron_pauldron", "presenter replaces heavy armor on child", str(poisoned_child.get("outfit_id", "")))
	_check(float(poisoned_child.get("height_scale", 1.0)) < 0.78, "presenter clamps child height < 0.78", str(poisoned_child.get("height_scale", 1.0)))
	_check(float(poisoned_child.get("head_scale_mul", 1.0)) >= 1.10, "presenter applies child head_scale_mul >= 1.10", str(poisoned_child.get("head_scale_mul", 1.0)))
	_check(str(poisoned_child.get("eyebrow_id", "")) != "scar_split_07", "presenter sanitizes scar eyebrow on child", str(poisoned_child.get("eyebrow_id", "")))
	_check(str(poisoned_child.get("eye_shape_id", "")) == "round_bright_02", "presenter preserves valid child eye_shape_id")
	var child_opt3: Dictionary = poisoned_child.get("option3_presets", {}) as Dictionary
	_check(str(child_opt3.get("beardId", "")) == "none", "presenter Option-3 child beard is none", str(child_opt3.get("beardId", "")))

	# 2. Poisoned non-dwarven female with beard -> presenter strips beard
	var poisoned_female := presenter.resolve_npc_identity({
		"npc_id": "test_poisoned_female_01",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"culture_id": "freeport",
		"sex": "female",
		"age_cohort": "adult",
		"beard_id": "full_ranger_03",
		"hairstyle_id": "elder_receding_15",
	}, WORLD)
	_check(str(poisoned_female.get("beard_id", "")) == "", "presenter strips beard from non-dwarven female", str(poisoned_female.get("beard_id", "")))
	_check(str(poisoned_female.get("hairstyle_id", "")) != "elder_receding_15", "presenter replaces male-only hair on female")

	# 3. Poisoned elder with juvenile hair -> presenter replaces hair and applies stoop + silver tint
	var poisoned_elder := presenter.resolve_npc_identity({
		"npc_id": "test_poisoned_elder_01",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"culture_id": "freeport",
		"sex": "female",
		"age_cohort": "elder",
		"hairstyle_id": "twin_braids_06",
		"height_permille": 1080,
	}, WORLD)
	_check(str(poisoned_elder.get("hairstyle_id", "")) != "twin_braids_06", "presenter replaces juvenile twin braids on elder")
	_check(float(poisoned_elder.get("height_scale", 1.0)) <= 0.985 and float(poisoned_elder.get("height_scale", 1.0)) >= 0.885, "presenter clamps elder height in [0.89, 0.98]")
	_check(float(poisoned_elder.get("posture_stoop_deg", 0.0)) >= 5.5, "presenter assigns elder posture_stoop_deg >= 5.5")

	# 4. Live 3D projection scaling check for child and elder
	var host := Node3D.new()
	host.name = "DemographicsPresenterHost"
	root.add_child(host)
	var child_node := Node3D.new()
	var elder_node := Node3D.new()
	host.add_child(child_node)
	host.add_child(elder_node)

	var child_proj := presenter.project_npc_actor("proj_child_01", child_node, {
		"npc_id": "proj_child_01",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"culture_id": "freeport",
		"sex": "male",
		"age_cohort": "child",
	})
	var elder_proj := presenter.project_npc_actor("proj_elder_01", elder_node, {
		"npc_id": "proj_elder_01",
		"race_id": "c2_rc_race_morningstar_human",
		"pin_race": true,
		"culture_id": "freeport",
		"sex": "male",
		"age_cohort": "elder",
	})
	_check(bool(child_proj.get("ok", false)), "presenter projects child actor cleanly")
	_check(bool(elder_proj.get("ok", false)), "presenter projects elder actor cleanly")

	var child_rig: AvatarRig = child_proj.get("avatar_rig", null) as AvatarRig
	var elder_rig: AvatarRig = elder_proj.get("avatar_rig", null) as AvatarRig
	if child_rig != null and child_rig.skeleton != null:
		var head_idx_c := child_rig.skeleton.find_bone("head")
		var head_scale_c := child_rig.skeleton.get_bone_pose_scale(head_idx_c).y if head_idx_c >= 0 else 1.0
		_check(child_rig.scale.y < 0.78 and child_rig.scale.y >= 0.60, "projected child rig scale.y in [0.60, 0.78)", str(child_rig.scale.y))
		_check(head_scale_c >= 1.10, "projected child head bone scale >= 1.10", str(head_scale_c))
	else:
		_check(false, "projected child rig has valid skeleton")

	if elder_rig != null and elder_rig.skeleton != null:
		var spine_idx_e := elder_rig.skeleton.find_bone("spine")
		var spine_rot_e := elder_rig.skeleton.get_bone_pose_rotation(spine_idx_e) if spine_idx_e >= 0 else Quaternion.IDENTITY
		var spine_euler_x := rad_to_deg(spine_rot_e.get_euler().x)
		_check(elder_rig.scale.y >= 0.88 and elder_rig.scale.y <= 0.99, "projected elder rig scale.y in [0.88, 0.99]", str(elder_rig.scale.y))
		_check(spine_euler_x > 2.0, "projected elder spine has forward stoop rotation", "%.2f deg" % spine_euler_x)
	else:
		_check(false, "projected elder rig has valid skeleton")

	presenter.teardown_all()
	root.remove_child(host)
	host.free()


func _verify_runtime_lossless_forwarding(rules: Dictionary) -> void:
	var pop := Population.new()
	root.add_child(pop)
	var ok := pop.setup(WORLD, COUNT, {
		"settlement_archetype": "village",
		"quality": "High",
		"hours_per_second": 0.0,
	})
	_check(ok, "NpcPopulationRuntime configured with 1,000 village residents")
	var reg: Registry = pop.registry

	# Find one representative of each cohort + both sexes to test lossless appearance forwarding
	var rep_by_cohort: Dictionary = {}
	var rep_child_idx := -1
	var rep_elder_idx := -1
	var rep_adult_idx := -1
	for i: int in reg.count:
		var ac := reg.age_cohort_of(i)
		if not rep_by_cohort.has(ac):
			rep_by_cohort[ac] = i
		if ac == "child" and rep_child_idx < 0:
			rep_child_idx = i
		elif ac == "elder" and rep_elder_idx < 0:
			rep_elder_idx = i
		elif ac == "adult" and rep_adult_idx < 0:
			rep_adult_idx = i
	_check(rep_by_cohort.size() == 5, "all 5 age cohorts present in live runtime registry", str(rep_by_cohort.keys()))

	# Focus child + elder residents so they are guaranteed to receive active hero rigs
	if rep_child_idx >= 0:
		pop.set_focus(reg.ids[rep_child_idx], "dialogue")
	if rep_elder_idx >= 0:
		pop.set_focus(reg.ids[rep_elder_idx], "quest")

	for _f: int in 6:
		pop.step(DT, PLAZA)

	# 1. Verify ALL 12+ demographic & facial channels survive lossless forwarding into get_appearance()
	var forwarded_checked := 0
	var forwarded_mismatches := 0
	var check_indices: Array[int] = []
	for idx_v: Variant in rep_by_cohort.values():
		check_indices.append(int(idx_v))
	for i: int in reg.count:
		if pop.get_vis_tier(reg.ids[i]) <= Tier.Vis.REDUCED_OUTFIT:
			if not check_indices.has(i):
				check_indices.append(i)
	for i: int in check_indices:
		var id := reg.ids[i]
		var look := pop.get_appearance(id)
		var fields_ok := (
			str(look.get("sex", "")) == reg.sex_of(i)
			and str(look.get("age_cohort", "")) == reg.age_cohort_of(i)
			and str(look.get("eyebrow_id", "")) == reg.eyebrow_id[i]
			and str(look.get("eye_shape_id", "")) == reg.eye_shape_id[i]
			and str(look.get("nose_style_id", "")) == reg.nose_style_id[i]
			and str(look.get("mouth_style_id", "")) == reg.mouth_style_id[i]
			and str(look.get("lip_palette_id", "")) == reg.lip_palette_id[i]
			and str(look.get("beard_id", "")) == reg.beard_id[i]
			and not str(look.get("face_preset_id", "")).is_empty()
			and not str(look.get("hairstyle_id", "")).is_empty()
			and not str(look.get("hair_palette_id", "")).is_empty()
			and not str(look.get("skin_palette_id", "")).is_empty()
			and not str(look.get("iris_palette_id", "")).is_empty()
		)
		if not fields_ok:
			forwarded_mismatches += 1
		forwarded_checked += 1

	_check(forwarded_checked >= 10 and forwarded_mismatches == 0,
		"NpcPopulationRuntime forwards ALL 12+ demographic & facial fields losslessly",
		"checked=%d mismatches=%d" % [forwarded_checked, forwarded_mismatches])

	# 2. Verify active rig handles carry forwarded metadata & cohort body/head scaling
	var rig_meta_ok := true
	var active_rig_count := 0
	for i: int in reg.count:
		var id := reg.ids[i]
		if pop.get_vis_tier(id) <= Tier.Vis.REDUCED_OUTFIT:
			var handle := pop.get_rig_handle(id)
			var h_root: Node3D = handle.get("root", null) as Node3D
			var h_rig: AvatarRig = handle.get("rig", null) as AvatarRig
			if h_root == null or h_rig == null:
				rig_meta_ok = false
				continue
			active_rig_count += 1
			if str(h_root.get_meta("sex", "")) != reg.sex_of(i) \
					or str(h_root.get_meta("age_cohort", "")) != reg.age_cohort_of(i) \
					or str(h_root.get_meta("eyebrow_id", "")) != reg.eyebrow_id[i] \
					or str(h_root.get_meta("eye_shape_id", "")) != reg.eye_shape_id[i] \
					or str(h_root.get_meta("nose_style_id", "")) != reg.nose_style_id[i] \
					or str(h_root.get_meta("mouth_style_id", "")) != reg.mouth_style_id[i]:
				rig_meta_ok = false
			var expected_h := float(reg.height_permille[i]) * 0.001
			if absf(h_rig.scale.y - expected_h) > 0.015:
				rig_meta_ok = false
	_check(active_rig_count > 0 and rig_meta_ok, "active pooled rigs reflect exact forwarded metadata & cohort scale", "rigs=%d" % active_rig_count)

	# 3. Verify focused child rig and elder rig scaling directly, then verify pool reset on adult
	if rep_child_idx >= 0:
		var child_handle := pop.get_rig_handle(reg.ids[rep_child_idx])
		var c_rig: AvatarRig = child_handle.get("rig", null) as AvatarRig
		_check(c_rig != null and c_rig.scale.y < 0.78, "focused runtime child rig has stature < 0.78", str(c_rig.scale.y if c_rig != null else -1.0))
		if c_rig != null and c_rig.skeleton != null:
			var hi := c_rig.skeleton.find_bone("head")
			_check(hi >= 0 and c_rig.skeleton.get_bone_pose_scale(hi).y >= 1.10, "focused runtime child rig has head scale >= 1.10")
	if rep_elder_idx >= 0:
		var elder_handle := pop.get_rig_handle(reg.ids[rep_elder_idx])
		var e_rig: AvatarRig = elder_handle.get("rig", null) as AvatarRig
		_check(e_rig != null and e_rig.scale.y >= 0.88 and e_rig.scale.y <= 0.99, "focused runtime elder rig has elder stature", str(e_rig.scale.y if e_rig != null else -1.0))
		_check(e_rig != null and float(e_rig.get_meta("posture_stoop_deg", 0.0)) >= 5.5, "focused runtime elder rig has posture stoop >= 5.5")

	# Verify snapshot preserves settlement_archetype
	var snap := pop.export_snapshot()
	_check(str(snap.get("settlement_archetype", "")) == "village", "runtime snapshot preserves settlement_archetype")

	# Clean teardown
	pop.teardown()
	root.remove_child(pop)
	pop.free()


func _parent_race_from_id(race_id: String) -> String:
	var low := race_id.to_lower()
	if low.contains("dwarf"):
		return "dwarf"
	if low.contains("drow"):
		return "drow"
	if low.contains("half_elf"):
		return "half_elf"
	if low.contains("elf"):
		return "elf"
	if low.contains("halfling"):
		return "halfling"
	if low.contains("gnome"):
		return "gnome"
	if low.contains("half_orc"):
		return "half_orc"
	if low.contains("aasimar"):
		return "aasimar"
	if low.contains("tiefling"):
		return "tiefling"
	if low.contains("goliath"):
		return "goliath"
	if low.contains("dragonborn"):
		return "dragonborn"
	if low.contains("bladekin"):
		return "astral_bladekin"
	if low.contains("myconid"):
		return "myconid"
	return "human"
