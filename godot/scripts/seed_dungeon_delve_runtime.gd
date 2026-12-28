class_name SeedDungeonDelveRuntime
extends Node3D

## Deepwell Dungeons, Quest-Graph, Campaign, Companion & Warfront Runtime (Track B7).
##
## Features:
## - Places a dramatic glowing runic Deepwell Entrance Portal cleanly at Frontier Ruins
##   (Zone W, w_frontier_ruins_ridge, y = 36.0m) with zero overlap against landmarks/NPCs.
## - Bridges the Rust GDExtension `SeedWorldDirectorNode` (strictly untyped via ClassDB,
##   with deterministic GDScript fallback if GDExt is absent).
## - Constructs walkable, Jolt-collided 3D stepped-voxel dungeon floors underground at
##   y = -180.0m (vaulted stone corridors, torchlit chambers, hazard tiles, interactive
##   treasure chests, Option B monsters + milestone floor boss with CreatureAnimator,
##   descending stairs to floor + 1, and glowing Return Portal back to the surface).
## - Exposes campaign/quest-graph/warfront advancement, companion party & tactical
##   formation control, F5/F9 director snapshots, macro-world Journal summary, and
##   strict 0-orphan / 0-RID leak teardown.

const FRONTIER_RUINS_PORTAL_POS: Vector3 = Vector3(-792.0, 36.0, -832.0)
const FRONTIER_RUINS_RETURN_OFFSET: Vector3 = Vector3(0.0, 0.2, 4.5)
const DUNGEON_BASE_Y: float = -180.0
const DEFAULT_WORLD_SEED: int = 202604
const DEEPWELL_TOTAL_FLOORS: int = 100

const COMPANION_PROFILE_CATALOG: Dictionary = {
	"res_comp_erin": {"resident_id": "res_comp_erin", "name_zh": "艾琳·银叶", "role": "ranger", "lv": 6, "hp": 58.0, "max_hp": 62.0, "mp": 0.90, "portrait": "hero_woodelf_druid"},
	"res_comp_kael": {"resident_id": "res_comp_kael", "name_zh": "凯尔·悬渡", "role": "warrior", "lv": 5, "hp": 49.0, "max_hp": 54.0, "mp": 0.78, "portrait": "hero_human_mercenary"},
	"res_comp_bram": {"resident_id": "res_comp_bram", "name_zh": "布拉姆·铜砧", "role": "tank", "lv": 7, "hp": 72.0, "max_hp": 76.0, "mp": 0.65, "portrait": "hero_dwarf_ranger"},
	"res_comp_lyra": {"resident_id": "res_comp_lyra", "name_zh": "莱拉·星穹", "role": "mage", "lv": 6, "hp": 44.0, "max_hp": 48.0, "mp": 0.96, "portrait": "hero_high_elf_wizard"},
	"res_comp_sera": {"resident_id": "res_comp_sera", "name_zh": "塞拉·破晓", "role": "healer", "lv": 6, "hp": 52.0, "max_hp": 56.0, "mp": 0.92, "portrait": "hero_aasimar_cleric"},
}

# 10 distinct geological & architectural Deepwell strata (F01-10 through F91-100)
# Every monster & boss entry_id is verified against godot/data/full_catalog_registry.json.
const DEEPWELL_STRATA: Array[Dictionary] = [
	{
		"index": 0, "code": "F01-10", "theme_id": "basalt_collar", "name_zh": "浅井玄武岩领",
		"floor_min": 1, "floor_max": 10,
		"floor_col": Color(0.28, 0.27, 0.30, 1.0), "wall_col": Color(0.22, 0.22, 0.25, 1.0),
		"rib_col": Color(0.36, 0.34, 0.32, 1.0), "ceil_col": Color(0.15, 0.15, 0.18, 1.0),
		"torch_col": Color(1.0, 0.76, 0.44, 1.0), "boss_torch_col": Color(1.0, 0.56, 0.28, 1.0),
		"torch_energy": 2.0, "primary_hazard": "ember_grate", "secondary_hazard": "poison_vent",
		"monsters": [
			{"entry_id": "cfam_goblin_camp_scavenger", "name_zh": "深井哥布林拾荒兵", "family_id": "goblin", "archetype": "biped", "attack_style": "nimble_stab", "rank": "minion", "role": "none", "base_hp": 55.0},
			{"entry_id": "cfam_wolf_grey_pack", "name_zh": "幽穴灰狼猎手", "family_id": "wolf", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "rank": "common", "role": "assassin", "base_hp": 72.0},
			{"entry_id": "c2_mon_stalactite_amber_gel_slime", "name_zh": "钟乳琥珀凝胶史莱姆", "family_id": "slime", "archetype": "quadruped", "attack_style": "acid_lunge", "rank": "common", "role": "tank", "base_hp": 78.0},
			{"entry_id": "c2_mon_treasure_chest_hermit_mimic", "name_zh": "暗室宝箱拟态怪", "family_id": "mimic", "archetype": "quadruped", "attack_style": "jaw_snap", "rank": "elite", "role": "warrior", "base_hp": 96.0},
		],
		"sub_boss_a": {"entry_id": "c4_ca_mon_steam_slag_furnace_golem", "name_zh": "深井熔渣蒸汽魔像王", "family_id": "ogre", "archetype": "biped", "attack_style": "club_overhead", "role": "tank"},
		"sub_boss_b": {"entry_id": "c7_apex_redsand_frilldrake", "name_zh": "熔渊赤砂扇颈龙王", "family_id": "drake", "archetype": "quadruped", "attack_style": "tail_whip", "role": "warrior"},
		"apex_boss": {"entry_id": "c2_mon_boss_sunken_belfry_bronze_colossus", "name_zh": "浅井守门青铜巨神", "family_id": "colossus", "archetype": "biped", "attack_style": "club_overhead", "role": "tank"},
	},
	{
		"index": 1, "code": "F11-20", "theme_id": "fungal_aquifer", "name_zh": "暗河菌光溶洞",
		"floor_min": 11, "floor_max": 20,
		"floor_col": Color(0.20, 0.30, 0.29, 1.0), "wall_col": Color(0.16, 0.24, 0.26, 1.0),
		"rib_col": Color(0.24, 0.38, 0.36, 1.0), "ceil_col": Color(0.10, 0.18, 0.20, 1.0),
		"torch_col": Color(0.36, 0.92, 0.84, 1.0), "boss_torch_col": Color(0.24, 0.96, 0.72, 1.0),
		"torch_energy": 2.2, "primary_hazard": "spore_vent", "secondary_hazard": "poison_vent",
		"monsters": [
			{"entry_id": "c2_mon_shrieking_abyss_mandrake", "name_zh": "暗渊尖啸曼德拉", "family_id": "mandrake", "archetype": "biped", "attack_style": "sonic_shriek", "rank": "minion", "role": "mage", "base_hp": 72.0},
			{"entry_id": "c11_mhb_mon_biolume_venomsilk_spider", "name_zh": "幽光毒丝洞蛛", "family_id": "spider", "archetype": "quadruped", "attack_style": "venom_bite", "rank": "common", "role": "assassin", "base_hp": 86.0},
			{"entry_id": "c4_mf_mon_lantern_spore_mire_toad", "name_zh": "幽灯孢沼巨蟾", "family_id": "toad", "archetype": "quadruped", "attack_style": "tongue_lash", "rank": "common", "role": "tank", "base_hp": 96.0},
			{"entry_id": "c6_mhe_silversilk_spider", "name_zh": "银丝织渊魔蛛", "family_id": "spider", "archetype": "quadruped", "attack_style": "venom_bite", "rank": "elite", "role": "ranger", "base_hp": 112.0},
		],
		"sub_boss_a": {"entry_id": "c4_mf_mon_lantern_spore_mire_toad", "name_zh": "幽灯孢沼蟾王", "family_id": "toad", "archetype": "quadruped", "attack_style": "tongue_lash", "role": "tank"},
		"sub_boss_b": {"entry_id": "c6_mhe_silversilk_spider", "name_zh": "暗河银丝蛛母", "family_id": "spider", "archetype": "quadruped", "attack_style": "venom_bite", "role": "assassin"},
		"apex_boss": {"entry_id": "c2_mon_sporelight_walking_myconid_guard", "name_zh": "暗河孢光古菌主", "family_id": "myconid", "archetype": "biped", "attack_style": "club_overhead", "role": "mage"},
	},
	{
		"index": 2, "code": "F21-30", "theme_id": "clockwork_foundry", "name_zh": "赤铜齿轮遗库",
		"floor_min": 21, "floor_max": 30,
		"floor_col": Color(0.34, 0.25, 0.21, 1.0), "wall_col": Color(0.28, 0.20, 0.17, 1.0),
		"rib_col": Color(0.48, 0.34, 0.22, 1.0), "ceil_col": Color(0.18, 0.14, 0.12, 1.0),
		"torch_col": Color(1.0, 0.68, 0.30, 1.0), "boss_torch_col": Color(1.0, 0.48, 0.18, 1.0),
		"torch_energy": 2.3, "primary_hazard": "steam_vent", "secondary_hazard": "ember_grate",
		"monsters": [
			{"entry_id": "c3_cw_mon_ruin_clockwork_survey_automaton", "name_zh": "遗迹发条测绘傀儡", "family_id": "automaton", "archetype": "biped", "attack_style": "gear_slam", "rank": "common", "role": "warrior", "base_hp": 92.0},
			{"entry_id": "c2_mon_colonial_living_plate_armor", "name_zh": "旧纪元活体板甲卫", "family_id": "armor", "archetype": "biped", "attack_style": "halberd_sweep", "rank": "common", "role": "tank", "base_hp": 106.0},
			{"entry_id": "c11_mhb_mon_magmashell_rollrock_beast", "name_zh": "熔壳滚岩兽", "family_id": "beast", "archetype": "quadruped", "attack_style": "charge_ram", "rank": "common", "role": "warrior", "base_hp": 102.0},
			{"entry_id": "c4_ca_mon_steam_slag_furnace_golem", "name_zh": "炉渣蒸汽重傀儡", "family_id": "golem", "archetype": "biped", "attack_style": "club_overhead", "rank": "elite", "role": "tank", "base_hp": 128.0},
		],
		"sub_boss_a": {"entry_id": "c3_cw_mon_ruin_clockwork_survey_automaton", "name_zh": "赤铜发条巡检巨构", "family_id": "automaton", "archetype": "biped", "attack_style": "gear_slam", "role": "warrior"},
		"sub_boss_b": {"entry_id": "c4_ca_mon_steam_slag_furnace_golem", "name_zh": "高炉蒸汽压铸魔像", "family_id": "golem", "archetype": "biped", "attack_style": "club_overhead", "role": "tank"},
		"apex_boss": {"entry_id": "c2_mon_boss_sunken_belfry_bronze_colossus", "name_zh": "赤铜钟楼青铜巨像", "family_id": "colossus", "archetype": "biped", "attack_style": "club_overhead", "role": "tank"},
	},
	{
		"index": 3, "code": "F31-40", "theme_id": "sunken_belfry", "name_zh": "沉钟青铜回廊",
		"floor_min": 31, "floor_max": 40,
		"floor_col": Color(0.24, 0.30, 0.28, 1.0), "wall_col": Color(0.22, 0.27, 0.26, 1.0),
		"rib_col": Color(0.50, 0.44, 0.28, 1.0), "ceil_col": Color(0.14, 0.18, 0.19, 1.0),
		"torch_col": Color(0.98, 0.84, 0.48, 1.0), "boss_torch_col": Color(0.96, 0.44, 0.34, 1.0),
		"torch_energy": 2.2, "primary_hazard": "arcane_rune", "secondary_hazard": "ember_grate",
		"monsters": [
			{"entry_id": "c2_mon_golden_belfry_gargoyle_sentry", "name_zh": "金钟石翼守望魔", "family_id": "gargoyle", "archetype": "biped", "attack_style": "wing_dive", "rank": "common", "role": "assassin", "base_hp": 108.0},
			{"entry_id": "c2_mon_colonial_living_plate_armor", "name_zh": "沉钟誓约活甲骑卫", "family_id": "armor", "archetype": "biped", "attack_style": "halberd_sweep", "rank": "common", "role": "tank", "base_hp": 116.0},
			{"entry_id": "c2_mon_petrifying_crest_cockatrice", "name_zh": "石化冠羽鸡蛇兽", "family_id": "cockatrice", "archetype": "biped", "attack_style": "petrify_peck", "rank": "common", "role": "mage", "base_hp": 112.0},
			{"entry_id": "c2_mon_crimson_miasma_carrion_roc", "name_zh": "绯瘴腐翼大鹏", "family_id": "roc", "archetype": "quadruped", "attack_style": "wing_dive", "rank": "elite", "role": "ranger", "base_hp": 136.0},
		],
		"sub_boss_a": {"entry_id": "c2_mon_golden_belfry_gargoyle_sentry", "name_zh": "金钟穹顶石翼大将", "family_id": "gargoyle", "archetype": "biped", "attack_style": "wing_dive", "role": "assassin"},
		"sub_boss_b": {"entry_id": "c2_mon_colonial_living_plate_armor", "name_zh": "沉钟圣堂古誓领主", "family_id": "armor", "archetype": "biped", "attack_style": "halberd_sweep", "role": "tank"},
		"apex_boss": {"entry_id": "c2_mon_crimson_miasma_carrion_roc", "name_zh": "绯瘴蚀穹巨鹏王", "family_id": "roc", "archetype": "quadruped", "attack_style": "wing_dive", "role": "warrior"},
	},
	{
		"index": 4, "code": "F41-50", "theme_id": "karst_abyss", "name_zh": "岩溶暗渊裂隙",
		"floor_min": 41, "floor_max": 50,
		"floor_col": Color(0.16, 0.24, 0.27, 1.0), "wall_col": Color(0.13, 0.20, 0.24, 1.0),
		"rib_col": Color(0.22, 0.34, 0.38, 1.0), "ceil_col": Color(0.08, 0.14, 0.17, 1.0),
		"torch_col": Color(0.32, 0.80, 0.95, 1.0), "boss_torch_col": Color(0.28, 0.94, 0.86, 1.0),
		"torch_energy": 2.1, "primary_hazard": "poison_vent", "secondary_hazard": "frost_rune",
		"monsters": [
			{"entry_id": "c6_mhe_mire_king_crab", "name_zh": "暗渊沼王巨蟹", "family_id": "crab", "archetype": "quadruped", "attack_style": "claw_crush", "rank": "common", "role": "tank", "base_hp": 124.0},
			{"entry_id": "c11_mhb_mon_sawclaw_reef_giantcrab", "name_zh": "锯螯礁渊巨蟹", "family_id": "crab", "archetype": "quadruped", "attack_style": "claw_crush", "rank": "common", "role": "warrior", "base_hp": 118.0},
			{"entry_id": "c2_mon_aquifer_frostjaw_sea_serpent", "name_zh": "暗海霜颚海蛇", "family_id": "serpent", "archetype": "quadruped", "attack_style": "tail_whip", "rank": "elite", "role": "mage", "base_hp": 144.0},
			{"entry_id": "c6_mhe_mossback_bear", "name_zh": "苔背岩洞巨熊", "family_id": "bear", "archetype": "quadruped", "attack_style": "club_overhead", "rank": "elite", "role": "tank", "base_hp": 148.0},
		],
		"sub_boss_a": {"entry_id": "c2_mon_aquifer_frostjaw_sea_serpent", "name_zh": "暗海霜颚海蛇王", "family_id": "serpent", "archetype": "quadruped", "attack_style": "tail_whip", "role": "mage"},
		"sub_boss_b": {"entry_id": "c6_mhe_mire_king_crab", "name_zh": "暗渊霸螯帝王蟹", "family_id": "crab", "archetype": "quadruped", "attack_style": "claw_crush", "role": "tank"},
		"apex_boss": {"entry_id": "c2_mon_boss_karst_abyss_hydra_matriarch", "name_zh": "岩溶深渊九头蛇母", "family_id": "hydra", "archetype": "quadruped", "attack_style": "tail_whip", "role": "mage"},
	},
	{
		"index": 5, "code": "F51-60", "theme_id": "redrock_caldera", "name_zh": "赤砂炙岩矿脉",
		"floor_min": 51, "floor_max": 60,
		"floor_col": Color(0.36, 0.21, 0.16, 1.0), "wall_col": Color(0.28, 0.16, 0.13, 1.0),
		"rib_col": Color(0.48, 0.26, 0.16, 1.0), "ceil_col": Color(0.18, 0.10, 0.09, 1.0),
		"torch_col": Color(1.0, 0.50, 0.20, 1.0), "boss_torch_col": Color(1.0, 0.34, 0.12, 1.0),
		"torch_energy": 2.4, "primary_hazard": "magma_fissure", "secondary_hazard": "ember_grate",
		"monsters": [
			{"entry_id": "c2_mon_magma_crucible_salamander", "name_zh": "熔炉炙脉炎蜥", "family_id": "salamander", "archetype": "quadruped", "attack_style": "fire_breath", "rank": "common", "role": "mage", "base_hp": 134.0},
			{"entry_id": "c11_mhb_mon_ashthroat_firejet_salamander", "name_zh": "灰喉喷火蝾螈", "family_id": "salamander", "archetype": "quadruped", "attack_style": "fire_breath", "rank": "common", "role": "ranger", "base_hp": 128.0},
			{"entry_id": "c11_mhb_mon_redrock_ramhorn_drake", "name_zh": "赤岩撞角火龙", "family_id": "drake", "archetype": "quadruped", "attack_style": "charge_ram", "rank": "elite", "role": "warrior", "base_hp": 158.0},
			{"entry_id": "c6_mhe_obsidian_boar", "name_zh": "黑曜烈蹄魔猪", "family_id": "boar", "archetype": "quadruped", "attack_style": "charge_ram", "rank": "common", "role": "tank", "base_hp": 140.0},
		],
		"sub_boss_a": {"entry_id": "c11_mhb_mon_redrock_ramhorn_drake", "name_zh": "赤岩撞角熔龙王", "family_id": "drake", "archetype": "quadruped", "attack_style": "charge_ram", "role": "warrior"},
		"sub_boss_b": {"entry_id": "c2_mon_magma_crucible_salamander", "name_zh": "熔渊炙核炎蜥领主", "family_id": "salamander", "archetype": "quadruped", "attack_style": "fire_breath", "role": "mage"},
		"apex_boss": {"entry_id": "c6_mhe_redscale_wyvern", "name_zh": "赤鳞熔谷飞龙王", "family_id": "wyvern", "archetype": "quadruped", "attack_style": "tail_whip", "role": "warrior"},
	},
	{
		"index": 6, "code": "F61-70", "theme_id": "frostspine_crypt", "name_zh": "霜脊冰蚀古墓",
		"floor_min": 61, "floor_max": 70,
		"floor_col": Color(0.24, 0.30, 0.36, 1.0), "wall_col": Color(0.20, 0.26, 0.33, 1.0),
		"rib_col": Color(0.36, 0.45, 0.54, 1.0), "ceil_col": Color(0.13, 0.18, 0.24, 1.0),
		"torch_col": Color(0.62, 0.86, 1.0, 1.0), "boss_torch_col": Color(0.46, 0.78, 1.0, 1.0),
		"torch_energy": 2.3, "primary_hazard": "frost_rune", "secondary_hazard": "arcane_rune",
		"monsters": [
			{"entry_id": "c11_mhb_mon_frostfang_tundra_wolf", "name_zh": "霜牙冻原孤狼", "family_id": "wolf", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "rank": "common", "role": "assassin", "base_hp": 142.0},
			{"entry_id": "c11_mhb_mon_rimeplate_boulder_armadillo", "name_zh": "霜甲滚岩犰狳", "family_id": "armadillo", "archetype": "quadruped", "attack_style": "charge_ram", "rank": "common", "role": "tank", "base_hp": 152.0},
			{"entry_id": "c11_mhb_mon_chillcrest_white_ape", "name_zh": "凛冠雪峰白猿", "family_id": "ape", "archetype": "biped", "attack_style": "club_overhead", "rank": "elite", "role": "warrior", "base_hp": 168.0},
			{"entry_id": "c4_it_mon_rimehide_crag_wendigo_brute", "name_zh": "霜皮峭壁雪魔", "family_id": "wendigo", "archetype": "biped", "attack_style": "club_overhead", "rank": "elite", "role": "warrior", "base_hp": 176.0},
		],
		"sub_boss_a": {"entry_id": "c4_it_mon_rimehide_crag_wendigo_brute", "name_zh": "霜皮峭壁雪魔暴君", "family_id": "wendigo", "archetype": "biped", "attack_style": "club_overhead", "role": "warrior"},
		"sub_boss_b": {"entry_id": "c11_mhb_mon_chillcrest_white_ape", "name_zh": "凛冠霜墓巨猿王", "family_id": "ape", "archetype": "biped", "attack_style": "club_overhead", "role": "tank"},
		"apex_boss": {"entry_id": "c2_mon_boss_frostspine_ironclad_behemoth", "name_zh": "霜脊铁甲巨兽王", "family_id": "behemoth", "archetype": "quadruped", "attack_style": "charge_ram", "role": "tank"},
	},
	{
		"index": 7, "code": "F71-80", "theme_id": "obsidian_bastion", "name_zh": "黑曜古战殿堂",
		"floor_min": 71, "floor_max": 80,
		"floor_col": Color(0.15, 0.14, 0.18, 1.0), "wall_col": Color(0.11, 0.11, 0.15, 1.0),
		"rib_col": Color(0.42, 0.30, 0.24, 1.0), "ceil_col": Color(0.08, 0.08, 0.11, 1.0),
		"torch_col": Color(0.96, 0.38, 0.32, 1.0), "boss_torch_col": Color(1.0, 0.24, 0.24, 1.0),
		"torch_energy": 2.4, "primary_hazard": "shadow_grate", "secondary_hazard": "ember_grate",
		"monsters": [
			{"entry_id": "c11_mhb_mon_obsidian_bonecrush_hound", "name_zh": "黑曜碎骨冥犬", "family_id": "hound", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "rank": "common", "role": "assassin", "base_hp": 156.0},
			{"entry_id": "c6_mhe_shadow_strigibear", "name_zh": "幽影裂爪枭熊", "family_id": "strigibear", "archetype": "quadruped", "attack_style": "club_overhead", "rank": "elite", "role": "warrior", "base_hp": 178.0},
			{"entry_id": "c2_mon_colonial_living_plate_armor", "name_zh": "黑曜近卫重铠灵", "family_id": "armor", "archetype": "biped", "attack_style": "halberd_sweep", "rank": "elite", "role": "tank", "base_hp": 182.0},
			{"entry_id": "c2_mon_petrifying_crest_cockatrice", "name_zh": "黑曜石冠毒翼兽", "family_id": "cockatrice", "archetype": "biped", "attack_style": "petrify_peck", "rank": "elite", "role": "mage", "base_hp": 172.0},
		],
		"sub_boss_a": {"entry_id": "c6_mhe_shadow_strigibear", "name_zh": "黑曜殿堂幽影枭熊王", "family_id": "strigibear", "archetype": "quadruped", "attack_style": "club_overhead", "role": "warrior"},
		"sub_boss_b": {"entry_id": "c11_mhb_mon_obsidian_bonecrush_hound", "name_zh": "黑曜冥犬统领", "family_id": "hound", "archetype": "quadruped", "attack_style": "canid_lunge_bite", "role": "assassin"},
		"apex_boss": {"entry_id": "c2_mon_petrifying_crest_cockatrice", "name_zh": "石化冠羽古战毒王", "family_id": "cockatrice", "archetype": "biped", "attack_style": "petrify_peck", "role": "mage"},
	},
	{
		"index": 8, "code": "F81-90", "theme_id": "astral_catacomb", "name_zh": "星界碎穹神殿",
		"floor_min": 81, "floor_max": 90,
		"floor_col": Color(0.18, 0.18, 0.28, 1.0), "wall_col": Color(0.14, 0.15, 0.24, 1.0),
		"rib_col": Color(0.42, 0.44, 0.58, 1.0), "ceil_col": Color(0.09, 0.10, 0.18, 1.0),
		"torch_col": Color(0.68, 0.66, 1.0, 1.0), "boss_torch_col": Color(0.56, 0.86, 1.0, 1.0),
		"torch_energy": 2.4, "primary_hazard": "arcane_rune", "secondary_hazard": "frost_rune",
		"monsters": [
			{"entry_id": "c11_mhb_mon_windblade_horned_drake", "name_zh": "风刃双角星穹龙", "family_id": "drake", "archetype": "quadruped", "attack_style": "tail_whip", "rank": "elite", "role": "ranger", "base_hp": 186.0},
			{"entry_id": "c2_mon_golden_belfry_gargoyle_sentry", "name_zh": "星界圣翼石像守卫", "family_id": "gargoyle", "archetype": "biped", "attack_style": "wing_dive", "rank": "elite", "role": "assassin", "base_hp": 184.0},
			{"entry_id": "c3_cw_mon_ruin_clockwork_survey_automaton", "name_zh": "星仪自律护殿构装", "family_id": "automaton", "archetype": "biped", "attack_style": "gear_slam", "rank": "elite", "role": "tank", "base_hp": 192.0},
			{"entry_id": "c2_mon_aquifer_frostjaw_sea_serpent", "name_zh": "星渊冰潮古蛇", "family_id": "serpent", "archetype": "quadruped", "attack_style": "tail_whip", "rank": "elite", "role": "mage", "base_hp": 196.0},
		],
		"sub_boss_a": {"entry_id": "c11_mhb_mon_windblade_horned_drake", "name_zh": "星穹风刃双角龙王", "family_id": "drake", "archetype": "quadruped", "attack_style": "tail_whip", "role": "ranger"},
		"sub_boss_b": {"entry_id": "c11_mhb_mon_magmashell_rollrock_beast", "name_zh": "碎穹熔壳古岩巨兽", "family_id": "beast", "archetype": "quadruped", "attack_style": "charge_ram", "role": "tank"},
		"apex_boss": {"entry_id": "c2_mon_boss_karst_abyss_hydra_matriarch", "name_zh": "星渊蚀潮九头古蛇主", "family_id": "hydra", "archetype": "quadruped", "attack_style": "tail_whip", "role": "mage"},
	},
	{
		"index": 9, "code": "F91-100", "theme_id": "cinder_crown_core", "name_zh": "烬冠王座深核",
		"floor_min": 91, "floor_max": 100,
		"floor_col": Color(0.24, 0.14, 0.14, 1.0), "wall_col": Color(0.18, 0.10, 0.11, 1.0),
		"rib_col": Color(0.64, 0.44, 0.22, 1.0), "ceil_col": Color(0.12, 0.06, 0.08, 1.0),
		"torch_col": Color(1.0, 0.54, 0.24, 1.0), "boss_torch_col": Color(1.0, 0.34, 0.14, 1.0),
		"torch_energy": 2.6, "primary_hazard": "magma_fissure", "secondary_hazard": "shadow_grate",
		"monsters": [
			{"entry_id": "c6_mhe_redscale_wyvern", "name_zh": "烬核赤鳞卫龙", "family_id": "wyvern", "archetype": "quadruped", "attack_style": "tail_whip", "rank": "elite", "role": "warrior", "base_hp": 210.0},
			{"entry_id": "c2_mon_crimson_miasma_carrion_roc", "name_zh": "烬王绯瘴巨鹏", "family_id": "roc", "archetype": "quadruped", "attack_style": "wing_dive", "rank": "elite", "role": "ranger", "base_hp": 205.0},
			{"entry_id": "c4_ca_mon_steam_slag_furnace_golem", "name_zh": "王座熔心蒸汽巨像", "family_id": "golem", "archetype": "biped", "attack_style": "club_overhead", "rank": "elite", "role": "tank", "base_hp": 225.0},
			{"entry_id": "c4_it_mon_rimehide_crag_wendigo_brute", "name_zh": "冰火裂渊古魔卫", "family_id": "wendigo", "archetype": "biped", "attack_style": "club_overhead", "rank": "elite", "role": "warrior", "base_hp": 218.0},
		],
		"sub_boss_a": {"entry_id": "c2_mon_boss_frostspine_ironclad_behemoth", "name_zh": "深核冰铁双卫巨兽", "family_id": "behemoth", "archetype": "quadruped", "attack_style": "charge_ram", "role": "tank"},
		"sub_boss_b": {"entry_id": "c6_mhe_redscale_wyvern", "name_zh": "烬冠赤鳞苍穹龙将", "family_id": "wyvern", "archetype": "quadruped", "attack_style": "tail_whip", "role": "warrior"},
		"apex_boss": {"entry_id": "c2_mon_boss_cinder_crown_chimera_lord", "name_zh": "烬冠奇美拉终极魔君", "family_id": "chimera", "archetype": "quadruped", "attack_style": "fire_breath", "role": "warrior"},
	},
]

var _world_seed: int = DEFAULT_WORLD_SEED
var _director_node: Node = null
var _owns_director_node: bool = false
var _backend_name: String = "gdscript_fallback"

var _portal_root: Node3D = null
var _overworld_portal_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS
var _saved_overworld_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS + FRONTIER_RUINS_RETURN_OFFSET

var _floor_root: Node3D = null
var _floor_geo_root: Node3D = null
var _floor_lights_root: Node3D = null
var _floor_chests_root: Node3D = null
var _floor_monsters_root: Node3D = null
var _floor_portals_root: Node3D = null

var _in_dungeon: bool = false
var _current_floor: int = 0
var _highest_reached_floor: int = 0
var _current_encounter_id: String = ""
var _current_layout: Dictionary = {}
var _current_spawn_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, 2.5)
var _current_return_portal_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, 5.2)
var _current_next_floor_pos: Vector3 = Vector3(0.0, DUNGEON_BASE_Y, -54.0)
var _current_boss_id: String = ""
var _current_boss_pos: Vector3 = Vector3.ZERO

var _active_monsters: Array[Dictionary] = []
var _active_chests: Array[Dictionary] = []
var _active_hazards: Array[Dictionary] = []
var _torch_lights: Array[OmniLight3D] = []
var _overworld_portal_mats: Array[StandardMaterial3D] = []
var _floor_glow_mats: Array[StandardMaterial3D] = []
var _delve_clock: float = 0.0

# Deterministic GDScript fallback state (used only if SeedWorldDirectorNode is absent)
var _fb_day: int = 0
var _fb_formation: String = "vanguard"
var _fb_tactic_order: String = "follow"
var _fb_companions: Array[String] = []
var _fb_opened_chests: Dictionary = {}
var _fb_cleared_floors: Array[int] = []
var _fb_frontier_pressure_pm: int = 600
var _fb_quest_stage: String = "stg_locate_portal"


func _ready() -> void:
	_ensure_director_node()
	if _portal_root == null:
		setup_overworld_portal(_overworld_portal_pos)


func _exit_tree() -> void:
	clear_delve()


func initialize_director(world_seed: int = DEFAULT_WORLD_SEED, world_layout: Dictionary = {}) -> bool:
	_world_seed = world_seed
	_ensure_director_node()

	var ok: bool = true
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("init_director"):
		ok = bool(_director_node.call("init_director", _world_seed))
		_backend_name = "rust_gdext"
	else:
		_backend_name = "gdscript_fallback"
		_fb_day = 0
		_fb_formation = "vanguard"
		_fb_tactic_order = "follow"
		_fb_companions.clear()
		_fb_opened_chests.clear()
		_fb_cleared_floors.clear()
		_fb_frontier_pressure_pm = 600
		_fb_quest_stage = "stg_locate_portal"

	var anchor_pos: Vector3 = _resolve_frontier_portal_anchor(world_layout)
	setup_overworld_portal(anchor_pos)
	return ok


func get_director_node() -> Node:
	_ensure_director_node()
	return _director_node


func get_backend_name() -> String:
	_ensure_director_node()
	return _backend_name


func is_in_dungeon() -> bool:
	return _in_dungeon


func get_current_floor() -> int:
	return _current_floor


func get_overworld_portal_position() -> Vector3:
	return _overworld_portal_pos


func get_overworld_portal_node() -> Node3D:
	return _portal_root


func set_overworld_return_pos(pos: Vector3) -> void:
	_saved_overworld_pos = pos


func get_active_monsters() -> Array[Dictionary]:
	return _active_monsters


func get_active_chests() -> Array[Dictionary]:
	return _active_chests


func setup_overworld_portal(anchor_pos: Vector3 = FRONTIER_RUINS_PORTAL_POS) -> Node3D:
	_clear_overworld_portal()
	_overworld_portal_pos = anchor_pos
	_saved_overworld_pos = anchor_pos + FRONTIER_RUINS_RETURN_OFFSET

	_portal_root = Node3D.new()
	_portal_root.name = "DeepwellEntrancePortal"
	_portal_root.position = anchor_pos
	_portal_root.set_meta("interactable_id", "deepwell_entrance_portal")
	_portal_root.set_meta("interactable_kind", "door")
	_portal_root.set_meta("interactable_label", "深井地下城入口 (第 1 层)")
	_portal_root.set_meta("interactable_hint", "[E] 进入深井地下城 (第 1 层)")
	_portal_root.set_meta("interactable_priority", 95)
	_portal_root.set_meta("portal_action", "enter_deepwell")
	_portal_root.set_meta("target_floor", 1)
	_portal_root.set_meta("zone_id", "Zone W")
	add_child(_portal_root)

	# Build stepped-voxel runic stone arch and basalt plinth
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var stone_dark: Color = Color(0.24, 0.25, 0.29, 1.0)
	var stone_mid: Color = Color(0.35, 0.36, 0.40, 1.0)
	var rune_trim: Color = Color(0.74, 0.56, 0.28, 1.0)

	# 3-tier stepped basalt plinth
	_append_box_to_surface(st, Vector3(0.0, 0.18, 0.0), Vector3(7.6, 0.36, 5.4), stone_dark)
	_append_box_to_surface(st, Vector3(0.0, 0.48, -0.1), Vector3(6.2, 0.28, 4.2), stone_mid)
	_append_box_to_surface(st, Vector3(0.0, 0.72, -0.2), Vector3(5.0, 0.20, 3.0), stone_dark)

	# Twin stepped runic pillars
	for side: float in [-2.1, 2.1]:
		_append_box_to_surface(st, Vector3(side, 1.15, -0.2), Vector3(1.15, 0.70, 1.15), stone_mid)
		_append_box_to_surface(st, Vector3(side, 2.85, -0.2), Vector3(0.92, 2.75, 0.92), stone_dark)
		_append_box_to_surface(st, Vector3(side, 4.45, -0.2), Vector3(1.22, 0.48, 1.22), stone_mid)
		_append_box_to_surface(st, Vector3(side * 0.88, 2.85, 0.28), Vector3(0.22, 2.2, 0.16), rune_trim)

	# Stepped lintel & keystone crown
	_append_box_to_surface(st, Vector3(0.0, 4.95, -0.2), Vector3(5.6, 0.62, 1.18), stone_mid)
	_append_box_to_surface(st, Vector3(0.0, 5.52, -0.2), Vector3(3.8, 0.54, 1.02), stone_dark)
	_append_box_to_surface(st, Vector3(0.0, 6.02, -0.2), Vector3(1.5, 0.52, 1.16), rune_trim)

	st.generate_normals()
	var arch_mesh: ArrayMesh = st.commit()
	var arch_mi: MeshInstance3D = MeshInstance3D.new()
	arch_mi.name = "RunicArchMesh"
	arch_mi.mesh = arch_mesh
	var arch_mat: StandardMaterial3D = StandardMaterial3D.new()
	arch_mat.vertex_color_use_as_albedo = true
	arch_mat.roughness = 0.86
	arch_mi.material_override = arch_mat
	_portal_root.add_child(arch_mi)

	# Glowing runic portal membrane
	var vortex_mi: MeshInstance3D = MeshInstance3D.new()
	vortex_mi.name = "RunicPortalGlow"
	var vortex_box: BoxMesh = BoxMesh.new()
	vortex_box.size = Vector3(3.15, 3.75, 0.18)
	vortex_mi.mesh = vortex_box
	vortex_mi.position = Vector3(0.0, 2.68, -0.2)
	var glow_mat: StandardMaterial3D = StandardMaterial3D.new()
	glow_mat.albedo_color = Color(0.16, 0.72, 0.92, 0.82)
	glow_mat.emission_enabled = true
	glow_mat.emission = Color(0.24, 0.82, 1.0, 1.0)
	glow_mat.emission_energy_multiplier = 2.4
	glow_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glow_mat.roughness = 0.2
	vortex_mi.material_override = glow_mat
	_overworld_portal_mats.append(glow_mat)
	_portal_root.add_child(vortex_mi)

	# Portal runic OmniLight3D
	var light: OmniLight3D = OmniLight3D.new()
	light.name = "PortalBeaconLight"
	light.position = Vector3(0.0, 3.0, 0.6)
	light.light_color = Color(0.32, 0.84, 1.0, 1.0)
	light.light_energy = 2.6
	light.omni_range = 14.0
	_portal_root.add_child(light)

	# Floating interactable label
	var lbl: Label3D = Label3D.new()
	lbl.name = "PortalInteractLabel"
	lbl.text = "[E] 进入深井地下城 (第 1 层)"
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 32
	lbl.pixel_size = 0.011
	lbl.position = Vector3(0.0, 6.75, 0.0)
	lbl.modulate = Color(0.76, 0.95, 1.0, 1.0)
	_portal_root.add_child(lbl)

	# Jolt StaticBody3D collision + InteractionRay target
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "PortalCollisionBody"
	body.set_meta("interactable_id", "deepwell_entrance_portal")
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", "深井地下城入口 (第 1 层)")
	body.set_meta("interactable_hint", "[E] 进入深井地下城 (第 1 层)")
	body.set_meta("interactable_priority", 95)
	body.set_meta("portal_action", "enter_deepwell")
	body.set_meta("target_floor", 1)
	_portal_root.add_child(body)

	var col_base: CollisionShape3D = CollisionShape3D.new()
	col_base.name = "PlinthCollider"
	var b_base: BoxShape3D = BoxShape3D.new()
	b_base.size = Vector3(7.6, 0.72, 5.4)
	col_base.shape = b_base
	col_base.position = Vector3(0.0, 0.36, 0.0)
	body.add_child(col_base)

	var col_gate: CollisionShape3D = CollisionShape3D.new()
	col_gate.name = "PortalGateCollider"
	var b_gate: BoxShape3D = BoxShape3D.new()
	b_gate.size = Vector3(5.2, 4.6, 1.2)
	col_gate.shape = b_gate
	col_gate.position = Vector3(0.0, 2.9, -0.2)
	body.add_child(col_gate)

	return _portal_root


func enter_deepwell_floor(floor_index: int, hydrator: Object) -> Dictionary:
	if floor_index < 1 or floor_index > 100:
		return {
			"ok": false,
			"error": "floor_index must be in 1..100",
			"floor_index": floor_index,
		}

	_ensure_director_node()
	var layout: Dictionary = _generate_floor_layout(floor_index)
	if not bool(layout.get("ok", false)):
		return {
			"ok": false,
			"error": str(layout.get("error", "layout_generation_failed")),
			"floor_index": floor_index,
		}

	# Cleanly free any previous underground dungeon floor first (0 leaks)
	_clear_active_floor_nodes()

	_floor_root = Node3D.new()
	_floor_root.name = "DeepwellFloor_%02d" % floor_index
	_floor_root.position = Vector3(0.0, DUNGEON_BASE_Y, 0.0)
	add_child(_floor_root)

	_floor_geo_root = Node3D.new()
	_floor_geo_root.name = "VaultedStoneArchitecture"
	_floor_root.add_child(_floor_geo_root)

	_floor_lights_root = Node3D.new()
	_floor_lights_root.name = "TorchlightChambers"
	_floor_root.add_child(_floor_lights_root)

	_floor_chests_root = Node3D.new()
	_floor_chests_root.name = "TreasureChests"
	_floor_root.add_child(_floor_chests_root)

	_floor_monsters_root = Node3D.new()
	_floor_monsters_root.name = "DungeonMonsters"
	_floor_root.add_child(_floor_monsters_root)

	_floor_portals_root = Node3D.new()
	_floor_portals_root.name = "DungeonPortalsAndStairs"
	_floor_root.add_child(_floor_portals_root)

	var rooms: Array = layout.get("rooms", []) as Array
	var corridors: Array = layout.get("corridors", []) as Array
	var hazards: Array = layout.get("hazard_tiles", []) as Array
	var monster_spawns: Array = layout.get("monster_spawns", []) as Array
	var chests: Array = layout.get("treasure_chests", []) as Array

	# 1. Construct walkable Jolt-collided 3D stepped-voxel dungeon architecture
	_build_dungeon_architecture(floor_index, rooms, corridors)

	# 2. Construct hazard tiles
	_build_hazard_tiles(hazards)

	# 3. Construct Return Portal (Room 0) and Descending Stairs (Final Room)
	var ret_spec: Dictionary = layout.get("return_portal", {}) as Dictionary
	var ret_local: Vector3 = _vec3_from_variant(ret_spec.get("pos", [0.0, 0.0, 5.2]))
	_build_return_portal(ret_spec, ret_local)

	var next_spec: Dictionary = layout.get("next_floor_stairs", {}) as Dictionary
	var next_local: Vector3 = _vec3_from_variant(next_spec.get("pos", [0.0, 0.0, -54.0]))
	_build_descending_stairs(next_spec, next_local, floor_index)

	# 4. Hydrate interactive Treasure Chests
	_spawn_dungeon_chests(chests, hydrator)

	# 5. Hydrate hostile Option B Monsters & Milestone Floor Boss
	_spawn_dungeon_monsters(monster_spawns, hydrator)

	var spawn_local: Vector3 = _vec3_from_variant(layout.get("spawn_pos", [0.0, 0.0, 2.5]))
	_current_spawn_pos = Vector3(spawn_local.x, DUNGEON_BASE_Y + spawn_local.y + 0.05, spawn_local.z)
	_current_return_portal_pos = Vector3(ret_local.x, DUNGEON_BASE_Y + ret_local.y, ret_local.z)
	_current_next_floor_pos = Vector3(next_local.x, DUNGEON_BASE_Y + next_local.y, next_local.z)

	_in_dungeon = true
	_current_floor = floor_index
	if floor_index > _highest_reached_floor:
		_highest_reached_floor = floor_index
	_current_encounter_id = str(layout.get("encounter_id", "enc_dw_f%03d" % floor_index))
	_current_layout = layout.duplicate(true)
	_current_boss_id = str(layout.get("boss_id", ""))
	_current_boss_pos = Vector3.ZERO
	for m: Dictionary in _active_monsters:
		if bool(m.get("is_boss", false)):
			var mn: Node3D = m.get("node", null) as Node3D
			if mn != null:
				_current_boss_pos = mn.global_position
			break

	var stratum_prof: Dictionary = get_stratum_profile(floor_index)
	return {
		"ok": true,
		"floor_index": floor_index,
		"stratum": str(layout.get("stratum", stratum_prof["code"])),
		"stratum_name_zh": str(stratum_prof["name_zh"]),
		"stratum_theme": str(stratum_prof["theme_id"]),
		"encounter_id": _current_encounter_id,
		"backend": _backend_name,
		"spawn_pos": _current_spawn_pos,
		"return_portal_pos": _current_return_portal_pos,
		"next_floor_pos": _current_next_floor_pos,
		"room_count": rooms.size(),
		"corridor_count": corridors.size(),
		"monster_count": _active_monsters.size(),
		"chest_count": _active_chests.size(),
		"hazard_count": _active_hazards.size(),
		"boss_id": _current_boss_id,
		"boss_pos": _current_boss_pos,
		"layout": _current_layout,
	}


func exit_to_overworld() -> Dictionary:
	var prev_floor: int = _current_floor
	var retreat_receipt: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("retreat_deepwell_to_surface"):
		var raw_ret: String = str(_director_node.call("retreat_deepwell_to_surface"))
		var parsed: Variant = JSON.parse_string(raw_ret)
		if parsed is Dictionary:
			retreat_receipt = parsed as Dictionary

	_clear_active_floor_nodes()
	return {
		"ok": true,
		"returned_from_floor": prev_floor,
		"overworld_pos": _saved_overworld_pos,
		"portal_pos": _overworld_portal_pos,
		"retreat_receipt": retreat_receipt,
	}


func open_dungeon_chest(chest_id: String, slot_index: int = 0) -> Dictionary:
	var cid: String = chest_id.strip_edges()
	if cid.is_empty():
		return {"ok": false, "error": "empty_chest_id"}

	var result: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("open_deepwell_chest"):
		var raw: String = str(_director_node.call("open_deepwell_chest", cid, slot_index))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			result = parsed as Dictionary
	else:
		var key: String = "%s::%s" % [_current_encounter_id, cid]
		if _fb_opened_chests.has(key):
			result = {"ok": false, "code": "chest_open_rejected", "error": "chest already opened"}
		else:
			_fb_opened_chests[key] = true
			result = {
				"ok": true,
				"chest_id": cid,
				"encounter_id": _current_encounter_id,
				"slot_index": slot_index,
				"reward_id": "dw_t1_warden_lantern",
				"reward_name_zh": "深井守望提灯",
				"instance_id": "inst_fb_%s" % cid,
			}

	if bool(result.get("ok", false)):
		for ch: Dictionary in _active_chests:
			if str(ch.get("chest_id", "")) == cid:
				ch["opened"] = true
				var lbl: Label3D = ch.get("label_node", null) as Label3D
				if lbl != null and is_instance_valid(lbl):
					lbl.text = "%s [已开启]" % str(ch.get("label_zh", "深井宝箱"))
					lbl.modulate = Color(0.62, 0.64, 0.66, 1.0)
				break
	return result


func defeat_dungeon_monster(monster_id: String) -> Dictionary:
	for m: Dictionary in _active_monsters:
		if str(m.get("id", "")) == monster_id:
			m["alive"] = false
			m["hp"] = 0.0
			var lbl: Label3D = m.get("hp_label", null) as Label3D
			if lbl != null and is_instance_valid(lbl):
				lbl.text = "%s [已击倒]" % str(m.get("name_zh", monster_id))
				lbl.modulate = Color(0.95, 0.84, 0.42, 1.0)
			var remaining: int = 0
			for other: Dictionary in _active_monsters:
				if bool(other.get("alive", true)):
					remaining += 1
			var settlement: Dictionary = {}
			if remaining == 0:
				settlement = _settle_active_floor_clear()
			return {
				"ok": true,
				"monster_id": monster_id,
				"was_boss": bool(m.get("is_boss", false)),
				"remaining_monsters": remaining,
				"floor_cleared": remaining == 0,
				"settlement": settlement,
			}
	return {"ok": false, "error": "monster_not_found"}


func advance_campaign_and_warfront(day: int, action: Dictionary = {}) -> Dictionary:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("advance_campaign_and_warfront"):
		var raw: String = str(_director_node.call("advance_campaign_and_warfront", day, JSON.stringify(action)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary

	# Deterministic GDScript fallback
	_fb_day = maxi(_fb_day, day)
	var act: String = str(action.get("action", "advance_day"))
	if act == "reinforce_front":
		_fb_frontier_pressure_pm = maxi(100, _fb_frontier_pressure_pm - 60)
	elif act == "advance_quest_stage":
		_fb_quest_stage = str(action.get("next_stage_id", "end_vanguard_push"))
	return get_macro_world_summary()


func manage_companion_party(cmd: Dictionary = {}) -> Dictionary:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("manage_companion_party"):
		var raw: String = str(_director_node.call("manage_companion_party", JSON.stringify(cmd)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			var res_d: Dictionary = parsed as Dictionary
			if not res_d.has("party_members"):
				res_d["party_members"] = _build_companion_member_records(res_d.get("members", _fb_companions))
			return res_d

	# Deterministic GDScript fallback
	var c: String = str(cmd.get("cmd", cmd.get("action", "status"))).to_lower()
	match c:
		"recruit":
			var rid: String = str(cmd.get("resident_id", "res_comp_kael"))
			if not _fb_companions.has(rid):
				_fb_companions.append(rid)
		"dismiss":
			var did: String = str(cmd.get("resident_id", ""))
			if did.is_empty() and not _fb_companions.is_empty():
				_fb_companions.pop_back()
			else:
				_fb_companions.erase(did)
		"set_formation", "switch_formation", "formation":
			_fb_formation = str(cmd.get("formation", "vanguard"))
		"issue_order", "order":
			_fb_tactic_order = str(cmd.get("order", "follow"))

	return {
		"ok": true,
		"formation": _fb_formation,
		"formation_kind": _fb_formation,
		"tactic_order": _fb_tactic_order,
		"party_size": 1 + _fb_companions.size(),
		"members": _fb_companions.duplicate(),
		"party_members": _build_companion_member_records(_fb_companions),
		"identity_audit": {"duplicate_clone_count": 0},
	}


static func get_stratum_profile(floor_index: int) -> Dictionary:
	var clamped: int = clampi(floor_index, 1, DEEPWELL_TOTAL_FLOORS)
	var idx: int = clampi((clamped - 1) / 10, 0, DEEPWELL_STRATA.size() - 1)
	return (DEEPWELL_STRATA[idx] as Dictionary).duplicate(true)


static func get_all_strata() -> Array[Dictionary]:
	return DEEPWELL_STRATA.duplicate(true)


static func get_boss_spec_for_floor(floor_index: int) -> Dictionary:
	var clamped: int = clampi(floor_index, 1, DEEPWELL_TOTAL_FLOORS)
	var stratum: Dictionary = get_stratum_profile(clamped)
	if clamped % 10 == 0:
		return (stratum["apex_boss"] as Dictionary).duplicate(true)
	if clamped % 6 == 0:
		return (stratum["sub_boss_b"] as Dictionary).duplicate(true)
	return (stratum["sub_boss_a"] as Dictionary).duplicate(true)


static func get_floor_milestone_summary() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for s: Dictionary in DEEPWELL_STRATA:
		var cap_floor: int = int(s["floor_max"])
		var apex: Dictionary = s["apex_boss"] as Dictionary
		out.append({
			"stratum": str(s["code"]),
			"theme_id": str(s["theme_id"]),
			"name_zh": str(s["name_zh"]),
			"capstone_floor": cap_floor,
			"boss_entry_id": str(apex["entry_id"]),
			"boss_name_zh": str(apex["name_zh"]),
			"primary_hazard": str(s["primary_hazard"]),
		})
	return out


func _build_companion_member_records(raw_members: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw_members is Array):
		return out
	for m_v: Variant in (raw_members as Array):
		if m_v is Dictionary:
			var md: Dictionary = (m_v as Dictionary).duplicate(true)
			var mid: String = str(md.get("resident_id", md.get("id", "")))
			if COMPANION_PROFILE_CATALOG.has(mid):
				var base: Dictionary = (COMPANION_PROFILE_CATALOG[mid] as Dictionary).duplicate(true)
				for k: Variant in md.keys():
					base[str(k)] = md[k]
				out.append(base)
			else:
				out.append(md)
		elif m_v is String:
			var sid: String = str(m_v)
			if COMPANION_PROFILE_CATALOG.has(sid):
				var rec: Dictionary = (COMPANION_PROFILE_CATALOG[sid] as Dictionary).duplicate(true)
				rec["status"] = "healthy"
				out.append(rec)
			else:
				out.append({
					"resident_id": sid,
					"name_zh": sid,
					"role": "warrior",
					"status": "healthy",
					"lv": 5,
					"hp": 54.0,
					"max_hp": 58.0,
					"mp": 0.80,
					"portrait": "hero_human_mercenary",
				})
	return out


func snapshot_director_json() -> String:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("snapshot_director_json"):
		return str(_director_node.call("snapshot_director_json"))
	return JSON.stringify({
		"schema_version": 1,
		"fallback": true,
		"world_seed": _world_seed,
		"day": _fb_day,
		"formation": _fb_formation,
		"tactic_order": _fb_tactic_order,
		"companions": _fb_companions,
		"opened_chests": _fb_opened_chests,
		"highest_reached_floor": _highest_reached_floor,
		"frontier_pressure_pm": _fb_frontier_pressure_pm,
		"quest_stage": _fb_quest_stage,
	})


func restore_director_json(json_str: String) -> bool:
	_ensure_director_node()
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("restore_director_json"):
		return bool(_director_node.call("restore_director_json", json_str))

	var parsed: Variant = JSON.parse_string(json_str)
	if not (parsed is Dictionary):
		return false
	var d: Dictionary = parsed as Dictionary
	if int(d.get("schema_version", 0)) != 1:
		return false
	_world_seed = int(d.get("world_seed", _world_seed))
	_fb_day = int(d.get("day", 0))
	_fb_formation = str(d.get("formation", "vanguard"))
	_fb_tactic_order = str(d.get("tactic_order", "follow"))
	_fb_companions.clear()
	for c: Variant in (d.get("companions", []) as Array):
		_fb_companions.append(str(c))
	_fb_opened_chests = (d.get("opened_chests", {}) as Dictionary).duplicate(true)
	_highest_reached_floor = int(d.get("highest_reached_floor", 0))
	_fb_frontier_pressure_pm = int(d.get("frontier_pressure_pm", 600))
	_fb_quest_stage = str(d.get("quest_stage", "stg_locate_portal"))
	return true


func get_macro_world_summary() -> Dictionary:
	_ensure_director_node()
	var base_summary: Dictionary = {}
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("get_macro_world_summary_json"):
		var raw: String = str(_director_node.call("get_macro_world_summary_json"))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			base_summary = parsed as Dictionary

	if base_summary.is_empty():
		base_summary = {
			"ok": true,
			"world_seed": _world_seed,
			"day": _fb_day,
			"chapter_index": 1,
			"chapter_title_zh": "第一章: 深井井口与荒野遗迹",
			"unlocked_chapters": ["chapter_1_deepwell_collar"],
			"active_quests": [{
				"quest_id": "q_ch1_deepwell_threshold",
				"title_zh": "踏入深井第一层",
				"status": "active",
				"current_stage": _fb_quest_stage,
			}],
			"ready_quests": [],
			"completed_quests": [],
			"quest_dag_branches": [],
			"warfront_status": {
				"stance": "hostile",
				"frontier_pressure_pm": _fb_frontier_pressure_pm,
				"supply_stock": 220,
			},
			"regional_events": [],
			"companion_party": {
				"formation": _fb_formation,
				"formation_kind": _fb_formation,
				"tactic_order": _fb_tactic_order,
				"party_size": 1 + _fb_companions.size(),
				"members": _fb_companions.duplicate(),
			},
			"deepwell_status": {
				"current_floor": _current_floor,
				"highest_reached_floor": _highest_reached_floor,
				"cleared_floors": _fb_cleared_floors.duplicate(),
			},
		}

	# Enrich with live runtime delve info + SeedHud Journal J-tab arrays
	var dw_status: Dictionary = (base_summary.get("deepwell_status", {}) as Dictionary).duplicate(true)
	dw_status["in_dungeon"] = _in_dungeon
	dw_status["active_floor_index"] = _current_floor
	dw_status["portal_pos"] = _overworld_portal_pos
	dw_status["backend"] = _backend_name
	base_summary["deepwell_status"] = dw_status

	var journal_entries: Array[Dictionary] = []
	for q_raw: Variant in (base_summary.get("active_quests", []) as Array):
		if q_raw is Dictionary:
			var q: Dictionary = q_raw as Dictionary
			journal_entries.append({
				"id": str(q.get("quest_id", "")),
				"title": str(q.get("title_zh", "战役任务")),
				"detail": "阶段: %s | 状态: %s" % [str(q.get("current_stage", "")), str(q.get("status", "active"))],
				"completed": false,
			})
	for q_raw: Variant in (base_summary.get("completed_quests", []) as Array):
		if q_raw is Dictionary:
			var q: Dictionary = q_raw as Dictionary
			journal_entries.append({
				"id": str(q.get("quest_id", "")),
				"title": str(q.get("title_zh", "已完成任务")),
				"detail": "结局: %s" % str(q.get("completed_ending", "completed")),
				"completed": true,
			})

	var wf: Dictionary = base_summary.get("warfront_status", {}) as Dictionary
	var cp: Dictionary = base_summary.get("companion_party", {}) as Dictionary
	var explain_lines: Array[String] = [
		"战役章节: %s (第 %d 日)" % [str(base_summary.get("chapter_title_zh", "")), int(base_summary.get("day", 0))],
		"前线态势: %s | 边境压力 %d permille | 补给 %d" % [
			str(wf.get("stance", "hostile")),
			int(wf.get("frontier_pressure_pm", 0)),
			int(wf.get("supply_stock", 0)),
		],
		"同伴编队: %d 人 | 阵型 %s (%s) | 战术 %s" % [
			int(cp.get("party_size", 1)),
			str(cp.get("formation", "vanguard")),
			str(cp.get("formation_kind", "wedge")),
			str(cp.get("tactic_order", "follow")),
		],
		"深井进度: 当前第 %d 层 | 最高抵达第 %d 层 | 入口坐标 Zone W (%.0f, %.0f, %.0f)" % [
			_current_floor,
			int(dw_status.get("highest_reached_floor", _highest_reached_floor)),
			_overworld_portal_pos.x,
			_overworld_portal_pos.y,
			_overworld_portal_pos.z,
		],
	]

	base_summary["journal_entries"] = journal_entries
	base_summary["explain_lines"] = explain_lines
	return base_summary


func step_delve(delta: float, player_pos: Vector3) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.1)
	_delve_clock += dt

	# Animate overworld runic arch pulse
	var pulse: float = 2.1 + 0.55 * sin(_delve_clock * 2.8)
	for mat: StandardMaterial3D in _overworld_portal_mats:
		if is_instance_valid(mat):
			mat.emission_energy_multiplier = pulse

	if not _in_dungeon:
		var dist_portal: float = player_pos.distance_to(_overworld_portal_pos)
		var near_overworld: Dictionary = {}
		if dist_portal <= 4.5:
			near_overworld = {
				"interactable_id": "deepwell_entrance_portal",
				"interactable_kind": "door",
				"interactable_label": "深井地下城入口 (第 1 层)",
				"interactable_hint": "[E] 进入深井地下城 (第 1 层)",
				"portal_action": "enter_deepwell",
				"target_floor": 1,
				"distance": dist_portal,
			}
		return {
			"in_dungeon": false,
			"floor_index": 0,
			"active_monsters": 0,
			"unopened_chests": 0,
			"hazard_damage": 0.0,
			"active_hazards_hit": [],
			"near_interactable": near_overworld,
		}

	# Flicker dungeon torches & pulse underground portal runes
	for idx: int in range(_torch_lights.size()):
		var tl: OmniLight3D = _torch_lights[idx]
		if is_instance_valid(tl):
			tl.light_energy = 2.0 + 0.28 * sin(_delve_clock * 5.2 + float(idx) * 1.7)
	for gmat: StandardMaterial3D in _floor_glow_mats:
		if is_instance_valid(gmat):
			gmat.emission_energy_multiplier = 2.0 + 0.45 * sin(_delve_clock * 3.1)

	# Step Option B dungeon monsters + CreatureAnimator + nocturnal dungeon eye glow
	var living_monsters: int = 0
	var dungeon_ambient: float = 0.12
	for m: Dictionary in _active_monsters:
		var mnode: Node3D = m.get("node", null) as Node3D
		if mnode == null or not is_instance_valid(mnode):
			continue
		var anim: CreatureAnimator = m.get("animator", null) as CreatureAnimator
		var alive: bool = bool(m.get("alive", true))
		if not alive:
			if anim != null and is_instance_valid(anim):
				anim.step_animation(dt)
				_sync_monster_eyes(m, {"blink_closed": 1.0, "night_glow": 0.0, "pupil_dilation": 0.25}, dungeon_ambient, false)
			continue

		living_monsters += 1
		var home_pos: Vector3 = m.get("home_pos", mnode.global_position) as Vector3
		var to_player: Vector3 = player_pos - mnode.global_position
		var horiz: Vector3 = Vector3(to_player.x, 0.0, to_player.z)
		var dist_p: float = horiz.length()
		var aggro_r: float = float(m.get("aggro_radius", 12.0))
		var is_boss: bool = bool(m.get("is_boss", false))
		var prim: String = "idle"
		var alertness: float = 0.35

		if dist_p <= aggro_r and dist_p > 0.2:
			alertness = 0.94
			var dir: Vector3 = horiz.normalized()
			mnode.rotation.y = lerp_angle(mnode.rotation.y, atan2(dir.x, dir.z), clampf(dt * 6.0, 0.0, 1.0))
			if dist_p <= (3.2 if is_boss else 2.2):
				prim = "attack"
			else:
				prim = "run" if dist_p > 5.0 else "prowl"
				var step_spd: float = 2.4 if is_boss else 2.8
				var candidate: Vector3 = mnode.position + Vector3(dir.x, 0.0, dir.z) * step_spd * dt
				var local_home: Vector3 = m.get("local_home_pos", mnode.position) as Vector3
				var leash: float = 7.5 if is_boss else 4.5
				if Vector2(candidate.x - local_home.x, candidate.z - local_home.z).length() <= leash:
					mnode.position = candidate
		else:
			var angle: float = _delve_clock * 0.55 + float(m.get("seed", 1))
			var orbit: Vector3 = Vector3(cos(angle) * 1.1, 0.0, sin(angle) * 1.1)
			var local_home: Vector3 = m.get("local_home_pos", mnode.position) as Vector3
			var target_local: Vector3 = local_home + orbit
			var delta_patrol: Vector3 = target_local - mnode.position
			if delta_patrol.length() > 0.25:
				var pdir: Vector3 = delta_patrol.normalized()
				mnode.position += Vector3(pdir.x, 0.0, pdir.z) * 1.1 * dt
				mnode.rotation.y = lerp_angle(mnode.rotation.y, atan2(pdir.x, pdir.z), clampf(dt * 3.5, 0.0, 1.0))
				prim = "walk"

		if anim != null and is_instance_valid(anim):
			anim.set_creature_context(str(m.get("family_id", "goblin")), dungeon_ambient, alertness)
			if anim.has_method("set_primitive"):
				anim.call("set_primitive", prim)
			anim.step_animation(dt)
			_sync_monster_eyes(m, anim.get_eye_state(), dungeon_ambient, dist_p <= aggro_r or is_boss)
		m["home_pos"] = home_pos

	# Check hazard tiles proximity
	var hazard_damage: float = 0.0
	var hit_hazards: Array[String] = []
	for h: Dictionary in _active_hazards:
		var hpos: Vector3 = h.get("world_pos", Vector3.ZERO) as Vector3
		var rad: float = float(h.get("radius_m", 1.6))
		if Vector2(player_pos.x - hpos.x, player_pos.z - hpos.z).length() <= rad and absf(player_pos.y - hpos.y) <= 2.2:
			hazard_damage += float(h.get("damage_per_sec", 6.0)) * dt
			hit_hazards.append(str(h.get("id", "")))

	# Count unopened chests and find nearest dungeon interactable
	var unopened: int = 0
	var nearest: Dictionary = {}
	var best_dist: float = 4.2

	var d_ret: float = player_pos.distance_to(_current_return_portal_pos)
	if d_ret <= best_dist:
		best_dist = d_ret
		nearest = {
			"interactable_id": "dw_f%02d_return_portal" % _current_floor,
			"interactable_kind": "door",
			"interactable_label": "深井返回传送门",
			"interactable_hint": "[E] 返回地表 (边境遗迹)",
			"portal_action": "return_to_overworld",
			"distance": d_ret,
		}

	var d_next: float = player_pos.distance_to(_current_next_floor_pos)
	if d_next <= best_dist and _current_floor < 100:
		best_dist = d_next
		nearest = {
			"interactable_id": "dw_f%02d_next_stairs" % _current_floor,
			"interactable_kind": "door",
			"interactable_label": "下行石阶 (前往第 %d 层)" % (_current_floor + 1),
			"interactable_hint": "[E] 前往第 %d 层" % (_current_floor + 1),
			"portal_action": "descend_next_floor",
			"target_floor": _current_floor + 1,
			"distance": d_next,
		}

	for ch: Dictionary in _active_chests:
		if not bool(ch.get("opened", false)):
			unopened += 1
			var cpos: Vector3 = ch.get("world_pos", Vector3.ZERO) as Vector3
			var dc: float = player_pos.distance_to(cpos)
			if dc <= best_dist:
				best_dist = dc
				nearest = {
					"interactable_id": str(ch.get("chest_id", "")),
					"interactable_kind": "chest",
					"interactable_label": str(ch.get("label_zh", "深井宝箱")),
					"interactable_hint": "[E] 开启深井宝箱",
					"chest_id": str(ch.get("chest_id", "")),
					"distance": dc,
				}

	return {
		"in_dungeon": true,
		"floor_index": _current_floor,
		"active_monsters": living_monsters,
		"unopened_chests": unopened,
		"hazard_damage": hazard_damage,
		"active_hazards_hit": hit_hazards,
		"near_interactable": nearest,
	}


func clear_delve() -> void:
	_clear_active_floor_nodes()
	_clear_overworld_portal()
	if _director_node != null and is_instance_valid(_director_node):
		if _owns_director_node:
			if _director_node.get_parent() == self:
				remove_child(_director_node)
			_director_node.free()
	_director_node = null
	_owns_director_node = false
	_current_layout.clear()


func _clear_overworld_portal() -> void:
	_overworld_portal_mats.clear()
	if _portal_root != null and is_instance_valid(_portal_root):
		if _portal_root.get_parent() == self:
			remove_child(_portal_root)
		_portal_root.free()
	_portal_root = null


func _clear_active_floor_nodes() -> void:
	_active_monsters.clear()
	_active_chests.clear()
	_active_hazards.clear()
	_torch_lights.clear()
	_floor_glow_mats.clear()

	if _floor_root != null and is_instance_valid(_floor_root):
		if _floor_root.get_parent() == self:
			remove_child(_floor_root)
		_floor_root.free()

	_floor_root = null
	_floor_geo_root = null
	_floor_lights_root = null
	_floor_chests_root = null
	_floor_monsters_root = null
	_floor_portals_root = null
	_in_dungeon = false
	_current_floor = 0
	_current_encounter_id = ""
	_current_boss_id = ""
	_current_boss_pos = Vector3.ZERO


func _ensure_director_node() -> void:
	if _director_node != null and is_instance_valid(_director_node):
		return
	if ClassDB.class_exists("SeedWorldDirectorNode"):
		var inst: Variant = ClassDB.instantiate("SeedWorldDirectorNode")
		if inst is Node:
			_director_node = inst as Node
			_director_node.name = "SeedWorldDirectorNode"
			add_child(_director_node)
			_owns_director_node = true
			if _director_node.has_method("init_director"):
				_director_node.call("init_director", _world_seed)
			_backend_name = "rust_gdext"
			return
	_backend_name = "gdscript_fallback"


func _resolve_frontier_portal_anchor(world_layout: Dictionary) -> Vector3:
	if world_layout.has("deepwell_portal_pos"):
		return _vec3_from_variant(world_layout["deepwell_portal_pos"])
	return FRONTIER_RUINS_PORTAL_POS


func _generate_floor_layout(floor_index: int) -> Dictionary:
	var clamped_floor: int = clampi(floor_index, 1, DEEPWELL_TOTAL_FLOORS)
	var stratum: Dictionary = get_stratum_profile(clamped_floor)
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("generate_deepwell_floor"):
		var raw: String = str(_director_node.call("generate_deepwell_floor", clamped_floor))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return _enrich_layout_for_stratum(parsed as Dictionary, clamped_floor, stratum)

	# Complete deterministic GDScript fallback matching Rust schema across all 100 floors
	var is_boss: bool = (clamped_floor % 3 == 0) or (clamped_floor % 10 == 0)
	var final_z: float = -52.0 if is_boss else -49.0
	var final_sz: Array = [22.0, 9.2, 22.0] if is_boss else [16.0, 7.2, 16.0]
	var hp_scale: float = 1.0 + float(clamped_floor - 1) * 0.18
	var pool: Array = stratum["monsters"] as Array
	var spawn_pts: Array = [
		[1, [-2.8, 0.0, -21.5]],
		[1, [3.2, 0.0, -26.5]],
		[2, [-18.5, 0.0, -22.5]],
		[3, [19.0, 0.0, -26.5]],
	]
	var monsters: Array = []
	for i: int in range(spawn_pts.size()):
		var pt_pair: Array = spawn_pts[i] as Array
		var tmpl: Dictionary = pool[(i + clamped_floor) % pool.size()] as Dictionary
		monsters.append({
			"id": "dw_f%02d_mob_%02d" % [clamped_floor, i + 1],
			"entry_id": str(tmpl["entry_id"]),
			"name_zh": str(tmpl["name_zh"]),
			"family_id": str(tmpl["family_id"]),
			"archetype": str(tmpl["archetype"]),
			"attack_style": str(tmpl["attack_style"]),
			"room_index": int(pt_pair[0]),
			"pos": pt_pair[1],
			"rank": str(tmpl["rank"]),
			"role": str(tmpl["role"]),
			"max_hp": int(round(float(tmpl["base_hp"]) * hp_scale)),
			"is_boss": false,
			"nocturnal": true,
		})

	var boss_id: String = ""
	if is_boss:
		var bspec: Dictionary = get_boss_spec_for_floor(clamped_floor)
		boss_id = "dw_f%02d_boss_%s" % [clamped_floor, str(bspec["family_id"])]
		monsters.append({
			"id": boss_id,
			"entry_id": str(bspec["entry_id"]),
			"name_zh": str(bspec["name_zh"]),
			"family_id": str(bspec["family_id"]),
			"archetype": str(bspec["archetype"]),
			"attack_style": str(bspec["attack_style"]),
			"room_index": 4,
			"pos": [0.0, 0.0, final_z + 1.5],
			"rank": "boss",
			"role": str(bspec["role"]),
			"max_hp": int(round(280.0 * hp_scale)),
			"is_boss": true,
			"nocturnal": true,
			"apex_encounter_id": "apex_dw_fb_f%03d" % clamped_floor,
		})

	var hazards: Array = [
		{
			"id": "haz_f%02d_01" % clamped_floor,
			"room_index": 1,
			"element": str(stratum["primary_hazard"]),
			"pos": [-3.2, 0.0, -24.0],
			"size": [2.6, 0.18, 2.6],
			"radius_m": 1.6,
			"damage_per_sec": 6.5 + float(int(stratum["index"])) * 1.4,
		},
		{
			"id": "haz_f%02d_02" % clamped_floor,
			"room_index": 4 if is_boss else 3,
			"element": str(stratum["secondary_hazard"]),
			"pos": [5.5, 0.0, -52.0] if is_boss else [20.0, 0.0, -24.0],
			"size": [2.8, 0.18, 2.8],
			"radius_m": 1.8,
			"damage_per_sec": 8.0 + float(int(stratum["index"])) * 1.6,
		},
	]

	return {
		"ok": true,
		"floor_index": clamped_floor,
		"stratum": str(stratum["code"]),
		"stratum_name_zh": str(stratum["name_zh"]),
		"stratum_theme": str(stratum["theme_id"]),
		"encounter_id": "enc_dw_fb_f%03d" % clamped_floor,
		"is_boss_floor": is_boss,
		"boss_id": boss_id,
		"spawn_pos": [0.0, 0.0, 2.5],
		"return_portal": {
			"id": "dw_f%02d_return_portal" % clamped_floor,
			"label_zh": "深井返回传送门",
			"hint_zh": "[E] 返回地表 (边境遗迹)",
			"pos": [0.0, 0.0, 5.2],
		},
		"next_floor_stairs": {
			"id": "dw_f%02d_next_stairs" % clamped_floor,
			"target_floor": mini(clamped_floor + 1, DEEPWELL_TOTAL_FLOORS),
			"available": clamped_floor < DEEPWELL_TOTAL_FLOORS,
			"label_zh": "下行石阶 (前往第 %d 层)" % mini(clamped_floor + 1, DEEPWELL_TOTAL_FLOORS),
			"pos": [0.0, 0.0, final_z - (float(final_sz[2]) * 0.5) + 2.2],
		},
		"rooms": [
			{"index": 0, "id": "r0_entry", "kind": "entry_antechamber", "center": [0.0, 0.0, 0.0], "size": [14.0, 6.2, 14.0], "elevation_y": 0.0},
			{"index": 1, "id": "r1_guard", "kind": "guard_hall", "center": [0.0, 0.0, -24.0], "size": [16.0, 6.8, 16.0], "elevation_y": 0.0},
			{"index": 2, "id": "r2_reliquary", "kind": "reliquary_vault", "center": [-20.0, 0.0, -24.0], "size": [12.0, 5.8, 12.0], "elevation_y": 0.0},
			{"index": 3, "id": "r3_crypt", "kind": "hazard_crypt", "center": [20.0, 0.0, -24.0], "size": [12.0, 5.8, 12.0], "elevation_y": 0.0},
			{"index": 4, "id": "r4_final", "kind": "boss_sanctum" if is_boss else "descent_chamber", "center": [0.0, 0.0, final_z], "size": final_sz, "elevation_y": 0.0},
		],
		"corridors": [
			{"id": "c0_1", "from_room": 0, "to_room": 1, "start": [0.0, 0.0, -7.0], "end": [0.0, 0.0, -16.0], "width_m": 5.2, "height_m": 4.8, "elevation_y": 0.0},
			{"id": "c1_2", "from_room": 1, "to_room": 2, "start": [-8.0, 0.0, -24.0], "end": [-14.0, 0.0, -24.0], "width_m": 4.6, "height_m": 4.5, "elevation_y": 0.0},
			{"id": "c1_3", "from_room": 1, "to_room": 3, "start": [8.0, 0.0, -24.0], "end": [14.0, 0.0, -24.0], "width_m": 4.6, "height_m": 4.5, "elevation_y": 0.0},
			{"id": "c1_4", "from_room": 1, "to_room": 4, "start": [0.0, 0.0, -32.0], "end": [0.0, 0.0, final_z + float(final_sz[2]) * 0.5], "width_m": 5.6, "height_m": 5.2, "elevation_y": 0.0},
		],
		"hazard_tiles": hazards,
		"monster_spawns": monsters,
		"treasure_chests": [
			{"chest_id": "chest_f%02d_reliquary" % clamped_floor, "label_zh": "藏宝壁龛铁箱", "room_index": 2, "pos": [-22.5, 0.0, -24.0], "tier": clampi(1 + clamped_floor / 25, 1, 4), "reward_id": "dw_t1_warden_lantern", "opened": false},
			{"chest_id": "chest_f%02d_vault" % clamped_floor, "label_zh": "霸主圣坛秘宝箱" if is_boss else "石室遗物箱", "room_index": 4 if is_boss else 3, "pos": [0.0, 0.0, final_z - 5.5] if is_boss else [22.5, 0.0, -24.0], "tier": clampi(2 + clamped_floor / 30, 1, 4), "reward_id": "dw_t2_cinder_greatsword", "opened": false},
		],
	}


func _enrich_layout_for_stratum(layout: Dictionary, floor_index: int, stratum: Dictionary) -> Dictionary:
	var out: Dictionary = layout.duplicate(true)
	out["stratum"] = str(stratum["code"])
	out["stratum_name_zh"] = str(stratum["name_zh"])
	out["stratum_theme"] = str(stratum["theme_id"])
	if floor_index <= 3:
		return out
	# Upgrade deeper strata (F04..F100) with stratum-specific verified catalog creatures & bosses
	# while preserving every Rust actor ID, position, rank, HP, and apex_encounter_id.
	var pool: Array = stratum["monsters"] as Array
	var bspec: Dictionary = get_boss_spec_for_floor(floor_index)
	var spawns_v: Variant = out.get("monster_spawns", [])
	if spawns_v is Array:
		var spawns: Array = spawns_v as Array
		var mob_i: int = 0
		for idx: int in range(spawns.size()):
			if not (spawns[idx] is Dictionary):
				continue
			var m: Dictionary = (spawns[idx] as Dictionary).duplicate(true)
			if bool(m.get("is_boss", false)):
				m["entry_id"] = str(bspec["entry_id"])
				m["name_zh"] = str(bspec["name_zh"])
				m["family_id"] = str(bspec["family_id"])
				m["archetype"] = str(bspec["archetype"])
				m["attack_style"] = str(bspec["attack_style"])
				m["role"] = str(bspec["role"])
			else:
				var tmpl: Dictionary = pool[(mob_i + floor_index) % pool.size()] as Dictionary
				mob_i += 1
				m["entry_id"] = str(tmpl["entry_id"])
				m["name_zh"] = str(tmpl["name_zh"])
				m["family_id"] = str(tmpl["family_id"])
				m["archetype"] = str(tmpl["archetype"])
				m["attack_style"] = str(tmpl["attack_style"])
			spawns[idx] = m
		out["monster_spawns"] = spawns
	var haz_v: Variant = out.get("hazard_tiles", [])
	if haz_v is Array:
		var haz_arr: Array = haz_v as Array
		for h_i: int in range(haz_arr.size()):
			if haz_arr[h_i] is Dictionary:
				var hd: Dictionary = (haz_arr[h_i] as Dictionary).duplicate(true)
				hd["element"] = str(stratum["primary_hazard"]) if (h_i % 2 == 0) else str(stratum["secondary_hazard"])
				haz_arr[h_i] = hd
		out["hazard_tiles"] = haz_arr
	return out


func _build_dungeon_architecture(floor_index: int, rooms: Array, corridors: Array) -> void:
	var static_body: StaticBody3D = StaticBody3D.new()
	static_body.name = "DungeonJoltBody"
	_floor_geo_root.add_child(static_body)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# 10-stratum geological & architectural palette
	var stratum: Dictionary = get_stratum_profile(floor_index)
	var sub_shift: float = float((floor_index - 1) % 10) * 0.008
	var floor_col: Color = (stratum["floor_col"] as Color).lightened(sub_shift)
	var wall_col: Color = (stratum["wall_col"] as Color).lightened(sub_shift * 0.7)
	var rib_col: Color = (stratum["rib_col"] as Color)
	var ceil_col: Color = (stratum["ceil_col"] as Color)
	var floor_thick: float = 1.2
	var wall_thick: float = 0.85

	# Precompute corridor doorway openings per room so walls never block passages
	var room_openings: Dictionary = {}
	for c_raw: Variant in corridors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var s: Vector3 = _vec3_from_variant(c.get("start", [0.0, 0.0, 0.0]))
		var e: Vector3 = _vec3_from_variant(c.get("end", [0.0, 0.0, 0.0]))
		var r_from: int = int(c.get("from_room", -1))
		var r_to: int = int(c.get("to_room", -1))
		var w: float = float(c.get("width_m", 4.8))
		if not room_openings.has(r_from):
			room_openings[r_from] = []
		if not room_openings.has(r_to):
			room_openings[r_to] = []
		(room_openings[r_from] as Array).append({"point": s, "width": w})
		(room_openings[r_to] as Array).append({"point": e, "width": w})

	# Build rooms: floor slab + ceiling slab + stepped corner pillars + walls with doorway gaps
	for r_raw: Variant in rooms:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var r_idx: int = int(r.get("index", 0))
		var center: Vector3 = _vec3_from_variant(r.get("center", [0.0, 0.0, 0.0]))
		var sz: Vector3 = _vec3_from_variant(r.get("size", [14.0, 6.2, 14.0]))
		var elev: float = float(r.get("elevation_y", 0.0))
		var floor_y: float = elev
		var hw: float = sz.x * 0.5
		var hd: float = sz.z * 0.5

		# Walkable Jolt floor slab (top surface strictly at y = floor_y)
		var f_center: Vector3 = Vector3(center.x, floor_y - floor_thick * 0.5, center.z)
		var f_size: Vector3 = Vector3(sz.x + wall_thick * 2.0, floor_thick, sz.z + wall_thick * 2.0)
		_add_box_collider(static_body, "RoomFloorCol_%d" % r_idx, f_center, f_size)
		_append_box_to_surface(st, f_center, f_size, floor_col)

		# Subtle stepped voxel stone border trim
		_append_box_to_surface(st, Vector3(center.x, floor_y + 0.08, center.z - hd + 0.45), Vector3(sz.x - 1.0, 0.16, 0.7), rib_col)
		_append_box_to_surface(st, Vector3(center.x, floor_y + 0.08, center.z + hd - 0.45), Vector3(sz.x - 1.0, 0.16, 0.7), rib_col)

		# Ceiling slab (seals underground chamber from overworld sky)
		var c_center: Vector3 = Vector3(center.x, floor_y + sz.y + 0.45, center.z)
		var c_size: Vector3 = Vector3(sz.x + wall_thick * 2.0, 0.9, sz.z + wall_thick * 2.0)
		_add_box_collider(static_body, "RoomCeilCol_%d" % r_idx, c_center, c_size)
		_append_box_to_surface(st, c_center, c_size, ceil_col)

		# Stepped corner buttress pillars + wall torches
		for sx: float in [-1.0, 1.0]:
			for sz_sign: float in [-1.0, 1.0]:
				var px: float = center.x + sx * (hw - 0.65)
				var pz: float = center.z + sz_sign * (hd - 0.65)
				_append_box_to_surface(st, Vector3(px, floor_y + sz.y * 0.5, pz), Vector3(1.15, sz.y, 1.15), rib_col)
				_append_box_to_surface(st, Vector3(px, floor_y + 0.35, pz), Vector3(1.45, 0.70, 1.45), wall_col)
				_append_box_to_surface(st, Vector3(px, floor_y + sz.y - 0.38, pz), Vector3(1.45, 0.76, 1.45), wall_col)

		# Place 2 stratum-lit wall sconces per chamber
		var torch_positions: Array[Vector3] = [
			Vector3(center.x - hw + 1.1, floor_y + 2.8, center.z),
			Vector3(center.x + hw - 1.1, floor_y + 2.8, center.z),
		]
		for t_idx: int in range(torch_positions.size()):
			_spawn_wall_torch(st, torch_positions[t_idx], "Torch_R%d_%d" % [r_idx, t_idx], str(r.get("kind", "")) == "boss_sanctum", stratum)

		# Perimeter walls (North -Z, South +Z, West -X, East +X) skipping doorway gaps
		var openings: Array = room_openings.get(r_idx, []) as Array
		_build_room_wall_z(st, static_body, "R%d_N" % r_idx, center.x, sz.x, center.z - hd, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_z(st, static_body, "R%d_S" % r_idx, center.x, sz.x, center.z + hd, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_x(st, static_body, "R%d_W" % r_idx, center.z, sz.z, center.x - hw, floor_y, sz.y, wall_thick, wall_col, openings)
		_build_room_wall_x(st, static_body, "R%d_E" % r_idx, center.z, sz.z, center.x + hw, floor_y, sz.y, wall_thick, wall_col, openings)

	# Build vaulted stone corridors connecting rooms
	for c_idx: int in range(corridors.size()):
		var c_raw: Variant = corridors[c_idx]
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var s: Vector3 = _vec3_from_variant(c.get("start", [0.0, 0.0, 0.0]))
		var e: Vector3 = _vec3_from_variant(c.get("end", [0.0, 0.0, -10.0]))
		var cw: float = maxf(float(c.get("width_m", 4.8)), 3.2)
		var ch: float = maxf(float(c.get("height_m", 4.6)), 3.5)
		var elev: float = float(c.get("elevation_y", 0.0))
		var mid: Vector3 = (s + e) * 0.5
		var span: Vector3 = e - s
		var along_z: bool = absf(span.z) >= absf(span.x)
		var seg_len: float = maxf(span.length(), 1.0) + 1.6

		var cf_size: Vector3 = Vector3(cw + wall_thick * 2.0, floor_thick, seg_len) if along_z else Vector3(seg_len, floor_thick, cw + wall_thick * 2.0)
		var cf_center: Vector3 = Vector3(mid.x, elev - floor_thick * 0.5, mid.z)
		_add_box_collider(static_body, "CorridorFloorCol_%d" % c_idx, cf_center, cf_size)
		_append_box_to_surface(st, cf_center, cf_size, floor_col.lightened(0.04))

		# Corridor vaulted ceiling
		var cc_size: Vector3 = Vector3(cw + wall_thick * 2.0, 0.8, seg_len) if along_z else Vector3(seg_len, 0.8, cw + wall_thick * 2.0)
		var cc_center: Vector3 = Vector3(mid.x, elev + ch + 0.4, mid.z)
		_add_box_collider(static_body, "CorridorCeilCol_%d" % c_idx, cc_center, cc_size)
		_append_box_to_surface(st, cc_center, cc_size, ceil_col)

		# Corridor side walls + central vaulted arch rib
		if along_z:
			for sx: float in [-1.0, 1.0]:
				var wc: Vector3 = Vector3(mid.x + sx * (cw * 0.5 + wall_thick * 0.5), elev + ch * 0.5, mid.z)
				var ws: Vector3 = Vector3(wall_thick, ch, seg_len)
				_add_box_collider(static_body, "CorridorWallCol_%d_%s" % [c_idx, "W" if sx < 0.0 else "E"], wc, ws)
				_append_box_to_surface(st, wc, ws, wall_col)
			_append_box_to_surface(st, Vector3(mid.x, elev + ch - 0.35, mid.z), Vector3(cw + 0.4, 0.65, 0.85), rib_col)
		else:
			for sz_s: float in [-1.0, 1.0]:
				var wc: Vector3 = Vector3(mid.x, elev + ch * 0.5, mid.z + sz_s * (cw * 0.5 + wall_thick * 0.5))
				var ws: Vector3 = Vector3(seg_len, ch, wall_thick)
				_add_box_collider(static_body, "CorridorWallCol_%d_%s" % [c_idx, "N" if sz_s < 0.0 else "S"], wc, ws)
				_append_box_to_surface(st, wc, ws, wall_col)
			_append_box_to_surface(st, Vector3(mid.x, elev + ch - 0.35, mid.z), Vector3(0.85, 0.65, cw + 0.4), rib_col)

	st.generate_normals()
	var dungeon_mesh: ArrayMesh = st.commit()
	var dungeon_mi: MeshInstance3D = MeshInstance3D.new()
	dungeon_mi.name = "VaultedDungeonMesh"
	dungeon_mi.mesh = dungeon_mesh
	var dungeon_mat: StandardMaterial3D = StandardMaterial3D.new()
	dungeon_mat.vertex_color_use_as_albedo = true
	dungeon_mat.roughness = 0.89
	dungeon_mi.material_override = dungeon_mat
	_floor_geo_root.add_child(dungeon_mi)


func _build_room_wall_z(
	st: SurfaceTool,
	body: StaticBody3D,
	tag: String,
	center_x: float,
	span_x: float,
	wall_z: float,
	floor_y: float,
	height: float,
	thick: float,
	col: Color,
	openings: Array
) -> void:
	var gap_found: Dictionary = {}
	for op_raw: Variant in openings:
		var op: Dictionary = op_raw as Dictionary
		var pt: Vector3 = op["point"] as Vector3
		if absf(pt.z - wall_z) <= 1.25 and absf(pt.x - center_x) <= span_x * 0.5:
			gap_found = op
			break

	if gap_found.is_empty():
		var wc: Vector3 = Vector3(center_x, floor_y + height * 0.5, wall_z)
		var ws: Vector3 = Vector3(span_x + thick, height, thick)
		_add_box_collider(body, "WallCol_%s" % tag, wc, ws)
		_append_box_to_surface(st, wc, ws, col)
		return

	var gap_pt: Vector3 = gap_found["point"] as Vector3
	var gap_w: float = float(gap_found["width"])
	var left_edge: float = center_x - span_x * 0.5
	var right_edge: float = center_x + span_x * 0.5
	var gap_min: float = gap_pt.x - gap_w * 0.5
	var gap_max: float = gap_pt.x + gap_w * 0.5

	if gap_min - left_edge > 0.4:
		var lw: float = gap_min - left_edge
		var lc: Vector3 = Vector3(left_edge + lw * 0.5, floor_y + height * 0.5, wall_z)
		_add_box_collider(body, "WallCol_%s_L" % tag, lc, Vector3(lw, height, thick))
		_append_box_to_surface(st, lc, Vector3(lw, height, thick), col)
	if right_edge - gap_max > 0.4:
		var rw: float = right_edge - gap_max
		var rc: Vector3 = Vector3(gap_max + rw * 0.5, floor_y + height * 0.5, wall_z)
		_add_box_collider(body, "WallCol_%s_R" % tag, rc, Vector3(rw, height, thick))
		_append_box_to_surface(st, rc, Vector3(rw, height, thick), col)

	# Upper arch lintel above doorway opening
	var lintel_h: float = maxf(height - 4.4, 0.7)
	var lintel_c: Vector3 = Vector3(gap_pt.x, floor_y + height - lintel_h * 0.5, wall_z)
	_append_box_to_surface(st, lintel_c, Vector3(gap_w + 0.6, lintel_h, thick), col.lightened(0.08))


func _build_room_wall_x(
	st: SurfaceTool,
	body: StaticBody3D,
	tag: String,
	center_z: float,
	span_z: float,
	wall_x: float,
	floor_y: float,
	height: float,
	thick: float,
	col: Color,
	openings: Array
) -> void:
	var gap_found: Dictionary = {}
	for op_raw: Variant in openings:
		var op: Dictionary = op_raw as Dictionary
		var pt: Vector3 = op["point"] as Vector3
		if absf(pt.x - wall_x) <= 1.25 and absf(pt.z - center_z) <= span_z * 0.5:
			gap_found = op
			break

	if gap_found.is_empty():
		var wc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, center_z)
		var ws: Vector3 = Vector3(thick, height, span_z + thick)
		_add_box_collider(body, "WallCol_%s" % tag, wc, ws)
		_append_box_to_surface(st, wc, ws, col)
		return

	var gap_pt: Vector3 = gap_found["point"] as Vector3
	var gap_w: float = float(gap_found["width"])
	var near_edge: float = center_z - span_z * 0.5
	var far_edge: float = center_z + span_z * 0.5
	var gap_min: float = gap_pt.z - gap_w * 0.5
	var gap_max: float = gap_pt.z + gap_w * 0.5

	if gap_min - near_edge > 0.4:
		var nw: float = gap_min - near_edge
		var nc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, near_edge + nw * 0.5)
		_add_box_collider(body, "WallCol_%s_N" % tag, nc, Vector3(thick, height, nw))
		_append_box_to_surface(st, nc, Vector3(thick, height, nw), col)
	if far_edge - gap_max > 0.4:
		var fw: float = far_edge - gap_max
		var fc: Vector3 = Vector3(wall_x, floor_y + height * 0.5, gap_max + fw * 0.5)
		_add_box_collider(body, "WallCol_%s_S" % tag, fc, Vector3(thick, height, fw))
		_append_box_to_surface(st, fc, Vector3(thick, height, fw), col)

	var lintel_h: float = maxf(height - 4.4, 0.7)
	var lintel_c: Vector3 = Vector3(wall_x, floor_y + height - lintel_h * 0.5, gap_pt.z)
	_append_box_to_surface(st, lintel_c, Vector3(thick, lintel_h, gap_w + 0.6), col.lightened(0.08))


func _spawn_wall_torch(st: SurfaceTool, local_pos: Vector3, light_name: String, is_boss_room: bool, stratum: Dictionary = {}) -> void:
	var light_col: Color = Color(1.0, 0.56, 0.28, 1.0) if is_boss_room else Color(1.0, 0.76, 0.44, 1.0)
	var base_energy: float = 2.0
	if not stratum.is_empty():
		light_col = (stratum["boss_torch_col"] as Color) if is_boss_room else (stratum["torch_col"] as Color)
		base_energy = float(stratum.get("torch_energy", 2.0))
	_append_box_to_surface(st, local_pos + Vector3(0.0, -0.25, 0.0), Vector3(0.24, 0.52, 0.24), Color(0.24, 0.22, 0.20, 1.0))
	_append_box_to_surface(st, local_pos + Vector3(0.0, 0.14, 0.0), Vector3(0.32, 0.28, 0.32), light_col)

	var light: OmniLight3D = OmniLight3D.new()
	light.name = light_name
	light.position = local_pos + Vector3(0.0, 0.25, 0.0)
	light.light_color = light_col
	light.light_energy = base_energy + 0.5 if is_boss_room else base_energy
	light.omni_range = 16.0 if is_boss_room else 12.5
	_floor_lights_root.add_child(light)
	_torch_lights.append(light)


func _build_hazard_tiles(hazards: Array) -> void:
	for h_raw: Variant in hazards:
		if not (h_raw is Dictionary):
			continue
		var h: Dictionary = h_raw as Dictionary
		var hid: String = str(h.get("id", "hazard"))
		var elem: String = str(h.get("element", "ember_grate"))
		var pos: Vector3 = _vec3_from_variant(h.get("pos", [0.0, 0.0, -24.0]))
		var sz: Vector3 = _vec3_from_variant(h.get("size", [2.6, 0.18, 2.6]))

		var mi: MeshInstance3D = MeshInstance3D.new()
		mi.name = hid
		var bm: BoxMesh = BoxMesh.new()
		bm.size = sz
		mi.mesh = bm
		mi.position = pos + Vector3(0.0, sz.y * 0.5, 0.0)

		var mat: StandardMaterial3D = StandardMaterial3D.new()
		mat.emission_enabled = true
		match elem:
			"poison_vent":
				mat.albedo_color = Color(0.18, 0.54, 0.28, 1.0)
				mat.emission = Color(0.24, 0.85, 0.36, 1.0)
			"spore_vent":
				mat.albedo_color = Color(0.16, 0.56, 0.52, 1.0)
				mat.emission = Color(0.28, 0.94, 0.82, 1.0)
			"frost_rune":
				mat.albedo_color = Color(0.28, 0.62, 0.88, 1.0)
				mat.emission = Color(0.38, 0.78, 1.0, 1.0)
			"steam_vent":
				mat.albedo_color = Color(0.58, 0.56, 0.52, 1.0)
				mat.emission = Color(0.86, 0.78, 0.64, 1.0)
			"arcane_rune":
				mat.albedo_color = Color(0.38, 0.34, 0.76, 1.0)
				mat.emission = Color(0.58, 0.54, 1.0, 1.0)
			"shadow_grate":
				mat.albedo_color = Color(0.26, 0.14, 0.34, 1.0)
				mat.emission = Color(0.68, 0.22, 0.56, 1.0)
			"magma_fissure":
				mat.albedo_color = Color(0.76, 0.20, 0.08, 1.0)
				mat.emission = Color(1.0, 0.32, 0.08, 1.0)
			_:
				mat.albedo_color = Color(0.68, 0.22, 0.12, 1.0)
				mat.emission = Color(1.0, 0.38, 0.12, 1.0)
		mat.emission_energy_multiplier = 1.8
		mat.roughness = 0.45
		mi.material_override = mat
		_floor_glow_mats.append(mat)
		_floor_geo_root.add_child(mi)

		_active_hazards.append({
			"id": hid,
			"element": elem,
			"local_pos": pos,
			"world_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"radius_m": float(h.get("radius_m", 1.6)),
			"damage_per_sec": float(h.get("damage_per_sec", 6.0)),
			"node": mi,
		})


func _build_return_portal(spec: Dictionary, local_pos: Vector3) -> void:
	var pid: String = str(spec.get("id", "dw_return_portal"))
	var root_n: Node3D = Node3D.new()
	root_n.name = pid
	root_n.position = local_pos
	root_n.set_meta("interactable_id", pid)
	root_n.set_meta("interactable_kind", "door")
	root_n.set_meta("interactable_label", str(spec.get("label_zh", "深井返回传送门")))
	root_n.set_meta("interactable_hint", str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)")))
	root_n.set_meta("portal_action", "return_to_overworld")
	_floor_portals_root.add_child(root_n)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var frame_col: Color = Color(0.30, 0.34, 0.38, 1.0)
	_append_box_to_surface(st, Vector3(0.0, 0.15, 0.0), Vector3(3.8, 0.30, 1.8), frame_col)
	_append_box_to_surface(st, Vector3(-1.45, 1.9, 0.0), Vector3(0.65, 3.2, 0.65), frame_col)
	_append_box_to_surface(st, Vector3(1.45, 1.9, 0.0), Vector3(0.65, 3.2, 0.65), frame_col)
	_append_box_to_surface(st, Vector3(0.0, 3.65, 0.0), Vector3(3.8, 0.55, 0.8), frame_col.lightened(0.1))
	st.generate_normals()
	var frame_mi: MeshInstance3D = MeshInstance3D.new()
	frame_mi.mesh = st.commit()
	var fmat: StandardMaterial3D = StandardMaterial3D.new()
	fmat.vertex_color_use_as_albedo = true
	fmat.roughness = 0.85
	frame_mi.material_override = fmat
	root_n.add_child(frame_mi)

	var plane_mi: MeshInstance3D = MeshInstance3D.new()
	var pbox: BoxMesh = BoxMesh.new()
	pbox.size = Vector3(2.2, 3.0, 0.14)
	plane_mi.mesh = pbox
	plane_mi.position = Vector3(0.0, 1.85, 0.0)
	var gmat: StandardMaterial3D = StandardMaterial3D.new()
	gmat.albedo_color = Color(0.18, 0.90, 0.72, 0.82)
	gmat.emission_enabled = true
	gmat.emission = Color(0.24, 0.98, 0.78, 1.0)
	gmat.emission_energy_multiplier = 2.4
	gmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	plane_mi.material_override = gmat
	_floor_glow_mats.append(gmat)
	root_n.add_child(plane_mi)

	var light: OmniLight3D = OmniLight3D.new()
	light.position = Vector3(0.0, 2.2, -0.5)
	light.light_color = Color(0.32, 0.96, 0.80, 1.0)
	light.light_energy = 2.4
	light.omni_range = 10.0
	root_n.add_child(light)

	var lbl: Label3D = Label3D.new()
	lbl.text = str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)"))
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 28
	lbl.pixel_size = 0.009
	lbl.position = Vector3(0.0, 4.35, 0.0)
	lbl.modulate = Color(0.72, 1.0, 0.90, 1.0)
	root_n.add_child(lbl)

	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", pid)
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", str(spec.get("label_zh", "深井返回传送门")))
	body.set_meta("interactable_hint", str(spec.get("hint_zh", "[E] 返回地表 (边境遗迹)")))
	body.set_meta("portal_action", "return_to_overworld")
	_add_box_collider(body, "ReturnPortalCollider", Vector3(0.0, 1.9, 0.0), Vector3(3.6, 3.8, 0.9))
	root_n.add_child(body)


func _build_descending_stairs(spec: Dictionary, local_pos: Vector3, floor_index: int) -> void:
	var sid: String = str(spec.get("id", "dw_next_stairs"))
	var target_floor: int = int(spec.get("target_floor", mini(floor_index + 1, 100)))
	var root_n: Node3D = Node3D.new()
	root_n.name = sid
	root_n.position = local_pos
	root_n.set_meta("interactable_id", sid)
	root_n.set_meta("interactable_kind", "door")
	root_n.set_meta("interactable_label", "下行石阶 (第 %d 层)" % target_floor)
	root_n.set_meta("interactable_hint", "[E] 前往第 %d 层" % target_floor)
	root_n.set_meta("portal_action", "descend_next_floor")
	root_n.set_meta("target_floor", target_floor)
	_floor_portals_root.add_child(root_n)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var step_col: Color = Color(0.34, 0.31, 0.30, 1.0)
	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", sid)
	body.set_meta("interactable_kind", "door")
	body.set_meta("interactable_label", "下行石阶 (第 %d 层)" % target_floor)
	body.set_meta("interactable_hint", "[E] 前往第 %d 层" % target_floor)
	body.set_meta("portal_action", "descend_next_floor")
	body.set_meta("target_floor", target_floor)

	# 5 physical stepped voxel stairs + side stone balustrades
	for step_i: int in range(5):
		var y_step: float = -float(step_i) * 0.22 + 0.12
		var z_step: float = float(step_i) * -0.58 + 1.15
		_append_box_to_surface(st, Vector3(0.0, y_step, z_step), Vector3(3.4, 0.24, 0.62), step_col.darkened(float(step_i) * 0.05))
		_add_box_collider(body, "StairStepCol_%d" % step_i, Vector3(0.0, y_step, z_step), Vector3(3.4, 0.24, 0.62))

	_append_box_to_surface(st, Vector3(-1.85, 1.6, -0.8), Vector3(0.55, 3.2, 0.7), step_col)
	_append_box_to_surface(st, Vector3(1.85, 1.6, -0.8), Vector3(0.55, 3.2, 0.7), step_col)
	_append_box_to_surface(st, Vector3(0.0, 3.35, -0.8), Vector3(4.2, 0.52, 0.8), Color(0.68, 0.44, 0.22, 1.0))

	st.generate_normals()
	var stair_mi: MeshInstance3D = MeshInstance3D.new()
	stair_mi.mesh = st.commit()
	var smat: StandardMaterial3D = StandardMaterial3D.new()
	smat.vertex_color_use_as_albedo = true
	smat.roughness = 0.86
	stair_mi.material_override = smat
	root_n.add_child(stair_mi)
	root_n.add_child(body)

	var glow_mi: MeshInstance3D = MeshInstance3D.new()
	var gbox: BoxMesh = BoxMesh.new()
	gbox.size = Vector3(2.8, 2.7, 0.14)
	glow_mi.mesh = gbox
	glow_mi.position = Vector3(0.0, 1.55, -0.8)
	var gmat: StandardMaterial3D = StandardMaterial3D.new()
	gmat.albedo_color = Color(0.95, 0.56, 0.20, 0.78)
	gmat.emission_enabled = true
	gmat.emission = Color(1.0, 0.62, 0.22, 1.0)
	gmat.emission_energy_multiplier = 2.2
	gmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	glow_mi.material_override = gmat
	_floor_glow_mats.append(gmat)
	root_n.add_child(glow_mi)

	var lbl: Label3D = Label3D.new()
	lbl.text = "[E] 前往第 %d 层" % target_floor
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.font_size = 28
	lbl.pixel_size = 0.009
	lbl.position = Vector3(0.0, 4.05, -0.8)
	lbl.modulate = Color(1.0, 0.86, 0.56, 1.0)
	root_n.add_child(lbl)


func _spawn_dungeon_chests(chests: Array, hydrator: Object) -> void:
	for ch_raw: Variant in chests:
		if not (ch_raw is Dictionary):
			continue
		var ch: Dictionary = ch_raw as Dictionary
		var cid: String = str(ch.get("chest_id", "chest_0"))
		var label_zh: String = str(ch.get("label_zh", "深井宝箱"))
		var pos: Vector3 = _vec3_from_variant(ch.get("pos", [-22.5, 0.0, -24.0]))
		var opened: bool = bool(ch.get("opened", false))
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos)

		var chest_node: Node3D = null
		if hydrator != null and hydrator.has_method("hydrate_asset"):
			var hres: Dictionary = hydrator.call(
				"hydrate_asset",
				"c1_furn_mithril_clasped_camphor_chest",
				_floor_chests_root,
				xform,
				{
					"node_name": cid,
					"fallback_size": Vector3(1.25, 0.88, 0.82),
					"collision": true,
					"interactable_id": cid,
					"interactable_kind": "chest",
					"interactable_label": label_zh,
					"interactable_hint": "[E] 开启深井宝箱",
				}
			) as Dictionary
			chest_node = hres.get("node", null) as Node3D

		if chest_node == null:
			chest_node = _build_fallback_voxel_chest(cid, label_zh, pos)
			_floor_chests_root.add_child(chest_node)

		chest_node.set_meta("interactable_id", cid)
		chest_node.set_meta("interactable_kind", "chest")
		chest_node.set_meta("interactable_label", label_zh)
		chest_node.set_meta("interactable_hint", "[E] 开启深井宝箱")

		var lbl: Label3D = Label3D.new()
		lbl.name = "ChestLabel"
		lbl.text = "%s [已开启]" % label_zh if opened else "[E] %s" % label_zh
		lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		lbl.font_size = 24
		lbl.pixel_size = 0.008
		lbl.position = Vector3(0.0, 1.35, 0.0)
		lbl.modulate = Color(0.62, 0.64, 0.66, 1.0) if opened else Color(1.0, 0.88, 0.42, 1.0)
		chest_node.add_child(lbl)

		_active_chests.append({
			"chest_id": cid,
			"label_zh": label_zh,
			"tier": int(ch.get("tier", 1)),
			"reward_id": str(ch.get("reward_id", "")),
			"opened": opened,
			"local_pos": pos,
			"world_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"node": chest_node,
			"label_node": lbl,
		})


func _build_fallback_voxel_chest(cid: String, label_zh: String, pos: Vector3) -> Node3D:
	var n: Node3D = Node3D.new()
	n.name = cid
	n.position = pos
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_box_to_surface(st, Vector3(0.0, 0.34, 0.0), Vector3(1.2, 0.68, 0.78), Color(0.42, 0.28, 0.16, 1.0))
	_append_box_to_surface(st, Vector3(0.0, 0.74, 0.0), Vector3(1.24, 0.22, 0.82), Color(0.56, 0.44, 0.22, 1.0))
	_append_box_to_surface(st, Vector3(0.0, 0.62, 0.41), Vector3(0.22, 0.24, 0.08), Color(0.88, 0.76, 0.32, 1.0))
	st.generate_normals()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.mesh = st.commit()
	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.75
	mi.material_override = mat
	n.add_child(mi)

	var body: StaticBody3D = StaticBody3D.new()
	body.set_meta("interactable_id", cid)
	body.set_meta("interactable_kind", "chest")
	body.set_meta("interactable_label", label_zh)
	body.set_meta("interactable_hint", "[E] 开启深井宝箱")
	_add_box_collider(body, "ChestCollider", Vector3(0.0, 0.44, 0.0), Vector3(1.24, 0.88, 0.82))
	n.add_child(body)
	return n


func _spawn_dungeon_monsters(monster_spawns: Array, hydrator: Object) -> void:
	var effective_hydrator: Object = hydrator
	if effective_hydrator == null:
		effective_hydrator = SeedAssetHydrator.new()

	for m_raw: Variant in monster_spawns:
		if not (m_raw is Dictionary):
			continue
		var spec: Dictionary = m_raw as Dictionary
		var mid: String = str(spec.get("id", "dw_mob"))
		var entry_id: String = str(spec.get("entry_id", "cfam_goblin_camp_scavenger"))
		var name_zh: String = str(spec.get("name_zh", mid))
		var rank_str: String = str(spec.get("rank", "common"))
		var role_str: String = str(spec.get("role", "warrior"))
		var is_boss: bool = bool(spec.get("is_boss", false))
		var pos: Vector3 = _vec3_from_variant(spec.get("pos", [0.0, 0.0, -24.0]))
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos)

		var scale_f: float = 1.35 if is_boss else 1.0
		var fb_size: Vector3 = Vector3(1.75, 2.75, 1.65) if is_boss else Vector3(0.75, 1.15, 0.75)

		var hres: Dictionary = {}
		if effective_hydrator != null and effective_hydrator.has_method("hydrate_asset"):
			hres = effective_hydrator.call(
				"hydrate_asset",
				entry_id,
				_floor_monsters_root,
				xform,
				{
					"node_name": mid,
					"as_creature": true,
					"family_id": str(spec.get("family_id", "goblin")),
					"archetype": str(spec.get("archetype", "biped")),
					"attack_style": str(spec.get("attack_style", "nimble_stab")),
					"fallback_size": fb_size,
					"visual_scale": Vector3(scale_f, scale_f, scale_f),
					"collision": false,
					"initial_primitive": "prowl" if is_boss else "idle",
				}
			) as Dictionary

		var mnode: Node3D = hres.get("node", null) as Node3D
		if mnode == null:
			continue

		var max_hp: float = float(spec.get("max_hp", 80.0))
		var bounds: AABB = hres.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), fb_size)) as AABB
		var hp_label: Label3D = Label3D.new()
		hp_label.name = "MonsterHpLabel"
		var badge: String = "[BOSS %s/%s]" % [rank_str.to_upper(), role_str.to_upper()] if is_boss else "[%s/%s]" % [rank_str, role_str]
		hp_label.text = "%s %s %.0f/%.0f" % [name_zh, badge, max_hp, max_hp]
		hp_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		hp_label.font_size = 30 if is_boss else 22
		hp_label.pixel_size = 0.009 if is_boss else 0.008
		hp_label.position = Vector3(0.0, maxf(bounds.position.y + bounds.size.y, 1.2) * scale_f + 0.45, 0.0)
		hp_label.modulate = Color(1.0, 0.78, 0.30, 1.0) if is_boss else Color(1.0, 0.86, 0.78, 1.0)
		mnode.add_child(hp_label)

		if is_boss:
			var boss_light: OmniLight3D = OmniLight3D.new()
			boss_light.name = "BossSanctumAura"
			boss_light.position = Vector3(0.0, 1.8, 0.0)
			boss_light.light_color = Color(1.0, 0.42, 0.18, 1.0)
			boss_light.light_energy = 2.8
			boss_light.omni_range = 12.0
			mnode.add_child(boss_light)

		_active_monsters.append({
			"id": mid,
			"entry_id": entry_id,
			"name_zh": name_zh,
			"family_id": str(spec.get("family_id", "goblin")),
			"rank": rank_str,
			"role": role_str,
			"is_boss": is_boss,
			"apex_encounter_id": str(spec.get("apex_encounter_id", "")),
			"hydrated_from": str(hres.get("hydrated_from", "fallback")),
			"node": mnode,
			"animator": hres.get("animator", null),
			"eye_materials": hres.get("eye_materials", []),
			"hp_label": hp_label,
			"local_home_pos": pos,
			"home_pos": Vector3(pos.x, DUNGEON_BASE_Y + pos.y, pos.z),
			"hp": max_hp,
			"max_hp": max_hp,
			"alive": true,
			"aggro_radius": 16.0 if is_boss else 11.0,
			"seed": abs(mid.hash()) % 97,
		})


func _sync_monster_eyes(monster: Dictionary, eye_state: Dictionary, ambient_light: float, hostile_glow: bool) -> void:
	var mats_raw: Variant = monster.get("eye_materials", [])
	if not (mats_raw is Array):
		return
	var blink: float = float(eye_state.get("blink_closed", 0.0))
	var dilation: float = float(eye_state.get("pupil_dilation", 0.6))
	var darkness: float = 1.0 - clampf(ambient_light, 0.0, 1.0)
	var glow: float = maxf(float(eye_state.get("night_glow", 0.0)), 0.62 * darkness * (1.0 - blink))
	var tint: Color = Color(1.0, 0.34, 0.16, 1.0) if (hostile_glow or bool(monster.get("is_boss", false))) else Color(0.95, 0.78, 0.26, 1.0)
	var shutter_step: int = int(round(clampf(blink, 0.0, 1.0) * 4.0))
	var has_eyelid_col: bool = eye_state.has("eyelid_color") and eye_state["eyelid_color"] is Color
	var eyelid_col: Color = eye_state.get("eyelid_color", Color(0.32, 0.26, 0.22, 1.0)) as Color

	for m_raw: Variant in (mats_raw as Array):
		if m_raw is ShaderMaterial and is_instance_valid(m_raw):
			var sm: ShaderMaterial = m_raw as ShaderMaterial
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_shutter_step", shutter_step)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)
			if has_eyelid_col:
				sm.set_shader_parameter("eye_eyelid_color", eyelid_col)


func _settle_active_floor_clear() -> Dictionary:
	if _director_node != null and is_instance_valid(_director_node) and _director_node.has_method("settle_floor_encounter"):
		var raw: String = str(_director_node.call("settle_floor_encounter", _current_floor, true))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary
	if not _fb_cleared_floors.has(_current_floor):
		_fb_cleared_floors.append(_current_floor)
	return {"ok": true, "floor_index": _current_floor, "cleared": true}


func _add_box_collider(body: StaticBody3D, col_name: String, center: Vector3, size: Vector3) -> void:
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = col_name
	var box: BoxShape3D = BoxShape3D.new()
	box.size = Vector3(maxf(size.x, 0.1), maxf(size.y, 0.1), maxf(size.z, 0.1))
	col.shape = box
	col.position = center
	body.add_child(col)


func _append_box_to_surface(st: SurfaceTool, center: Vector3, size: Vector3, top_col: Color) -> void:
	var h: Vector3 = size * 0.5
	var p000: Vector3 = center + Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = center + Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = center + Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = center + Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = center + Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = center + Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = center + Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = center + Vector3(h.x, h.y, h.z)

	var side_col: Color = top_col.darkened(0.18)
	var dark_col: Color = top_col.darkened(0.28)

	_emit_quad(st, p011, p111, p110, p010, top_col)
	_emit_quad(st, p000, p100, p101, p001, dark_col)
	_emit_quad(st, p001, p101, p111, p011, side_col)
	_emit_quad(st, p100, p000, p010, p110, dark_col)
	_emit_quad(st, p101, p100, p110, p111, side_col.darkened(0.05))
	_emit_quad(st, p000, p001, p011, p010, dark_col)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(d)


func _vec3_from_variant(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO
