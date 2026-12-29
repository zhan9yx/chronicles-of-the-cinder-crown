class_name SeedStationCraftEconomy
extends Node3D

## Unified Workstation Crafting, Universal Food Buff Dining, Dynamic Trade-Route
## Market Ledger, and Workshop/Estate Upgrade Runtime (Track B8).
##
## Unifies 4 interactive world workstation loops ready for instant [E] interaction
## in SeedWorldMain:
##   1. Forge Anvil (Blacksmithing): Iron Blade, Quenched Steel Edge,
##      Copper Lantern, Reinforced Bucket.
##   2. Alchemy Bench (Alchemy): Healing Draught, Frost-Resist Elixir, Ember Oil.
##   3. Cooking Hearth (Cooking + Universal Food Buffs): Hearth Bread
##      (Well-Fed +20% Stamina), Venison Stew (Hearty Stew +Max HP),
##      Warm Spiced Broth (Warm Broth +Cold Resist) -> commits record_dining
##      and apply_status directly via runtime_node.submit_command_with_id().
##   4. Market Ledger & Dynamic Trade Routes (Harbor / Market / Guild / Hydro-Mill):
##      live supply-demand quotes with day/weather shifts, zero wash-trade
##      arbitrage bid-ask spread, integer tax/freight conservation, and
##      local Workshop/Estate upgrade tiers.

const SCHEMA_VERSION: int = 1
const BPS_DENOMINATOR: int = 10000
const BASE_TAX_BPS: int = 500
const BUYBACK_SPREAD_BPS: int = 1500
const TROPHY_CATALOG_PATH: String = "res://data/trophy_catalog_v1.json"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const STATION_FORGE: String = "forge_anvil"
const STATION_ALCHEMY: String = "alchemy_bench"
const STATION_COOKING: String = "cooking_hearth"
const STATION_MARKET: String = "market_ledger"

const TRADE_DISTRICTS: Array[String] = [
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"hydro_mill",
]

const DISTRICT_META: Dictionary = {
	"harbor_quay": {"name_en": "Harbor", "name_zh": "港湾码头", "service_id": "svc_customs"},
	"market_plaza": {"name_en": "Market", "name_zh": "下城集市", "service_id": "svc_market_supply"},
	"guild_terrace": {"name_en": "Guild", "name_zh": "工匠行会", "service_id": "svc_guild_assay"},
	"hydro_mill": {"name_en": "Hydro-Mill", "name_zh": "水车磨坊", "service_id": "svc_hydro_mills"},
}

const STATION_SPECS: Dictionary = {
	STATION_FORGE: {
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Forge Anvil",
		"name_zh": "铜砧锻造台",
		"hint": "按 E 开启锻造: 武器与工具强化",
		"district": "hydro_mill",
		"pos": Vector3(-278.0, 34.0, -496.0),
		"rot_y_deg": 140.0,
		"size": Vector3(1.55, 1.15, 0.95),
		"color_primary": Color(0.26, 0.27, 0.30, 1.0),
		"color_accent": Color(0.86, 0.44, 0.16, 1.0),
	},
	STATION_ALCHEMY: {
		"station_type": STATION_ALCHEMY,
		"profession": "alchemy",
		"name_en": "Alchemy Bench",
		"name_zh": "发条炼金实验台",
		"hint": "按 E 开启炼金: 调配秘药与火油",
		"district": "guild_terrace",
		"pos": Vector3(-18.0, 42.0, -654.0),
		"rot_y_deg": -20.0,
		"size": Vector3(1.85, 1.35, 1.05),
		"color_primary": Color(0.42, 0.31, 0.21, 1.0),
		"color_accent": Color(0.28, 0.78, 0.66, 1.0),
	},
	STATION_COOKING: {
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Cooking Hearth",
		"name_zh": "暖炉烹饪灶台",
		"hint": "按 E 烹煮与享用热食 (获得全通用餐饮增益)",
		"district": "market_plaza",
		"pos": Vector3(46.0, 12.0, -404.0),
		"rot_y_deg": 18.0,
		"size": Vector3(1.75, 1.45, 1.25),
		"color_primary": Color(0.46, 0.38, 0.34, 1.0),
		"color_accent": Color(1.0, 0.48, 0.14, 1.0),
	},
	STATION_MARKET: {
		"station_type": STATION_MARKET,
		"profession": "mercantile",
		"name_en": "Market Ledger",
		"name_zh": "行商贸易账台",
		"hint": "按 E 查看四区实时商路行情与工坊产业升级",
		"district": "market_plaza",
		"pos": Vector3(70.0, 12.0, -448.0),
		"rot_y_deg": -12.0,
		"size": Vector3(1.90, 1.20, 1.00),
		"color_primary": Color(0.50, 0.35, 0.20, 1.0),
		"color_accent": Color(0.84, 0.66, 0.22, 1.0),
	},
}

# Canonical non-free recipes (aligned with rust/seed_core/src/production.rs)
const RECIPES: Dictionary = {
	# --- Forge Anvil (Blacksmithing) ---
	"iron_blade": {
		"recipe_id": "iron_blade",
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Iron Blade",
		"name_zh": "精锻铁刃",
		"inputs": {"iron_ore": 2, "timber": 1},
		"output_item": "iron_blade",
		"output_qty": 1,
		"coin_fee": 5,
		"tool_wear": 4,
		"xp_reward": 25,
		"effect": {"weapon_bonus_pct": 12},
	},
	"quenched_steel_edge": {
		"recipe_id": "quenched_steel_edge",
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Quenched Steel Edge",
		"name_zh": "淬火钢刃",
		"inputs": {"iron_ore": 3, "timber": 1, "water_vials": 1},
		"output_item": "quenched_steel_edge",
		"output_qty": 1,
		"coin_fee": 12,
		"tool_wear": 6,
		"xp_reward": 40,
		"effect": {"weapon_bonus_pct": 25},
	},
	"copper_lantern": {
		"recipe_id": "copper_lantern",
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Copper Lantern",
		"name_zh": "红铜提灯",
		"inputs": {"copper_ore": 2, "timber": 1},
		"output_item": "copper_lantern",
		"output_qty": 1,
		"coin_fee": 4,
		"tool_wear": 3,
		"xp_reward": 20,
		"effect": {"light_radius_m": 16.0},
	},
	"reinforced_bucket": {
		"recipe_id": "reinforced_bucket",
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Reinforced Bucket",
		"name_zh": "铁箍加固木桶",
		"inputs": {"timber": 2, "iron_ore": 1},
		"output_item": "reinforced_bucket",
		"output_qty": 1,
		"coin_fee": 6,
		"tool_wear": 4,
		"xp_reward": 30,
		"effect": {"bucket_capacity_bonus_l": 10.0},
	},
	"quiver_arrows": {
		"recipe_id": "quiver_arrows", "station_type": STATION_FORGE, "profession": "blacksmithing",
		"name_en": "Flight Arrows", "name_zh": "铁镞长箭",
		"inputs": {"iron_ore": 1, "timber": 1}, "output_item": "arrow", "output_qty": 18,
		"coin_fee": 2, "tool_wear": 2, "xp_reward": 8, "effect": {},
	},
	"quiver_bolts": {
		"recipe_id": "quiver_bolts", "station_type": STATION_FORGE, "profession": "blacksmithing",
		"name_en": "Crossbow Bolts", "name_zh": "破甲弩矢",
		"inputs": {"iron_ore": 1, "timber": 1}, "output_item": "bolt", "output_qty": 12,
		"coin_fee": 2, "tool_wear": 2, "xp_reward": 8, "effect": {},
	},
	"repair_kit": {
		"recipe_id": "repair_kit",
		"station_type": STATION_FORGE,
		"profession": "blacksmithing",
		"name_en": "Field Repair Kit",
		"name_zh": "随身修缮工具包",
		"inputs": {"iron_ore": 1},
		"output_item": "repair_kit",
		"output_qty": 1,
		"coin_fee": 4,
		"tool_wear": 2,
		"xp_reward": 18,
		"effect": {"repair_delta": 0.65},
	},
	# --- Alchemy Bench (Alchemy + Composable Vessel Matter Fill) ---
	"healing_draught": {
		"recipe_id": "healing_draught",
		"station_type": STATION_ALCHEMY,
		"profession": "alchemy",
		"name_en": "Healing Draught",
		"name_zh": "草药治愈药剂",
		"inputs": {"herbs": 2, "water_vials": 1},
		"output_item": "healing_draught",
		"output_qty": 1,
		"coin_fee": 4,
		"tool_wear": 2,
		"xp_reward": 22,
		"vessel_recipe_id": "healing_draught_vial",
		"matter_id": "healing_elixir",
		"serving_temp_c": 28.0,
		"effect": {"hp_restore": 45.0},
	},
	"healing_draught_vial": {
		"recipe_id": "healing_draught_vial",
		"station_type": STATION_ALCHEMY,
		"profession": "alchemy",
		"name_en": "Healing Draught Vial",
		"name_zh": "治愈灵药玻璃瓶",
		"inputs": {"herbs": 1, "water_vials": 1},
		"output_item": "healing_draught_vial",
		"output_qty": 1,
		"coin_fee": 4,
		"tool_wear": 2,
		"xp_reward": 24,
		"vessel_recipe_id": "healing_draught_vial",
		"matter_id": "healing_elixir",
		"serving_temp_c": 28.0,
		"consume_via_vessel": true,
		"effect": {"hp_restore": 45.0},
	},
	"frost_resist_elixir": {
		"recipe_id": "frost_resist_elixir",
		"station_type": STATION_ALCHEMY,
		"profession": "alchemy",
		"name_en": "Frost-Resist Elixir",
		"name_zh": "抗霜温热秘药",
		"inputs": {"frost_crystals": 1, "herbs": 1, "water_vials": 1},
		"output_item": "frost_resist_elixir",
		"output_qty": 1,
		"coin_fee": 8,
		"tool_wear": 3,
		"xp_reward": 32,
		"effect": {"cold_resist_add": 25.0},
	},
	"ember_oil": {
		"recipe_id": "ember_oil",
		"station_type": STATION_ALCHEMY,
		"profession": "alchemy",
		"name_en": "Ember Oil",
		"name_zh": "余烬火油",
		"inputs": {"ember_shards": 1, "copper_ore": 1, "timber": 1},
		"output_item": "ember_oil",
		"output_qty": 1,
		"coin_fee": 8,
		"tool_wear": 3,
		"xp_reward": 30,
		"effect": {"fire_bonus_pct": 20},
	},
	# --- Cooking Hearth (Cooking + Universal Food Buffs) ---
	"hearth_bread": {
		"recipe_id": "hearth_bread",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Hearth Bread",
		"name_zh": "炉火麦包",
		"inputs": {"flour": 1, "timber": 1},
		"output_item": "hearth_bread",
		"output_qty": 1,
		"coin_fee": 0,
		"tool_wear": 1,
		"xp_reward": 18,
		"food_buff": {
			"buff_id": "well_fed",
			"label": "Well-Fed +20% Stamina",
			"label_zh": "饱腹充沛 (+20% 体力)",
			"runtime_status_id": "warm_meal",
			"stamina_bonus_pct": 20,
			"stamina_regen_mul": 1.20,
			"cold_resist_add": 5.0,
			"max_hp_bonus": 0.0,
			"duration_ticks": 600,
			"potency": 1.0,
		},
	},
	"venison_stew": {
		"recipe_id": "venison_stew",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Venison Stew",
		"name_zh": "鹿肉浓炖",
		"inputs": {"venison": 1, "flour": 1, "timber": 1},
		"output_item": "venison_stew",
		"output_qty": 1,
		"coin_fee": 2,
		"tool_wear": 2,
		"xp_reward": 30,
		"food_buff": {
			"buff_id": "hearty_stew",
			"label": "Hearty Stew +Max HP",
			"label_zh": "丰盛浓炖 (+最大生命)",
			"runtime_status_id": "warm_meal",
			"stamina_bonus_pct": 10,
			"stamina_regen_mul": 1.15,
			"cold_resist_add": 10.0,
			"max_hp_bonus": 25.0,
			"hp_restore": 35.0,
			"duration_ticks": 720,
			"potency": 1.35,
		},
	},
	"warm_spiced_broth": {
		"recipe_id": "warm_spiced_broth",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Warm Spiced Broth",
		"name_zh": "暖身香料高汤",
		"inputs": {"venison": 1, "herbs": 1, "timber": 1},
		"output_item": "warm_spiced_broth",
		"output_qty": 1,
		"coin_fee": 2,
		"tool_wear": 2,
		"xp_reward": 26,
		"food_buff": {
			"buff_id": "warm_broth",
			"label": "Warm Broth +Cold Resist",
			"label_zh": "暖身热汤 (+抗寒)",
			"runtime_status_id": "warm_meal",
			"stamina_bonus_pct": 10,
			"stamina_regen_mul": 1.15,
			"cold_resist_add": 20.0,
			"max_hp_bonus": 5.0,
			"cancels_cold": true,
			"duration_ticks": 660,
			"potency": 1.20,
		},
		"vessel_recipe_id": "hot_cocoa_foam_marshmallow",
		"matter_id": "hot_cocoa",
		"serving_temp_c": 78.0,
	},
	# --- Composable Vessel Culinary / Infusion Recipes (WP-MATTER + WP-STATUS-CHEMISTRY) ---
	"hot_cocoa_foam_marshmallow": {
		"recipe_id": "hot_cocoa_foam_marshmallow",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Hot Cocoa with Marshmallow Foam",
		"name_zh": "热可可奶泡杯",
		"inputs": {"water_vials": 1, "herbs": 1},
		"output_item": "hot_cocoa_foam_marshmallow",
		"output_qty": 1,
		"coin_fee": 2,
		"tool_wear": 1,
		"xp_reward": 24,
		"vessel_recipe_id": "hot_cocoa_foam_marshmallow",
		"matter_id": "hot_cocoa",
		"serving_temp_c": 76.0,
		"consume_via_vessel": true,
		"effect": {"stamina_restore": 25.0},
	},
	"citrus_mint_infusion": {
		"recipe_id": "citrus_mint_infusion",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Chilled Citrus Mint Infusion",
		"name_zh": "冰镇柑橘薄荷饮",
		"inputs": {"water_vials": 1, "herbs": 1},
		"output_item": "citrus_mint_infusion",
		"output_qty": 1,
		"coin_fee": 2,
		"tool_wear": 1,
		"xp_reward": 22,
		"vessel_recipe_id": "citrus_mint_infusion",
		"matter_id": "clear_water",
		"serving_temp_c": 6.0,
		"consume_via_vessel": true,
		"effect": {"stamina_restore": 30.0},
	},
	"hearth_herb_stew": {
		"recipe_id": "hearth_herb_stew",
		"station_type": STATION_COOKING,
		"profession": "cooking",
		"name_en": "Hearth Herb Stew",
		"name_zh": "炉火香草浓汤",
		"inputs": {"venison": 1, "herbs": 1},
		"output_item": "hearth_herb_stew",
		"output_qty": 1,
		"coin_fee": 3,
		"tool_wear": 2,
		"xp_reward": 28,
		"vessel_recipe_id": "hearth_herb_stew",
		"matter_id": "thick_stew",
		"serving_temp_c": 84.0,
		"consume_via_vessel": true,
		"effect": {"hp_restore": 30.0, "stamina_restore": 20.0},
	},
}

const COMMODITY_CATALOG: Dictionary = {
	"flour": {
		"name_en": "Milled Flour",
		"name_zh": "水磨面粉",
		"category": "grain",
		"base_price": 18,
		"min_price": 9,
		"max_price": 42,
		"freight": 1,
		"target_stock": 28,
		"district_mul": {"harbor_quay": 1.18, "market_plaza": 1.00, "guild_terrace": 1.06, "hydro_mill": 0.82},
	},
	"iron_ore": {
		"name_en": "Iron Ore",
		"name_zh": "玄铁原矿",
		"category": "ore",
		"base_price": 26,
		"min_price": 14,
		"max_price": 64,
		"freight": 2,
		"target_stock": 22,
		"district_mul": {"harbor_quay": 1.08, "market_plaza": 1.02, "guild_terrace": 0.90, "hydro_mill": 1.14},
	},
	"copper_ore": {
		"name_en": "Copper Ore",
		"name_zh": "赤铜原矿",
		"category": "ore",
		"base_price": 20,
		"min_price": 10,
		"max_price": 50,
		"freight": 2,
		"target_stock": 24,
		"district_mul": {"harbor_quay": 1.06, "market_plaza": 1.00, "guild_terrace": 0.88, "hydro_mill": 1.10},
	},
	"venison": {
		"name_en": "Wilds Venison",
		"name_zh": "荒野鹿肉",
		"category": "provision",
		"base_price": 22,
		"min_price": 12,
		"max_price": 54,
		"freight": 2,
		"target_stock": 18,
		"district_mul": {"harbor_quay": 1.12, "market_plaza": 0.98, "guild_terrace": 1.08, "hydro_mill": 0.92},
	},
	"pelts": {
		"name_en": "Frost Pelts",
		"name_zh": "冻原毛皮",
		"category": "trade_good",
		"base_price": 32,
		"min_price": 16,
		"max_price": 76,
		"freight": 2,
		"target_stock": 16,
		"district_mul": {"harbor_quay": 0.86, "market_plaza": 1.00, "guild_terrace": 1.16, "hydro_mill": 1.04},
	},
	"healing_draught": {
		"name_en": "Healing Draught",
		"name_zh": "治愈药剂",
		"category": "potion",
		"base_price": 36,
		"min_price": 18,
		"max_price": 84,
		"freight": 1,
		"target_stock": 14,
		"district_mul": {"harbor_quay": 1.08, "market_plaza": 1.00, "guild_terrace": 1.22, "hydro_mill": 0.96},
	},
	"timber": {
		"name_en": "Seasoned Timber",
		"name_zh": "风干原木",
		"category": "material",
		"base_price": 14,
		"min_price": 7,
		"max_price": 34,
		"freight": 2,
		"target_stock": 32,
		"district_mul": {"harbor_quay": 1.15, "market_plaza": 1.00, "guild_terrace": 1.04, "hydro_mill": 0.86},
	},
	"cut_stone": {
		"name_en": "Cut Stone",
		"name_zh": "规整切石",
		"category": "material",
		"base_price": 16,
		"min_price": 8,
		"max_price": 38,
		"freight": 3,
		"target_stock": 26,
		"district_mul": {"harbor_quay": 1.12, "market_plaza": 1.00, "guild_terrace": 0.94, "hydro_mill": 0.96},
	},
	"herbs": {
		"name_en": "Highland Herbs",
		"name_zh": "高地药草",
		"category": "reagent",
		"base_price": 15,
		"min_price": 8,
		"max_price": 36,
		"freight": 1,
		"target_stock": 24,
		"district_mul": {"harbor_quay": 0.90, "market_plaza": 1.00, "guild_terrace": 1.14, "hydro_mill": 0.96},
	},
	"water_vials": {
		"name_en": "Purified Water",
		"name_zh": "淬火净水瓶",
		"category": "reagent",
		"base_price": 10,
		"min_price": 5,
		"max_price": 24,
		"freight": 1,
		"target_stock": 30,
		"district_mul": {"harbor_quay": 1.05, "market_plaza": 1.00, "guild_terrace": 1.08, "hydro_mill": 0.85},
	},
	"ember_shards": {
		"name_en": "Ember Shards",
		"name_zh": "余烬结晶",
		"category": "reagent",
		"base_price": 28,
		"min_price": 14,
		"max_price": 68,
		"freight": 1,
		"target_stock": 12,
		"district_mul": {"harbor_quay": 1.12, "market_plaza": 1.04, "guild_terrace": 0.92, "hydro_mill": 1.00},
	},
	"frost_crystals": {
		"name_en": "Frost Crystals",
		"name_zh": "寒霜晶核",
		"category": "reagent",
		"base_price": 30,
		"min_price": 15,
		"max_price": 72,
		"freight": 1,
		"target_stock": 12,
		"district_mul": {"harbor_quay": 0.94, "market_plaza": 1.02, "guild_terrace": 1.10, "hydro_mill": 1.04},
	},
	"monster_fang": {
		"name_en": "Monster Fang",
		"name_zh": "魔物利牙",
		"category": "loot",
		"base_price": 18,
		"min_price": 9,
		"max_price": 44,
		"freight": 1,
		"target_stock": 18,
		"district_mul": {"harbor_quay": 1.05, "market_plaza": 1.00, "guild_terrace": 1.18, "hydro_mill": 0.92},
	},
	"slime_core": {
		"name_en": "Slime Core",
		"name_zh": "史莱姆核心",
		"category": "loot",
		"base_price": 24,
		"min_price": 12,
		"max_price": 56,
		"freight": 1,
		"target_stock": 14,
		"district_mul": {"harbor_quay": 1.08, "market_plaza": 1.00, "guild_terrace": 1.16, "hydro_mill": 0.94},
	},
	"iron_scrap": {
		"name_en": "Iron Scrap",
		"name_zh": "废铁片",
		"category": "material",
		"base_price": 12,
		"min_price": 6,
		"max_price": 28,
		"freight": 1,
		"target_stock": 26,
		"district_mul": {"harbor_quay": 1.04, "market_plaza": 1.00, "guild_terrace": 1.15, "hydro_mill": 0.95},
	},
	"wild_herb": {
		"name_en": "Wild Herb",
		"name_zh": "荒野药草",
		"category": "reagent",
		"base_price": 14,
		"min_price": 7,
		"max_price": 32,
		"freight": 1,
		"target_stock": 24,
		"district_mul": {"harbor_quay": 0.96, "market_plaza": 1.00, "guild_terrace": 1.12, "hydro_mill": 0.94},
	},
	"iron_ingots": {
		"name_en": "Iron Ingots",
		"name_zh": "精炼铁锭",
		"category": "material",
		"base_price": 32,
		"min_price": 16,
		"max_price": 76,
		"freight": 2,
		"target_stock": 18,
		"district_mul": {"harbor_quay": 1.08, "market_plaza": 1.00, "guild_terrace": 0.92, "hydro_mill": 1.06},
	},
	"hearth_bread": {
		"name_en": "Hearth Bread",
		"name_zh": "炉火麦包",
		"category": "provision",
		"base_price": 12,
		"min_price": 6,
		"max_price": 28,
		"freight": 1,
		"target_stock": 24,
		"district_mul": {"harbor_quay": 1.10, "market_plaza": 1.00, "guild_terrace": 1.06, "hydro_mill": 0.88},
	},
	"repair_kit": {
		"name_en": "Field Repair Kit",
		"name_zh": "随身修缮工具包",
		"category": "tool",
		"base_price": 24,
		"min_price": 12,
		"max_price": 56,
		"freight": 1,
		"target_stock": 16,
		"district_mul": {"harbor_quay": 1.08, "market_plaza": 1.00, "guild_terrace": 0.90, "hydro_mill": 1.04},
	},
}

const ESTATE_TIERS: Array[Dictionary] = [
	{
		"tier": 1,
		"name_en": "Riverside Stall",
		"name_zh": "河畔摊铺 (一阶)",
		"tax_discount_bps": 0,
		"wear_discount": 0,
		"daily_dividend_coins": 10,
		"upgrade_coins": 0,
		"upgrade_materials": {},
	},
	{
		"tier": 2,
		"name_en": "Chartered Guild Workshop",
		"name_zh": "行会特许工坊 (二阶)",
		"tax_discount_bps": 100,
		"wear_discount": 1,
		"daily_dividend_coins": 28,
		"upgrade_coins": 120,
		"upgrade_materials": {"timber": 4, "cut_stone": 3},
	},
	{
		"tier": 3,
		"name_en": "Bonded Trade Hall",
		"name_zh": "保税商贸货栈 (三阶)",
		"tax_discount_bps": 200,
		"wear_discount": 1,
		"daily_dividend_coins": 60,
		"upgrade_coins": 260,
		"upgrade_materials": {"timber": 6, "cut_stone": 6, "iron_ore": 4},
	},
	{
		"tier": 4,
		"name_en": "Grand Cinder Crown Estate",
		"name_zh": "烬冠王城总商庄 (四阶)",
		"tax_discount_bps": 300,
		"wear_discount": 2,
		"daily_dividend_coins": 125,
		"upgrade_coins": 520,
		"upgrade_materials": {"timber": 10, "cut_stone": 10, "iron_ore": 6, "copper_ore": 6},
	},
]

const TRADE_ROUTES: Array[Dictionary] = [
	{"route_id": "route_mill_to_market", "from": "hydro_mill", "to": "market_plaza", "goods": ["flour", "timber"], "base_delay_ticks": 1200, "storm_delay_ticks": 900},
	{"route_id": "route_harbor_to_market", "from": "harbor_quay", "to": "market_plaza", "goods": ["pelts", "herbs", "frost_crystals"], "base_delay_ticks": 1500, "storm_delay_ticks": 2400},
	{"route_id": "route_guild_to_mill", "from": "guild_terrace", "to": "hydro_mill", "goods": ["iron_ore", "copper_ore", "cut_stone"], "base_delay_ticks": 1400, "storm_delay_ticks": 800},
	{"route_id": "route_harbor_to_guild", "from": "harbor_quay", "to": "guild_terrace", "goods": ["healing_draught", "ember_shards", "venison"], "base_delay_ticks": 1800, "storm_delay_ticks": 2200},
]

const INGREDIENT_ALIASES: Dictionary = {
	"flour": ["flour", "flour_sacks"],
	"flour_sacks": ["flour_sacks", "flour"],
	"iron_ore": ["iron_ore", "iron_ingots"],
}

# Canonical 21 professions reconciled with src/domain/professions/ProfessionCatalog.js
const CANONICAL_PROFESSIONS: Dictionary = {
	"alchemy": {"id": "alchemy", "label_zh": "炼金", "station_type": STATION_ALCHEMY, "category": "craft", "live_xp": true},
	"baking": {"id": "baking", "label_zh": "烘焙", "station_type": STATION_COOKING, "category": "culinary", "live_xp": true},
	"brewing": {"id": "brewing", "label_zh": "陈酿", "station_type": STATION_COOKING, "category": "culinary", "live_xp": true},
	"butchery": {"id": "butchery", "label_zh": "屠宰", "station_type": STATION_COOKING, "category": "processing", "live_xp": true},
	"carpentry": {"id": "carpentry", "label_zh": "木工", "station_type": STATION_FORGE, "category": "craft", "live_xp": true},
	"cooking": {"id": "cooking", "label_zh": "庖厨", "station_type": STATION_COOKING, "category": "culinary", "live_xp": true},
	"dyeing": {"id": "dyeing", "label_zh": "印染", "station_type": STATION_ALCHEMY, "category": "textile", "live_xp": true},
	"farming": {"id": "farming", "label_zh": "农艺", "station_type": STATION_MARKET, "category": "gathering", "live_xp": true},
	"fishing": {"id": "fishing", "label_zh": "垂钓", "station_type": STATION_MARKET, "category": "gathering", "live_xp": true},
	"herbalism": {"id": "herbalism", "label_zh": "草药", "station_type": STATION_ALCHEMY, "category": "gathering", "live_xp": true},
	"hunting": {"id": "hunting", "label_zh": "狩猎", "station_type": STATION_MARKET, "category": "gathering", "live_xp": true},
	"masonry": {"id": "masonry", "label_zh": "石工", "station_type": STATION_FORGE, "category": "craft", "live_xp": true},
	"metallurgy": {"id": "metallurgy", "label_zh": "冶炼", "station_type": STATION_FORGE, "category": "craft", "live_xp": true},
	"milling": {"id": "milling", "label_zh": "磨面", "station_type": STATION_COOKING, "category": "processing", "live_xp": true},
	"mining": {"id": "mining", "label_zh": "采矿", "station_type": STATION_FORGE, "category": "gathering", "live_xp": true},
	"music": {"id": "music", "label_zh": "乐艺", "station_type": STATION_MARKET, "category": "arts", "live_xp": true},
	"salt_making": {"id": "salt_making", "label_zh": "晒盐", "station_type": STATION_COOKING, "category": "processing", "live_xp": true},
	"smithing": {"id": "smithing", "label_zh": "锻冶", "station_type": STATION_FORGE, "category": "craft", "live_xp": true},
	"tailoring": {"id": "tailoring", "label_zh": "裁织", "station_type": STATION_MARKET, "category": "textile", "live_xp": true},
	"tinkering": {"id": "tinkering", "label_zh": "制表", "station_type": STATION_FORGE, "category": "craft", "live_xp": true},
	"veterinary": {"id": "veterinary", "label_zh": "兽医", "station_type": STATION_ALCHEMY, "category": "care", "live_xp": true},
}

const PROFESSION_ALIASES: Dictionary = {
	"blacksmithing": "smithing",
	"blacksmith": "smithing",
	"smith": "smithing",
	"alchemist": "alchemy",
	"chef": "cooking",
	"merchant": "tinkering",
	"mercantile": "tinkering",
}

# Non-free recipes covering all 21 canonical professions
const PROFESSION_RECIPES: Dictionary = {
	"prof_alchemy_panacea": {
		"recipe_id": "prof_alchemy_panacea", "station_type": STATION_ALCHEMY, "profession": "alchemy",
		"name_en": "Refined Panacea", "name_zh": "精炼回春灵剂",
		"inputs": {"herbs": 2, "water_vials": 1}, "output_item": "refined_panacea", "output_qty": 1,
		"coin_fee": 6, "tool_wear": 2, "xp_reward": 28, "effect": {"hp_restore": 65.0},
	},
	"prof_baking_rye_loaf": {
		"recipe_id": "prof_baking_rye_loaf", "station_type": STATION_COOKING, "profession": "baking",
		"name_en": "Stone-Oven Rye Loaf", "name_zh": "石窑黑麦硬包",
		"inputs": {"flour": 2, "water_vials": 1}, "output_item": "stone_oven_rye_loaf", "output_qty": 2,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"stamina_bonus_pct": 15},
	},
	"prof_brewing_harbor_ale": {
		"recipe_id": "prof_brewing_harbor_ale", "station_type": STATION_COOKING, "profession": "brewing",
		"name_en": "Harbor Amber Ale", "name_zh": "灰帆琥珀麦酒",
		"inputs": {"flour": 1, "herbs": 1, "water_vials": 1}, "output_item": "harbor_amber_ale", "output_qty": 2,
		"coin_fee": 2, "tool_wear": 1, "xp_reward": 24, "effect": {"cold_resist_add": 12.0},
	},
	"prof_butchery_smoked_cuts": {
		"recipe_id": "prof_butchery_smoked_cuts", "station_type": STATION_COOKING, "profession": "butchery",
		"name_en": "Smoked Venison Cuts", "name_zh": "熏制鹿肉厚切",
		"inputs": {"venison": 1, "timber": 1}, "output_item": "smoked_venison_cuts", "output_qty": 2,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 22, "effect": {"hp_restore": 30.0},
	},
	"prof_carpentry_oak_crate": {
		"recipe_id": "prof_carpentry_oak_crate", "station_type": STATION_FORGE, "profession": "carpentry",
		"name_en": "Banded Oak Crate", "name_zh": "铁箍橡木货箱",
		"inputs": {"timber": 3, "iron_ore": 1}, "output_item": "banded_oak_crate", "output_qty": 1,
		"coin_fee": 3, "tool_wear": 2, "xp_reward": 24, "effect": {"storage_slots_add": 4},
	},
	"prof_cooking_spiced_pottage": {
		"recipe_id": "prof_cooking_spiced_pottage", "station_type": STATION_COOKING, "profession": "cooking",
		"name_en": "Spiced Harbor Pottage", "name_zh": "港湾香料浓粥",
		"inputs": {"flour": 1, "herbs": 1}, "output_item": "spiced_harbor_pottage", "output_qty": 1,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"stamina_bonus_pct": 12},
	},
	"prof_dyeing_verdigris_vat": {
		"recipe_id": "prof_dyeing_verdigris_vat", "station_type": STATION_ALCHEMY, "profession": "dyeing",
		"name_en": "Verdigris Dye Vat", "name_zh": "青铜绿草木染膏",
		"inputs": {"herbs": 2, "copper_ore": 1, "water_vials": 1}, "output_item": "verdigris_dye_pigment", "output_qty": 2,
		"coin_fee": 4, "tool_wear": 2, "xp_reward": 26, "effect": {"dye_charges": 2},
	},
	"prof_farming_seed_bundle": {
		"recipe_id": "prof_farming_seed_bundle", "station_type": STATION_MARKET, "profession": "farming",
		"name_en": "Prepared Grain Seed Bundle", "name_zh": "精筛麦种农袋",
		"inputs": {"flour": 1, "water_vials": 1}, "output_item": "grain_seed_bundle", "output_qty": 2,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"yield_bonus_pct": 10},
	},
	"prof_fishing_salted_catch": {
		"recipe_id": "prof_fishing_salted_catch", "station_type": STATION_MARKET, "profession": "fishing",
		"name_en": "Salted Harbor Line Bait", "name_zh": "海湾盐渍钓饵",
		"inputs": {"herbs": 1, "water_vials": 1}, "output_item": "salted_harbor_bait", "output_qty": 3,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"catch_rate_pct": 15},
	},
	"prof_herbalism_dried_salve": {
		"recipe_id": "prof_herbalism_dried_salve", "station_type": STATION_ALCHEMY, "profession": "herbalism",
		"name_en": "Dried Highland Poultice", "name_zh": "高地干草敷膏",
		"inputs": {"herbs": 2}, "output_item": "highland_herb_poultice", "output_qty": 2,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 22, "effect": {"hp_restore": 25.0},
	},
	"prof_hunting_field_snare": {
		"recipe_id": "prof_hunting_field_snare", "station_type": STATION_MARKET, "profession": "hunting",
		"name_en": "Ironwire Hunting Snare", "name_zh": "铁丝林地猎套",
		"inputs": {"timber": 1, "iron_ore": 1}, "output_item": "ironwire_hunting_snare", "output_qty": 2,
		"coin_fee": 2, "tool_wear": 2, "xp_reward": 24, "effect": {"trophy_drop_pct": 12},
	},
	"prof_masonry_dressed_ashlar": {
		"recipe_id": "prof_masonry_dressed_ashlar", "station_type": STATION_FORGE, "profession": "masonry",
		"name_en": "Dressed Ashlar Block", "name_zh": "精凿方石砌块",
		"inputs": {"cut_stone": 2, "water_vials": 1}, "output_item": "dressed_ashlar_block", "output_qty": 2,
		"coin_fee": 3, "tool_wear": 2, "xp_reward": 25, "effect": {"estate_repair_pts": 20},
	},
	"prof_metallurgy_refined_ingot": {
		"recipe_id": "prof_metallurgy_refined_ingot", "station_type": STATION_FORGE, "profession": "metallurgy",
		"name_en": "Smelted Steel Ingot", "name_zh": "精炼百炼钢锭",
		"inputs": {"iron_ore": 2, "ember_shards": 1}, "output_item": "refined_steel_ingot", "output_qty": 1,
		"coin_fee": 5, "tool_wear": 3, "xp_reward": 32, "effect": {"smelt_purity_pct": 18},
	},
	"prof_milling_fine_flour": {
		"recipe_id": "prof_milling_fine_flour", "station_type": STATION_COOKING, "profession": "milling",
		"name_en": "Double-Sifted Mill Flour", "name_zh": "双筛精磨雪面",
		"inputs": {"flour": 2}, "output_item": "fine_sifted_flour", "output_qty": 2,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"food_quality_bonus": 1},
	},
	"prof_mining_assay_pickhead": {
		"recipe_id": "prof_mining_assay_pickhead", "station_type": STATION_FORGE, "profession": "mining",
		"name_en": "Tempered Assay Pickhead", "name_zh": "淬钢勘矿镐头",
		"inputs": {"iron_ore": 2, "cut_stone": 1}, "output_item": "assay_pickhead", "output_qty": 1,
		"coin_fee": 4, "tool_wear": 3, "xp_reward": 26, "effect": {"ore_yield_pct": 15},
	},
	"prof_music_lute_strings": {
		"recipe_id": "prof_music_lute_strings", "station_type": STATION_MARKET, "profession": "music",
		"name_en": "Resonant Lute Strings", "name_zh": "共振琉特琴弦",
		"inputs": {"timber": 1, "copper_ore": 1}, "output_item": "resonant_lute_strings", "output_qty": 1,
		"coin_fee": 3, "tool_wear": 1, "xp_reward": 24, "effect": {"morale_bonus_pct": 10},
	},
	"prof_salt_making_sea_salt": {
		"recipe_id": "prof_salt_making_sea_salt", "station_type": STATION_COOKING, "profession": "salt_making",
		"name_en": "Evaporated Bay Sea Salt", "name_zh": "日晒粗海盐包",
		"inputs": {"water_vials": 2, "timber": 1}, "output_item": "bay_sea_salt", "output_qty": 3,
		"coin_fee": 1, "tool_wear": 1, "xp_reward": 20, "effect": {"preservation_days": 7},
	},
	"prof_smithing_riveted_buckler": {
		"recipe_id": "prof_smithing_riveted_buckler", "station_type": STATION_FORGE, "profession": "smithing",
		"name_en": "Riveted Iron Buckler", "name_zh": "铆钉玄铁圆盾",
		"inputs": {"iron_ore": 2, "timber": 1}, "output_item": "riveted_iron_buckler", "output_qty": 1,
		"coin_fee": 6, "tool_wear": 3, "xp_reward": 28, "effect": {"armor_def_add": 6},
	},
	"prof_tailoring_travel_cloak": {
		"recipe_id": "prof_tailoring_travel_cloak", "station_type": STATION_MARKET, "profession": "tailoring",
		"name_en": "Lined Travel Cloak", "name_zh": "夹绒行旅斗篷",
		"inputs": {"pelts": 2, "herbs": 1}, "output_item": "lined_travel_cloak", "output_qty": 1,
		"coin_fee": 5, "tool_wear": 2, "xp_reward": 28, "effect": {"cold_resist_add": 14.0},
	},
	"prof_tinkering_brass_gearset": {
		"recipe_id": "prof_tinkering_brass_gearset", "station_type": STATION_FORGE, "profession": "tinkering",
		"name_en": "Calibrated Brass Gearset", "name_zh": "精密校时铜齿轮组",
		"inputs": {"copper_ore": 2, "iron_ore": 1}, "output_item": "calibrated_brass_gearset", "output_qty": 1,
		"coin_fee": 7, "tool_wear": 2, "xp_reward": 30, "effect": {"clockwork_efficiency_pct": 15},
	},
	"prof_veterinary_packbeast_balm": {
		"recipe_id": "prof_veterinary_packbeast_balm", "station_type": STATION_ALCHEMY, "profession": "veterinary",
		"name_en": "Packbeast Hoof Balm", "name_zh": "驮兽护蹄药膏",
		"inputs": {"herbs": 1, "pelts": 1, "water_vials": 1}, "output_item": "packbeast_hoof_balm", "output_qty": 2,
		"coin_fee": 3, "tool_wear": 1, "xp_reward": 24, "effect": {"caravan_speed_pct": 12},
	},
}

# All 14 world_atlas_v1.json settlement market & workstation hubs (5 capitals + 9 anchored towns)
const REGIONAL_SETTLEMENT_HUBS: Dictionary = {
	"pilot_port_hydro_megacity": {
		"site_id": "pilot_port_hydro_megacity", "name_zh": "灰帆港", "kind": "capital", "biome_id": "coastal_bay",
		"pos": Vector3(0.0, 34.0, -520.0), "price_mul": 1.00, "specialty": ["flour", "water_vials", "pelts"],
		"stations": [STATION_FORGE, STATION_ALCHEMY, STATION_COOKING, STATION_MARKET],
	},
	"capital_morningstar_dawncrest": {
		"site_id": "capital_morningstar_dawncrest", "name_zh": "晨辉城", "kind": "capital", "biome_id": "wildflower_meadow",
		"pos": Vector3(4020.0, 18.0, 880.0), "price_mul": 0.94, "specialty": ["flour", "herbs", "venison"],
		"stations": [STATION_FORGE, STATION_ALCHEMY, STATION_COOKING, STATION_MARKET],
	},
	"capital_emeraldbough_whitebirch": {
		"site_id": "capital_emeraldbough_whitebirch", "name_zh": "白桦城", "kind": "capital", "biome_id": "whispering_forest",
		"pos": Vector3(4360.0, 52.0, -2020.0), "price_mul": 0.92, "specialty": ["timber", "herbs", "venison"],
		"stations": [STATION_ALCHEMY, STATION_COOKING, STATION_MARKET],
	},
	"capital_copperanvil_ironvein": {
		"site_id": "capital_copperanvil_ironvein", "name_zh": "铁脉城", "kind": "capital", "biome_id": "terracotta_canyon",
		"pos": Vector3(-4370.0, 128.0, -1790.0), "price_mul": 0.88, "specialty": ["iron_ore", "copper_ore", "cut_stone", "ember_shards"],
		"stations": [STATION_FORGE, STATION_ALCHEMY, STATION_MARKET],
	},
	"capital_ironthorn_frostgate": {
		"site_id": "capital_ironthorn_frostgate", "name_zh": "霜关城", "kind": "capital", "biome_id": "alpine_snowpeak",
		"pos": Vector3(-950.0, 208.0, -5440.0), "price_mul": 1.08, "specialty": ["frost_crystals", "pelts", "iron_ore"],
		"stations": [STATION_FORGE, STATION_COOKING, STATION_MARKET],
	},
	"town_caravan_crossing": {
		"site_id": "town_caravan_crossing", "name_zh": "风帆驿镇", "kind": "town", "biome_id": "wildflower_meadow",
		"pos": Vector3(-1660.0, 32.0, -590.0), "price_mul": 0.98, "specialty": ["flour", "timber"],
		"stations": [STATION_COOKING, STATION_MARKET],
	},
	"town_silver_claim": {
		"site_id": "town_silver_claim", "name_zh": "青纹银镇", "kind": "town", "biome_id": "terracotta_canyon",
		"pos": Vector3(-3030.0, 76.0, -1060.0), "price_mul": 0.91, "specialty": ["copper_ore", "iron_ore"],
		"stations": [STATION_FORGE, STATION_MARKET],
	},
	"town_steppe": {
		"site_id": "town_steppe", "name_zh": "苍风集", "kind": "town", "biome_id": "highland_steppe",
		"pos": Vector3(-3200.0, 112.0, -2600.0), "price_mul": 0.96, "specialty": ["pelts", "venison"],
		"stations": [STATION_COOKING, STATION_MARKET],
	},
	"town_observatory": {
		"site_id": "town_observatory", "name_zh": "云顶镇", "kind": "town", "biome_id": "alpine_snowpeak",
		"pos": Vector3(-2670.0, 178.0, -4090.0), "price_mul": 1.06, "specialty": ["frost_crystals", "healing_draught"],
		"stations": [STATION_ALCHEMY, STATION_MARKET],
	},
	"town_mistfen": {
		"site_id": "town_mistfen", "name_zh": "雾泽寨", "kind": "town", "biome_id": "marsh_fen",
		"pos": Vector3(1580.0, 14.0, -515.0), "price_mul": 0.93, "specialty": ["herbs", "water_vials", "healing_draught"],
		"stations": [STATION_ALCHEMY, STATION_MARKET],
	},
	"town_oak_ring": {
		"site_id": "town_oak_ring", "name_zh": "古橡镇", "kind": "town", "biome_id": "whispering_forest",
		"pos": Vector3(2960.0, 36.0, -1360.0), "price_mul": 0.95, "specialty": ["timber", "herbs"],
		"stations": [STATION_COOKING, STATION_MARKET],
	},
	"town_copper_springs": {
		"site_id": "town_copper_springs", "name_zh": "铜泉关", "kind": "town", "biome_id": "terracotta_canyon",
		"pos": Vector3(-8020.0, 145.0, -3780.0), "price_mul": 0.89, "specialty": ["copper_ore", "ember_shards"],
		"stations": [STATION_FORGE, STATION_MARKET],
	},
	"town_white_horn": {
		"site_id": "town_white_horn", "name_zh": "白角哨镇", "kind": "town", "biome_id": "alpine_snowpeak",
		"pos": Vector3(-3150.0, 264.0, -10500.0), "price_mul": 1.14, "specialty": ["frost_crystals", "pelts"],
		"stations": [STATION_FORGE, STATION_MARKET],
	},
	"town_eastmere": {
		"site_id": "town_eastmere", "name_zh": "东丘驿", "kind": "town", "biome_id": "whispering_forest",
		"pos": Vector3(8600.0, 132.0, -3220.0), "price_mul": 1.04, "specialty": ["timber", "venison"],
		"stations": [STATION_COOKING, STATION_MARKET],
	},
}

const INTER_REGIONAL_TRADE_ROUTES: Array[Dictionary] = [
	{"route_id": "atlas_west_trade", "road_id": "west_trade", "name_zh": "铜砧商道", "from": "pilot_port_hydro_megacity", "to": "capital_copperanvil_ironvein", "via": ["town_caravan_crossing", "town_silver_claim"], "goods": ["iron_ore", "copper_ore", "flour"], "base_delay_ticks": 3600, "storm_delay_ticks": 1800},
	{"route_id": "atlas_north_pass", "road_id": "north_pass", "name_zh": "断戟山道", "from": "town_silver_claim", "to": "capital_ironthorn_frostgate", "via": ["town_steppe", "town_observatory"], "goods": ["pelts", "frost_crystals", "iron_ore"], "base_delay_ticks": 4200, "storm_delay_ticks": 3000},
	{"route_id": "atlas_east_forest", "road_id": "east_forest", "name_zh": "白桦林道", "from": "pilot_port_hydro_megacity", "to": "capital_emeraldbough_whitebirch", "via": ["town_mistfen", "town_oak_ring"], "goods": ["timber", "herbs", "healing_draught"], "base_delay_ticks": 3000, "storm_delay_ticks": 1400},
	{"route_id": "atlas_grain_road", "road_id": "grain_road", "name_zh": "晨星粮道", "from": "town_mistfen", "to": "capital_morningstar_dawncrest", "via": [], "goods": ["flour", "herbs", "water_vials"], "base_delay_ticks": 3200, "storm_delay_ticks": 1600},
	{"route_id": "atlas_copper_crest_road", "road_id": "copper_crest_road", "name_zh": "铜泉脊道", "from": "capital_copperanvil_ironvein", "to": "town_copper_springs", "via": [], "goods": ["copper_ore", "ember_shards", "cut_stone"], "base_delay_ticks": 3400, "storm_delay_ticks": 2200},
	{"route_id": "atlas_white_horn_pass", "road_id": "white_horn_pass", "name_zh": "白角山道", "from": "capital_ironthorn_frostgate", "to": "town_white_horn", "via": [], "goods": ["frost_crystals", "pelts", "venison"], "base_delay_ticks": 4600, "storm_delay_ticks": 3600},
	{"route_id": "atlas_east_mere_road", "road_id": "east_mere_road", "name_zh": "东丘驿道", "from": "capital_emeraldbough_whitebirch", "to": "town_eastmere", "via": [], "goods": ["timber", "venison", "herbs"], "base_delay_ticks": 3800, "storm_delay_ticks": 2000},
]

var _stations_root: Node3D = null
var _station_nodes: Dictionary = {}
var _regional_station_nodes: Dictionary = {}
var _shared_materials: Dictionary = {}
var _trophy_recipes: Dictionary = {}
var _trophy_catalog_loaded: bool = false

# Stateful crafting, dining, market, and estate ledgers
var _tool_states: Dictionary = {}
var _profession_xp: Dictionary = {}
var _active_food_buffs: Dictionary = {}
var _dining_command_index: Dictionary = {}
var _dining_serving_index: Dictionary = {}
var _market_book: Dictionary = {}
var _regional_market_book: Dictionary = {}
var _estate_tier: int = 1
var _current_day: int = 1
var _current_weather: String = "clear"
var _merchant_vault_coins: int = 50000
var _tax_vault_coins: int = 0
var _freight_vault_coins: int = 0
var _job_seq: int = 0
var _dining_seq: int = 0
var _trade_seq: int = 0
var _cmd_seq: int = 0


func _init() -> void:
	_reset_ledgers()


func _exit_tree() -> void:
	clear_stations()


func populate_stations(world_layout: Dictionary = {}) -> Dictionary:
	clear_stations()
	_ensure_root()

	var use_fallback_offsets: bool = false
	var spawns: Dictionary = world_layout.get("district_spawns", {}) as Dictionary
	if not spawns.is_empty() and spawns.has("hydro_mill"):
		var hm: Vector3 = _parse_vec3(spawns["hydro_mill"], Vector3(-292.0, 34.0, -504.0))
		if hm.distance_to(Vector3(0.0, 1.4, 9.5)) < 40.0:
			use_fallback_offsets = true

	var spawned_ids: Array[String] = []
	for stype_raw: Variant in STATION_SPECS.keys():
		var stype: String = str(stype_raw)
		var spec: Dictionary = STATION_SPECS[stype] as Dictionary
		var pos: Vector3 = spec["pos"] as Vector3
		if use_fallback_offsets and spawns.has(str(spec["district"])):
			pos = _parse_vec3(spawns[str(spec["district"])], pos) + Vector3(3.2, -1.4, -2.6)
		var snode: Node3D = _build_station_node(spec, pos)
		_stations_root.add_child(snode)
		_station_nodes[stype] = {
			"station_type": stype,
			"district": str(spec["district"]),
			"pos": pos,
			"node": snode,
		}
		spawned_ids.append(stype)

	return {
		"ok": true,
		"station_count": _station_nodes.size(),
		"stations": spawned_ids,
	}


func open_station(
	station_type: String,
	inventory: Dictionary,
	coins: int,
	sim_state: Dictionary
) -> Dictionary:
	var norm_type: String = _normalize_station_type(station_type)
	if not STATION_SPECS.has(norm_type):
		return {"ok": false, "reason": "unknown_station_type", "station_type": station_type}

	if sim_state.has("day"):
		_current_day = maxi(1, int(sim_state["day"]))
	if sim_state.has("weather") and not str(sim_state["weather"]).strip_edges().is_empty():
		_current_weather = str(sim_state["weather"]).strip_edges().to_lower()

	var spec: Dictionary = STATION_SPECS[norm_type] as Dictionary
	var prof_key: String = str(spec["profession"])
	var prof_xp: int = int(_profession_xp.get(prof_key, 0))
	var prof_level: int = 1 + (prof_xp / 100)
	var tool_state: Dictionary = _tool_states.get(norm_type, {}) as Dictionary

	var available_recipes: Array[Dictionary] = []
	var rkeys: Array = RECIPES.keys()
	rkeys.sort()
	for rk: Variant in rkeys:
		var rec: Dictionary = RECIPES[str(rk)] as Dictionary
		if str(rec["station_type"]) != norm_type:
			continue
		var check_res: Dictionary = _check_recipe_requirements(rec, inventory, coins)
		var tool_wear: int = _effective_tool_wear(rec)
		var tool_ready: bool = int(tool_state.get("durability", 0)) >= tool_wear
		var ingredients: Array[Dictionary] = []
		var inputs: Dictionary = rec["inputs"] as Dictionary
		for raw_id: Variant in inputs:
			var item_id: String = str(raw_id)
			var item_spec: Dictionary = COMMODITY_CATALOG.get(item_id, {}) as Dictionary
			ingredients.append({
				"item_id": item_id,
				"name_zh": str(item_spec.get("name_zh", item_id)),
				"required": int(inputs[raw_id]),
				"in_inventory": int(inventory.get(_find_inventory_key(inventory, item_id), 0)),
			})
		available_recipes.append({
			"recipe_id": str(rec["recipe_id"]),
			"name_en": str(rec["name_en"]),
			"name_zh": str(rec["name_zh"]),
			"inputs": (rec["inputs"] as Dictionary).duplicate(true),
			"ingredients": ingredients,
			"output_item": str(rec["output_item"]),
			"output_qty": int(rec["output_qty"]),
			"coin_fee": int(rec["coin_fee"]),
			"can_craft": bool(check_res["ok"]) and tool_ready,
			"blocked_reason": str(check_res["reason"]) if tool_ready else "tool_broken",
			"missing": check_res["missing"],
			"tool_wear": tool_wear,
			"food_buff": (rec.get("food_buff", {}) as Dictionary).duplicate(true),
			"effect": (rec.get("effect", {}) as Dictionary).duplicate(true),
		})

	_ensure_trophy_recipe_registry()
	var extended_recipes: Array[Dictionary] = get_extended_recipes_for_station(norm_type, inventory, coins)

	var market_board: Array[Dictionary] = []
	var regional_board: Array[Dictionary] = []
	if norm_type == STATION_MARKET:
		market_board = get_market_board(_current_day, _current_weather)
		regional_board = get_regional_market_board(_current_day, _current_weather)

	return {
		"ok": true,
		"station_type": norm_type,
		"name_en": str(spec["name_en"]),
		"name_zh": str(spec["name_zh"]),
		"profession": prof_key,
		"profession_level": prof_level,
		"profession_xp": prof_xp,
		"tool_state": tool_state.duplicate(true),
		"coins": coins,
		"day": _current_day,
		"weather": _current_weather,
		"recipes": available_recipes,
		"extended_recipes": extended_recipes,
		"profession_catalog_count": CANONICAL_PROFESSIONS.size(),
		"trophy_recipe_count": _trophy_recipes.size(),
		"regional_hub_count": REGIONAL_SETTLEMENT_HUBS.size(),
		"active_food_buffs": get_active_food_buffs(),
		"market_board": market_board,
		"regional_market_board": regional_board,
		"estate": get_estate_status(),
		"trade_routes": _build_trade_route_status(_current_day, _current_weather),
		"inter_regional_routes": get_inter_regional_trade_routes(_current_day, _current_weather),
	}


func execute_recipe(
	recipe_id: String,
	inventory: Dictionary,
	coins: int,
	runtime_node: Object
) -> Dictionary:
	_ensure_trophy_recipe_registry()
	var norm_id: String = recipe_id.strip_edges().to_lower()
	var rec: Dictionary = {}
	if RECIPES.has(norm_id):
		rec = RECIPES[norm_id] as Dictionary
	elif PROFESSION_RECIPES.has(norm_id):
		rec = PROFESSION_RECIPES[norm_id] as Dictionary
	elif _trophy_recipes.has(norm_id):
		rec = _trophy_recipes[norm_id] as Dictionary
	else:
		return {"ok": false, "reason": "unknown_recipe", "recipe_id": recipe_id, "coins": coins}

	var inputs: Dictionary = rec["inputs"] as Dictionary
	if inputs.is_empty():
		# Enforce anti-exploit FreeRecipeRejected invariant from rust/seed_core/src/production.rs
		return {"ok": false, "reason": "free_recipe_rejected", "recipe_id": norm_id, "coins": coins}

	var stype: String = str(rec["station_type"])
	var eff_wear: int = _effective_tool_wear(rec)
	var tool: Dictionary = _tool_states[stype] as Dictionary
	if int(tool["durability"]) < eff_wear:
		return {
			"ok": false,
			"reason": "tool_broken",
			"recipe_id": norm_id,
			"tool_durability": int(tool["durability"]),
			"coins": coins,
		}

	# Atomic pre-validation (zero mutation on failure!)
	var check_res: Dictionary = _check_recipe_requirements(rec, inventory, coins)
	if not bool(check_res["ok"]):
		return {
			"ok": false,
			"reason": str(check_res["reason"]),
			"recipe_id": norm_id,
			"missing": check_res["missing"],
			"coins": coins,
		}

	var resolved_deductions: Dictionary = check_res["resolved_deductions"] as Dictionary
	var coin_fee: int = int(rec["coin_fee"])

	# Commit atomic deductions
	for inv_k: Variant in resolved_deductions.keys():
		var ik: String = str(inv_k)
		var take_qty: int = int(resolved_deductions[inv_k])
		var rem: int = int(inventory.get(ik, 0)) - take_qty
		if rem <= 0:
			inventory.erase(ik)
		else:
			inventory[ik] = rem

	var new_coins: int = coins - coin_fee
	_tax_vault_coins += coin_fee
	tool["durability"] = maxi(0, int(tool["durability"]) - eff_wear)
	_tool_states[stype] = tool

	var out_item: String = str(rec["output_item"])
	var out_qty: int = int(rec["output_qty"])
	inventory[out_item] = int(inventory.get(out_item, 0)) + out_qty

	var prof_key: String = str(rec["profession"])
	var xp_gain: int = int(rec["xp_reward"])
	_profession_xp[prof_key] = int(_profession_xp.get(prof_key, 0)) + xp_gain
	if PROFESSION_ALIASES.has(prof_key):
		var canon_prof: String = str(PROFESSION_ALIASES[prof_key])
		if canon_prof != prof_key:
			_profession_xp[canon_prof] = int(_profession_xp.get(canon_prof, 0)) + xp_gain

	_job_seq += 1
	var tick_now: int = _query_runtime_tick(runtime_node)
	var job_id: String = "job_%s_%05d" % [norm_id, _job_seq]
	# Canonical 7-field CompletionReceipt aligned with rust/seed_core/src/production.rs
	var receipt: Dictionary = {
		"event_id": "evt_prod_%s_player_%d" % [job_id, tick_now],
		"job_id": job_id,
		"share_id": "share_player_0",
		"source_id": stype,
		"completed_tick": tick_now,
		"output_qty": out_qty,
		"waste_qty": 0,
	}

	var runtime_commands: Array[Dictionary] = []
	var craft_sync: Dictionary = _submit_runtime_command(runtime_node, "craft_item", {
		"output_item": out_item,
		"output_qty": out_qty,
		"recipe_id": norm_id,
		"station_type": stype,
		"required_power_j": 0,
	})
	if not craft_sync.is_empty():
		runtime_commands.append({"kind": "craft_item", "ok": bool(craft_sync.get("ok", false)), "reply": craft_sync})

	# Cooking Hearth dishes immediately serve & apply real Universal Food Buffs!
	var applied_buff: Dictionary = {}
	var dining_receipt: Dictionary = {}
	var dining_synced: bool = false
	var status_synced: bool = false
	if stype == STATION_COOKING and rec.has("food_buff"):
		var fb_spec: Dictionary = (rec["food_buff"] as Dictionary).duplicate(true)
		var serve_res: Dictionary = _apply_food_buff_and_sync(norm_id, fb_spec, tick_now, runtime_node)
		applied_buff = serve_res["buff"] as Dictionary
		dining_receipt = serve_res["dining_receipt"] as Dictionary
		dining_synced = bool(serve_res["dining_synced"])
		status_synced = bool(serve_res["status_synced"])
		runtime_commands.append({"kind": "record_dining", "ok": dining_synced})
		runtime_commands.append({"kind": "apply_status", "ok": status_synced})

	return {
		"ok": true,
		"recipe_id": norm_id,
		"station_type": stype,
		"profession": prof_key,
		"profession_xp": int(_profession_xp[prof_key]),
		"output_item": out_item,
		"output_qty": out_qty,
		"coins": new_coins,
		"coins_spent": coin_fee,
		"tool_durability": int(tool["durability"]),
		"receipt": receipt,
		"effect": (rec.get("effect", {}) as Dictionary).duplicate(true),
		"vessel_recipe_id": str(rec.get("vessel_recipe_id", "")),
		"matter_id": str(rec.get("matter_id", "")),
		"serving_temp_c": float(rec.get("serving_temp_c", 60.0 if stype == STATION_COOKING else 22.0)),
		"consume_via_vessel": bool(rec.get("consume_via_vessel", false)),
		"applied_buff": applied_buff,
		"dining_receipt": dining_receipt,
		"dining_synced": dining_synced,
		"status_synced": status_synced,
		"runtime_synced": bool(craft_sync.get("ok", false)) or dining_synced or status_synced,
		"runtime_commands": runtime_commands,
		"updated_inventory": inventory,
	}


func repair_equipment_at_station(
	slot_id: String,
	current_durability: float,
	inventory: Dictionary,
	coins: int,
	use_repair_kit: bool = false,
	runtime_node: Object = null
) -> Dictionary:
	var slot: String = slot_id.strip_edges().to_lower()
	if slot.is_empty():
		slot = "weapon"
	var cur_d: float = clampf(current_durability, 0.0, 1.0)
	if cur_d >= 0.999:
		return {
			"ok": true,
			"already_full": true,
			"slot": slot,
			"restore_delta": 0.0,
			"coins": coins,
			"coins_spent": 0,
			"material_used": "",
			"profession_xp": 0,
		}
	var new_coins: int = coins
	var coins_spent: int = 0
	var material_used: String = ""
	var restore_delta: float = 1.0 - cur_d
	var xp_gain: int = 18

	if use_repair_kit:
		var kit_qty: int = int(inventory.get("repair_kit", 0))
		if kit_qty < 1:
			return {"ok": false, "reason": "missing_repair_kit", "slot": slot, "coins": coins}
		var rem_k: int = kit_qty - 1
		if rem_k <= 0:
			inventory.erase("repair_kit")
		else:
			inventory["repair_kit"] = rem_k
		material_used = "repair_kit"
		restore_delta = minf(1.0 - cur_d, 0.65)
		xp_gain = 14
	else:
		var tool: Dictionary = _tool_states.get(STATION_FORGE, {"durability": 120}) as Dictionary
		if int(tool.get("durability", 120)) < 1:
			return {"ok": false, "reason": "forge_tool_broken", "slot": slot, "coins": coins}
		var wear_amount: float = clampf(1.0 - cur_d, 0.0, 1.0)
		var repair_fee: int = maxi(4, int(round(wear_amount * 20.0)))
		if int(inventory.get("iron_scrap", 0)) >= 1:
			var rem_s: int = int(inventory["iron_scrap"]) - 1
			if rem_s <= 0:
				inventory.erase("iron_scrap")
			else:
				inventory["iron_scrap"] = rem_s
			material_used = "iron_scrap"
		elif coins >= repair_fee:
			new_coins = coins - repair_fee
			coins_spent = repair_fee
			_tax_vault_coins += repair_fee
		elif int(inventory.get("iron_ingots", 0)) >= 1:
			var rem_i: int = int(inventory["iron_ingots"]) - 1
			if rem_i <= 0:
				inventory.erase("iron_ingots")
			else:
				inventory["iron_ingots"] = rem_i
			material_used = "iron_ingots"
		else:
			return {
				"ok": false,
				"reason": "insufficient_funds_or_materials",
				"slot": slot,
				"required_coins": repair_fee,
				"coins": coins,
			}
		tool["durability"] = maxi(0, int(tool.get("durability", 120)) - 1)
		_tool_states[STATION_FORGE] = tool
		restore_delta = 1.0 - cur_d
		xp_gain = 20

	_profession_xp["blacksmithing"] = int(_profession_xp.get("blacksmithing", 0)) + xp_gain
	_profession_xp["smithing"] = int(_profession_xp.get("smithing", 0)) + xp_gain
	_job_seq += 1
	var tick_now: int = _query_runtime_tick(runtime_node)
	return {
		"ok": true,
		"already_full": false,
		"slot": slot,
		"restore_delta": snappedf(restore_delta, 0.0001),
		"target_durability_01": snappedf(clampf(cur_d + restore_delta, 0.0, 1.0), 0.0001),
		"coins": new_coins,
		"coins_spent": coins_spent,
		"material_used": material_used,
		"profession": "blacksmithing",
		"profession_xp": xp_gain,
		"tick": tick_now,
		"updated_inventory": inventory,
	}


func get_market_board(day: int, weather: String) -> Array[Dictionary]:
	_current_day = maxi(1, day)
	var norm_weather: String = weather.strip_edges().to_lower()
	if norm_weather.is_empty():
		norm_weather = "clear"
	_current_weather = norm_weather

	var board: Array[Dictionary] = []
	var item_ids: Array = COMMODITY_CATALOG.keys()
	item_ids.sort()
	var eff_tax_bps: int = _get_effective_tax_bps()

	for raw_id: Variant in item_ids:
		var item_id: String = str(raw_id)
		var cat: Dictionary = COMMODITY_CATALOG[item_id] as Dictionary
		var district_quotes: Dictionary = {}
		var best_buy_district: String = "market_plaza"
		var best_buy_price: int = 1 << 30
		var best_sell_district: String = "market_plaza"
		var best_sell_price: int = -1

		for dist_id: String in TRADE_DISTRICTS:
			var q: Dictionary = _quote_item_in_district(item_id, dist_id, _current_day, norm_weather)
			district_quotes[dist_id] = q
			if int(q["buy_price"]) < best_buy_price:
				best_buy_price = int(q["buy_price"])
				best_buy_district = dist_id
			if int(q["sell_price"]) > best_sell_price:
				best_sell_price = int(q["sell_price"])
				best_sell_district = dist_id

		var hub_q: Dictionary = district_quotes["market_plaza"] as Dictionary
		board.append({
			"item_id": item_id,
			"name_en": str(cat["name_en"]),
			"name_zh": str(cat["name_zh"]),
			"category": str(cat["category"]),
			"day": _current_day,
			"weather": norm_weather,
			"base_price": int(cat["base_price"]),
			"buy_price": int(hub_q["buy_price"]),
			"sell_price": int(hub_q["sell_price"]),
			"stock": int(hub_q["stock"]),
			"stock_rev": int(hub_q["stock_rev"]),
			"demand_ratio": float(hub_q["demand_ratio"]),
			"tax_bps": eff_tax_bps,
			"freight_fee": int(hub_q["freight_fee"]),
			"best_buy_district": best_buy_district,
			"best_sell_district": best_sell_district,
			"district_quotes": district_quotes,
		})

	return board


func execute_trade(
	item_id: String,
	qty: int,
	is_buy: bool,
	inventory: Dictionary,
	coins: int,
	runtime_node: Object,
	district_id: String = "market_plaza"
) -> Dictionary:
	var norm_item: String = item_id.strip_edges().to_lower()
	if norm_item == "flour_sacks" and COMMODITY_CATALOG.has("flour"):
		norm_item = "flour"
	if not COMMODITY_CATALOG.has(norm_item):
		return {"ok": false, "reason": "unknown_item", "item_id": item_id, "coins": coins}
	if qty <= 0:
		return {"ok": false, "reason": "invalid_quantity", "item_id": norm_item, "coins": coins}

	var norm_dist: String = district_id.strip_edges().to_lower()
	if not TRADE_DISTRICTS.has(norm_dist):
		norm_dist = "market_plaza"

	var slot: Dictionary = _get_market_slot(norm_dist, norm_item)
	var q: Dictionary = _quote_item_in_district(norm_item, norm_dist, _current_day, _current_weather)
	var tax_bps: int = _get_effective_tax_bps()

	var new_coins: int = coins
	var unit_price: int = 0
	var subtotal: int = 0
	var tax_coins: int = 0
	var freight_coins: int = 0
	var total_coins: int = 0
	var coins_delta: int = 0

	if is_buy:
		if int(slot["stock"]) < qty:
			return {
				"ok": false,
				"reason": "insufficient_stock",
				"item_id": norm_item,
				"available_stock": int(slot["stock"]),
				"requested": qty,
				"coins": coins,
			}
		unit_price = int(q["buy_price"])
		subtotal = unit_price * qty
		tax_coins = int((subtotal * tax_bps) / BPS_DENOMINATOR)
		freight_coins = int(q["freight_fee"]) * qty
		total_coins = subtotal + tax_coins + freight_coins
		if coins < total_coins:
			return {
				"ok": false,
				"reason": "insufficient_funds",
				"item_id": norm_item,
				"required_coins": total_coins,
				"available_coins": coins,
				"coins": coins,
			}
		# Conserved settlement: buyer(-total) + merchant(+subtotal) + tax(+tax) + freight(+freight) == 0
		new_coins = coins - total_coins
		coins_delta = -total_coins
		_merchant_vault_coins += subtotal
		_tax_vault_coins += tax_coins
		_freight_vault_coins += freight_coins
		slot["stock"] = int(slot["stock"]) - qty
		slot["stock_rev"] = int(slot["stock_rev"]) + 1
		slot["demand_units"] = int(slot["demand_units"]) + qty
		inventory[norm_item] = int(inventory.get(norm_item, 0)) + qty
	else:
		var inv_key: String = _find_inventory_key(inventory, norm_item)
		var avail_inv: int = int(inventory.get(inv_key, 0))
		if avail_inv < qty:
			return {
				"ok": false,
				"reason": "insufficient_inventory",
				"item_id": norm_item,
				"available": avail_inv,
				"requested": qty,
				"coins": coins,
			}
		# Anti-wash-trade guarantee (aligned with rust/seed_core/src/market.rs): sell_price < buy_price
		unit_price = int(q["sell_price"])
		subtotal = unit_price * qty
		tax_coins = int((subtotal * tax_bps) / BPS_DENOMINATOR)
		total_coins = maxi(1, subtotal - tax_coins)
		if _merchant_vault_coins < subtotal:
			return {
				"ok": false,
				"reason": "merchant_insufficient_funds",
				"item_id": norm_item,
				"coins": coins,
			}
		# Conserved settlement: merchant(-subtotal) + trader(+total_coins) + tax(+tax_coins) == 0
		_merchant_vault_coins -= subtotal
		_tax_vault_coins += (subtotal - total_coins)
		new_coins = coins + total_coins
		coins_delta = total_coins
		var rem_inv: int = avail_inv - qty
		if rem_inv <= 0:
			inventory.erase(inv_key)
		else:
			inventory[inv_key] = rem_inv
		slot["stock"] = int(slot["stock"]) + qty
		slot["stock_rev"] = int(slot["stock_rev"]) + 1
		slot["supply_units"] = int(slot["supply_units"]) + qty

	_set_market_slot(norm_dist, norm_item, slot)
	_trade_seq += 1
	var tick_now: int = _query_runtime_tick(runtime_node)
	var receipt: Dictionary = {
		"receipt_id": "trd_%s_%05d" % [norm_dist, _trade_seq],
		"district_id": norm_dist,
		"item_id": norm_item,
		"side": "buy" if is_buy else "sell",
		"qty": qty,
		"unit_price": unit_price,
		"subtotal": subtotal,
		"tax_coins": tax_coins,
		"freight_coins": freight_coins,
		"total_coins": total_coins,
		"stock_rev": int(slot["stock_rev"]),
		"completed_tick": tick_now,
		"cash_conserved": true,
	}

	var sync_res: Dictionary = _submit_runtime_command(runtime_node, "world_patch", {
		"source": "seed_station_craft_economy",
		"action": "market_trade",
		"receipt": receipt,
	})

	return {
		"ok": true,
		"item_id": norm_item,
		"district_id": norm_dist,
		"is_buy": is_buy,
		"qty": qty,
		"unit_price": unit_price,
		"subtotal": subtotal,
		"tax_coins": tax_coins,
		"freight_coins": freight_coins,
		"total_coins": total_coins,
		"coins": new_coins,
		"coins_delta": coins_delta,
		"stock_remaining": int(slot["stock"]),
		"stock_rev": int(slot["stock_rev"]),
		"receipt": receipt,
		"runtime_synced": bool(sync_res.get("ok", false)),
		"updated_inventory": inventory,
	}


func upgrade_estate(inventory: Dictionary, coins: int, runtime_node: Object) -> Dictionary:
	if _estate_tier >= ESTATE_TIERS.size():
		return {
			"ok": false,
			"reason": "max_estate_tier_reached",
			"tier": _estate_tier,
			"coins": coins,
		}

	var next_cfg: Dictionary = _get_estate_tier_cfg(_estate_tier + 1)
	var req_coins: int = int(next_cfg["upgrade_coins"])
	var req_mats: Dictionary = next_cfg["upgrade_materials"] as Dictionary

	if coins < req_coins:
		return {
			"ok": false,
			"reason": "insufficient_funds",
			"required_coins": req_coins,
			"available_coins": coins,
			"coins": coins,
		}

	var missing: Dictionary = {}
	var deductions: Dictionary = {}
	for mk: Variant in req_mats.keys():
		var item_k: String = str(mk)
		var need: int = int(req_mats[mk])
		var inv_k: String = _find_inventory_key(inventory, item_k)
		var have: int = int(inventory.get(inv_k, 0))
		if have < need:
			missing[item_k] = need - have
		else:
			deductions[inv_k] = need

	if not missing.is_empty():
		return {
			"ok": false,
			"reason": "insufficient_materials",
			"missing": missing,
			"coins": coins,
		}

	# Atomic commit
	for inv_k: Variant in deductions.keys():
		var ik: String = str(inv_k)
		var rem: int = int(inventory.get(ik, 0)) - int(deductions[inv_k])
		if rem <= 0:
			inventory.erase(ik)
		else:
			inventory[ik] = rem

	var new_coins: int = coins - req_coins
	_tax_vault_coins += req_coins
	_estate_tier += 1

	var sync_res: Dictionary = _submit_runtime_command(runtime_node, "world_patch", {
		"source": "seed_station_craft_economy",
		"action": "upgrade_estate",
		"estate_tier": _estate_tier,
		"name_en": str(next_cfg["name_en"]),
		"tax_bps": _get_effective_tax_bps(),
	})

	return {
		"ok": true,
		"tier": _estate_tier,
		"estate": get_estate_status(),
		"coins": new_coins,
		"coins_spent": req_coins,
		"runtime_synced": bool(sync_res.get("ok", false)),
		"updated_inventory": inventory,
	}


func get_estate_status() -> Dictionary:
	var cur: Dictionary = _get_estate_tier_cfg(_estate_tier)
	var next_preview: Dictionary = {}
	if _estate_tier < ESTATE_TIERS.size():
		var nxt: Dictionary = _get_estate_tier_cfg(_estate_tier + 1)
		next_preview = {
			"tier": int(nxt["tier"]),
			"name_en": str(nxt["name_en"]),
			"name_zh": str(nxt["name_zh"]),
			"upgrade_coins": int(nxt["upgrade_coins"]),
			"upgrade_materials": (nxt["upgrade_materials"] as Dictionary).duplicate(true),
			"tax_discount_bps": int(nxt["tax_discount_bps"]),
			"daily_dividend_coins": int(nxt["daily_dividend_coins"]),
		}
	return {
		"tier": _estate_tier,
		"max_tier": ESTATE_TIERS.size(),
		"name_en": str(cur["name_en"]),
		"name_zh": str(cur["name_zh"]),
		"effective_tax_bps": _get_effective_tax_bps(),
		"tax_discount_bps": int(cur["tax_discount_bps"]),
		"wear_discount": int(cur["wear_discount"]),
		"daily_dividend_coins": int(cur["daily_dividend_coins"]),
		"next_tier": next_preview,
	}


func get_active_food_buffs() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array = _active_food_buffs.keys()
	keys.sort()
	for k: Variant in keys:
		out.append((_active_food_buffs[str(k)] as Dictionary).duplicate(true))
	return out


func get_profession_levels() -> Dictionary:
	var out: Dictionary = {}
	for pk: Variant in _profession_xp.keys():
		var xp: int = int(_profession_xp[pk])
		out[str(pk)] = {"xp": xp, "level": 1 + (xp / 100)}
	return out


func get_station_nodes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array = _station_nodes.keys()
	keys.sort()
	for k: Variant in keys:
		var rec: Dictionary = _station_nodes[str(k)] as Dictionary
		out.append({
			"station_type": str(rec["station_type"]),
			"district": str(rec["district"]),
			"pos": rec["pos"] as Vector3,
			"node": rec.get("node", null),
		})
	return out


func get_economy_stats() -> Dictionary:
	_ensure_trophy_recipe_registry()
	return {
		"recipe_count": RECIPES.size(),
		"profession_recipe_count": PROFESSION_RECIPES.size(),
		"trophy_recipe_count": _trophy_recipes.size(),
		"total_recipe_count": RECIPES.size() + PROFESSION_RECIPES.size() + _trophy_recipes.size(),
		"canonical_profession_count": CANONICAL_PROFESSIONS.size(),
		"commodity_count": COMMODITY_CATALOG.size(),
		"district_count": TRADE_DISTRICTS.size(),
		"regional_hub_count": REGIONAL_SETTLEMENT_HUBS.size(),
		"inter_regional_route_count": INTER_REGIONAL_TRADE_ROUTES.size(),
		"station_nodes": _station_nodes.size(),
		"regional_station_nodes": _regional_station_nodes.size(),
		"estate_tier": _estate_tier,
		"effective_tax_bps": _get_effective_tax_bps(),
		"active_food_buff_count": _active_food_buffs.size(),
		"dining_receipt_count": _dining_command_index.size(),
		"dining_serving_count": _dining_serving_index.size(),
		"merchant_vault_coins": _merchant_vault_coins,
		"tax_vault_coins": _tax_vault_coins,
		"freight_vault_coins": _freight_vault_coins,
		"jobs_completed": _job_seq,
		"trades_completed": _trade_seq,
		"day": _current_day,
		"weather": _current_weather,
	}


func get_canonical_professions() -> Dictionary:
	return CANONICAL_PROFESSIONS.duplicate(true)


func get_trophy_recipe_registry() -> Dictionary:
	_ensure_trophy_recipe_registry()
	return _trophy_recipes.duplicate(true)


func get_trophy_recipe_count() -> int:
	_ensure_trophy_recipe_registry()
	return _trophy_recipes.size()


func get_all_economy_recipes() -> Dictionary:
	_ensure_trophy_recipe_registry()
	var merged: Dictionary = {}
	for k: Variant in RECIPES.keys():
		merged[str(k)] = (RECIPES[k] as Dictionary).duplicate(true)
	for k: Variant in PROFESSION_RECIPES.keys():
		merged[str(k)] = (PROFESSION_RECIPES[k] as Dictionary).duplicate(true)
	for k: Variant in _trophy_recipes.keys():
		merged[str(k)] = (_trophy_recipes[k] as Dictionary).duplicate(true)
	return merged


func get_recipes_for_profession(profession_id: String) -> Array[Dictionary]:
	_ensure_trophy_recipe_registry()
	var target: String = profession_id.strip_edges().to_lower()
	if PROFESSION_ALIASES.has(target):
		target = str(PROFESSION_ALIASES[target])
	var out: Array[Dictionary] = []
	var all_recs: Dictionary = get_all_economy_recipes()
	var keys: Array = all_recs.keys()
	keys.sort()
	for rk: Variant in keys:
		var rec: Dictionary = all_recs[str(rk)] as Dictionary
		var rprof: String = str(rec.get("profession", "")).strip_edges().to_lower()
		var mapped: String = str(PROFESSION_ALIASES.get(rprof, rprof))
		if rprof == target or mapped == target:
			out.append(rec)
	return out


func get_extended_recipes_for_station(
	station_type: String,
	inventory: Dictionary,
	coins: int
) -> Array[Dictionary]:
	_ensure_trophy_recipe_registry()
	var norm_type: String = _normalize_station_type(station_type)
	var out: Array[Dictionary] = []
	var sources: Array[Dictionary] = [PROFESSION_RECIPES, _trophy_recipes]
	for src: Dictionary in sources:
		var keys: Array = src.keys()
		keys.sort()
		for rk: Variant in keys:
			var rec: Dictionary = src[str(rk)] as Dictionary
			if str(rec.get("station_type", "")) != norm_type:
				continue
			var check_res: Dictionary = _check_recipe_requirements(rec, inventory, coins)
			out.append({
				"recipe_id": str(rec["recipe_id"]),
				"profession": str(rec.get("profession", "")),
				"name_en": str(rec.get("name_en", rec["recipe_id"])),
				"name_zh": str(rec.get("name_zh", rec["recipe_id"])),
				"inputs": (rec["inputs"] as Dictionary).duplicate(true),
				"output_item": str(rec["output_item"]),
				"output_qty": int(rec["output_qty"]),
				"coin_fee": int(rec.get("coin_fee", 0)),
				"can_craft": bool(check_res["ok"]),
				"source": str(rec.get("source", "profession_catalog")),
			})
	return out


func open_profession_station(
	profession_id: String,
	inventory: Dictionary,
	coins: int,
	sim_state: Dictionary = {}
) -> Dictionary:
	var norm_prof: String = profession_id.strip_edges().to_lower()
	if PROFESSION_ALIASES.has(norm_prof):
		norm_prof = str(PROFESSION_ALIASES[norm_prof])
	if not CANONICAL_PROFESSIONS.has(norm_prof):
		return {"ok": false, "reason": "unknown_profession", "profession_id": profession_id}
	var pmeta: Dictionary = CANONICAL_PROFESSIONS[norm_prof] as Dictionary
	var stype: String = str(pmeta["station_type"])
	var base: Dictionary = open_station(stype, inventory, coins, sim_state)
	if not bool(base.get("ok", false)):
		return base
	var prof_xp: int = int(_profession_xp.get(norm_prof, 0))
	base["profession"] = norm_prof
	base["profession_label_zh"] = str(pmeta["label_zh"])
	base["profession_xp"] = prof_xp
	base["profession_level"] = 1 + (prof_xp / 100)
	base["profession_recipes"] = get_recipes_for_profession(norm_prof)
	return base


func populate_regional_stations(world_atlas: Dictionary = {}) -> Dictionary:
	_clear_regional_stations()
	_ensure_root()
	var hubs: Dictionary = REGIONAL_SETTLEMENT_HUBS.duplicate(true)
	if world_atlas.has("sites") and world_atlas["sites"] is Array:
		for raw_s: Variant in (world_atlas["sites"] as Array):
			if not (raw_s is Dictionary):
				continue
			var sd: Dictionary = raw_s as Dictionary
			var sid: String = str(sd.get("id", "")).strip_edges()
			if sid.is_empty():
				continue
			var pos := Vector3(float(sd.get("x", 0.0)), float(sd.get("elevation_m", 34.0)), float(sd.get("z", 0.0)))
			if hubs.has(sid):
				(hubs[sid] as Dictionary)["pos"] = pos
	var spawned: Array[String] = []
	var hub_keys: Array = hubs.keys()
	hub_keys.sort()
	for hk: Variant in hub_keys:
		var sid: String = str(hk)
		var hrec: Dictionary = hubs[sid] as Dictionary
		var hpos: Vector3 = hrec.get("pos", Vector3.ZERO) as Vector3
		var st_list: Array = hrec.get("stations", [STATION_MARKET]) as Array
		for idx: int in range(st_list.size()):
			var stype: String = str(st_list[idx])
			if not STATION_SPECS.has(stype):
				continue
			var base_spec: Dictionary = (STATION_SPECS[stype] as Dictionary).duplicate(true)
			base_spec["district"] = sid
			base_spec["name_zh"] = "%s%s" % [str(hrec.get("name_zh", sid)), str(base_spec["name_zh"])]
			var offset := Vector3(float(idx - 1) * 4.2, 0.0, 4.5)
			var pos_w: Vector3 = hpos + offset
			var key_id: String = "%s::%s" % [sid, stype]
			var snode: Node3D = _build_station_node(base_spec, pos_w)
			snode.name = "RegionalStation_%s_%s" % [sid, stype]
			snode.set_meta("settlement_site_id", sid)
			_stations_root.add_child(snode)
			_regional_station_nodes[key_id] = {
				"id": key_id,
				"site_id": sid,
				"site_name_zh": str(hrec.get("name_zh", sid)),
				"kind": str(hrec.get("kind", "town")),
				"station_type": stype,
				"pos": pos_w,
				"node": snode,
			}
			spawned.append(key_id)
	return {
		"ok": true,
		"hub_count": hubs.size(),
		"regional_station_count": _regional_station_nodes.size(),
		"stations": spawned,
	}


func get_regional_station_nodes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array = _regional_station_nodes.keys()
	keys.sort()
	for k: Variant in keys:
		var rec: Dictionary = _regional_station_nodes[str(k)] as Dictionary
		out.append({
			"id": str(rec["id"]),
			"site_id": str(rec["site_id"]),
			"site_name_zh": str(rec["site_name_zh"]),
			"kind": str(rec["kind"]),
			"station_type": str(rec["station_type"]),
			"pos": rec["pos"] as Vector3,
			"node": rec.get("node", null),
		})
	return out


func get_regional_market_board(day: int, weather: String, site_id: String = "") -> Array[Dictionary]:
	_current_day = maxi(1, day)
	var norm_weather: String = weather.strip_edges().to_lower()
	if norm_weather.is_empty():
		norm_weather = "clear"
	_current_weather = norm_weather
	var eff_tax_bps: int = _get_effective_tax_bps()

	var target_sites: Array[String] = []
	var clean_site: String = site_id.strip_edges()
	if not clean_site.is_empty() and REGIONAL_SETTLEMENT_HUBS.has(clean_site):
		target_sites.append(clean_site)
	else:
		var keys: Array = REGIONAL_SETTLEMENT_HUBS.keys()
		keys.sort()
		for k: Variant in keys:
			target_sites.append(str(k))

	var out: Array[Dictionary] = []
	for sid: String in target_sites:
		var hub: Dictionary = REGIONAL_SETTLEMENT_HUBS[sid] as Dictionary
		var quotes: Dictionary = {}
		var item_ids: Array = COMMODITY_CATALOG.keys()
		item_ids.sort()
		for raw_id: Variant in item_ids:
			var item_id: String = str(raw_id)
			quotes[item_id] = _quote_item_in_settlement(item_id, sid, _current_day, norm_weather)
		out.append({
			"site_id": sid,
			"name_zh": str(hub["name_zh"]),
			"kind": str(hub["kind"]),
			"biome_id": str(hub["biome_id"]),
			"day": _current_day,
			"weather": norm_weather,
			"tax_bps": eff_tax_bps,
			"quotes": quotes,
		})
	return out


func execute_regional_trade(
	item_id: String,
	qty: int,
	is_buy: bool,
	inventory: Dictionary,
	coins: int,
	runtime_node: Object,
	site_id: String
) -> Dictionary:
	var norm_item: String = item_id.strip_edges().to_lower()
	if norm_item == "flour_sacks" and COMMODITY_CATALOG.has("flour"):
		norm_item = "flour"
	if not COMMODITY_CATALOG.has(norm_item):
		return {"ok": false, "reason": "unknown_item", "item_id": item_id, "coins": coins}
	if qty <= 0:
		return {"ok": false, "reason": "invalid_quantity", "item_id": norm_item, "coins": coins}
	if not REGIONAL_SETTLEMENT_HUBS.has(site_id):
		return {"ok": false, "reason": "unknown_settlement_hub", "site_id": site_id, "coins": coins}

	var slot: Dictionary = _get_regional_slot(site_id, norm_item)
	var q: Dictionary = _quote_item_in_settlement(norm_item, site_id, _current_day, _current_weather)
	var tax_bps: int = _get_effective_tax_bps()
	var new_coins: int = coins
	var unit_price: int = 0
	var subtotal: int = 0
	var tax_coins: int = 0
	var freight_coins: int = 0
	var total_coins: int = 0

	if is_buy:
		if int(slot["stock"]) < qty:
			return {"ok": false, "reason": "insufficient_stock", "site_id": site_id, "item_id": norm_item, "coins": coins}
		unit_price = int(q["buy_price"])
		subtotal = unit_price * qty
		tax_coins = int((subtotal * tax_bps) / BPS_DENOMINATOR)
		freight_coins = int(q["freight_fee"]) * qty
		total_coins = subtotal + tax_coins + freight_coins
		if coins < total_coins:
			return {"ok": false, "reason": "insufficient_funds", "site_id": site_id, "required_coins": total_coins, "coins": coins}
		new_coins = coins - total_coins
		_merchant_vault_coins += subtotal
		_tax_vault_coins += tax_coins
		_freight_vault_coins += freight_coins
		slot["stock"] = int(slot["stock"]) - qty
		slot["stock_rev"] = int(slot["stock_rev"]) + 1
		inventory[norm_item] = int(inventory.get(norm_item, 0)) + qty
	else:
		var inv_key: String = _find_inventory_key(inventory, norm_item)
		var avail_inv: int = int(inventory.get(inv_key, 0))
		if avail_inv < qty:
			return {"ok": false, "reason": "insufficient_inventory", "site_id": site_id, "item_id": norm_item, "coins": coins}
		unit_price = int(q["sell_price"])
		subtotal = unit_price * qty
		tax_coins = int((subtotal * tax_bps) / BPS_DENOMINATOR)
		total_coins = maxi(1, subtotal - tax_coins)
		if _merchant_vault_coins < subtotal:
			return {"ok": false, "reason": "merchant_insufficient_funds", "site_id": site_id, "coins": coins}
		_merchant_vault_coins -= subtotal
		_tax_vault_coins += (subtotal - total_coins)
		new_coins = coins + total_coins
		var rem_inv: int = avail_inv - qty
		if rem_inv <= 0:
			inventory.erase(inv_key)
		else:
			inventory[inv_key] = rem_inv
		slot["stock"] = int(slot["stock"]) + qty
		slot["stock_rev"] = int(slot["stock_rev"]) + 1

	_set_regional_slot(site_id, norm_item, slot)
	_trade_seq += 1
	var receipt: Dictionary = {
		"receipt_id": "rtrd_%s_%05d" % [site_id, _trade_seq],
		"site_id": site_id,
		"item_id": norm_item,
		"side": "buy" if is_buy else "sell",
		"qty": qty,
		"unit_price": unit_price,
		"subtotal": subtotal,
		"tax_coins": tax_coins,
		"freight_coins": freight_coins,
		"total_coins": total_coins,
		"stock_rev": int(slot["stock_rev"]),
		"cash_conserved": true,
	}
	var sync_res: Dictionary = _submit_runtime_command(runtime_node, "world_patch", {
		"source": "seed_station_craft_economy",
		"action": "regional_market_trade",
		"receipt": receipt,
	})
	return {
		"ok": true,
		"site_id": site_id,
		"item_id": norm_item,
		"is_buy": is_buy,
		"qty": qty,
		"unit_price": unit_price,
		"total_coins": total_coins,
		"coins": new_coins,
		"stock_remaining": int(slot["stock"]),
		"stock_rev": int(slot["stock_rev"]),
		"receipt": receipt,
		"runtime_synced": bool(sync_res.get("ok", false)),
		"updated_inventory": inventory,
	}


func get_inter_regional_trade_routes(day: int, weather: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var stormy: bool = weather in ["storm", "ash_storm", "blizzard"]
	for r: Dictionary in INTER_REGIONAL_TRADE_ROUTES:
		var delay_ticks: int = int(r["storm_delay_ticks"]) if stormy else (int(r["storm_delay_ticks"]) / 3 if weather == "rain" else 0)
		out.append({
			"route_id": str(r["route_id"]),
			"road_id": str(r["road_id"]),
			"from_site": str(r["from"]),
			"to_site": str(r["to"]),
			"via": (r["via"] as Array).duplicate(),
			"goods": (r["goods"] as Array).duplicate(),
			"day": day,
			"weather": weather,
			"status": "delayed" if stormy else ("caution" if delay_ticks > 0 else "active"),
			"transit_ticks": int(r["base_delay_ticks"]) + delay_ticks,
		})
	return out


func serialize_state_json() -> String:
	var payload: Dictionary = {
		"schema_version": SCHEMA_VERSION,
		"estate_tier": _estate_tier,
		"current_day": _current_day,
		"current_weather": _current_weather,
		"merchant_vault_coins": _merchant_vault_coins,
		"tax_vault_coins": _tax_vault_coins,
		"freight_vault_coins": _freight_vault_coins,
		"job_seq": _job_seq,
		"dining_seq": _dining_seq,
		"trade_seq": _trade_seq,
		"cmd_seq": _cmd_seq,
		"tool_states": _tool_states.duplicate(true),
		"profession_xp": _profession_xp.duplicate(true),
		"active_food_buffs": _active_food_buffs.duplicate(true),
		"dining_command_index": _dining_command_index.duplicate(true),
		"dining_serving_index": _dining_serving_index.duplicate(true),
		"market_book": _market_book.duplicate(true),
		"regional_market_book": _regional_market_book.duplicate(true),
	}
	return JSON.stringify(payload)


func restore_state_json(json: String) -> bool:
	if json.strip_edges().is_empty():
		return false
	var parser := JSON.new()
	if parser.parse(json) != OK:
		return false
	var parsed: Variant = parser.data
	if not (parsed is Dictionary):
		return false
	var data: Dictionary = parsed as Dictionary
	if int(data.get("schema_version", -1)) != SCHEMA_VERSION:
		return false
	if not (data.get("market_book", null) is Dictionary):
		return false

	# Verify dual-index bijection (aligned with rust/seed_core/src/dining.rs)
	var cmd_idx: Dictionary = data.get("dining_command_index", {}) as Dictionary
	var srv_idx: Dictionary = data.get("dining_serving_index", {}) as Dictionary
	for ck: Variant in cmd_idx.keys():
		var rec: Dictionary = cmd_idx[ck] as Dictionary
		var sid: String = str(rec.get("serving_id", ""))
		if not srv_idx.has(sid):
			return false

	_estate_tier = clampi(int(data.get("estate_tier", 1)), 1, ESTATE_TIERS.size())
	_current_day = maxi(1, int(data.get("current_day", 1)))
	_current_weather = str(data.get("current_weather", "clear"))
	_merchant_vault_coins = int(data.get("merchant_vault_coins", 50000))
	_tax_vault_coins = int(data.get("tax_vault_coins", 0))
	_freight_vault_coins = int(data.get("freight_vault_coins", 0))
	_job_seq = int(data.get("job_seq", 0))
	_dining_seq = int(data.get("dining_seq", 0))
	_trade_seq = int(data.get("trade_seq", 0))
	_cmd_seq = int(data.get("cmd_seq", 0))

	if data.get("tool_states", null) is Dictionary:
		_tool_states = (data["tool_states"] as Dictionary).duplicate(true)
	if data.get("profession_xp", null) is Dictionary:
		_profession_xp = (data["profession_xp"] as Dictionary).duplicate(true)
		for cp_key: Variant in CANONICAL_PROFESSIONS.keys():
			if not _profession_xp.has(str(cp_key)):
				_profession_xp[str(cp_key)] = 0
	if data.get("active_food_buffs", null) is Dictionary:
		_active_food_buffs = (data["active_food_buffs"] as Dictionary).duplicate(true)
	_dining_command_index = cmd_idx.duplicate(true)
	_dining_serving_index = srv_idx.duplicate(true)
	_market_book = (data["market_book"] as Dictionary).duplicate(true)
	if data.get("regional_market_book", null) is Dictionary:
		_regional_market_book = (data["regional_market_book"] as Dictionary).duplicate(true)
	return true


func clear_stations() -> void:
	_clear_regional_stations()
	for stype_raw: Variant in _station_nodes.keys():
		var entry: Dictionary = _station_nodes[str(stype_raw)] as Dictionary
		var snode: Node3D = entry.get("node", null) as Node3D
		if snode != null and is_instance_valid(snode):
			if snode.get_parent() != null:
				snode.get_parent().remove_child(snode)
			snode.free()
	_station_nodes.clear()

	if _stations_root != null and is_instance_valid(_stations_root):
		if _stations_root.get_parent() == self:
			remove_child(_stations_root)
		_stations_root.free()
	_stations_root = null
	_shared_materials.clear()


func _clear_regional_stations() -> void:
	for rkey: Variant in _regional_station_nodes.keys():
		var entry: Dictionary = _regional_station_nodes[str(rkey)] as Dictionary
		var snode: Node3D = entry.get("node", null) as Node3D
		if snode != null and is_instance_valid(snode):
			if snode.get_parent() != null:
				snode.get_parent().remove_child(snode)
			snode.free()
	_regional_station_nodes.clear()


func get_resource_audit() -> Dictionary:
	return {
		"station_root_children": _stations_root.get_child_count() if (_stations_root != null and is_instance_valid(_stations_root)) else 0,
		"tracked_stations": _station_nodes.size(),
		"tracked_regional_stations": _regional_station_nodes.size(),
		"shared_materials": _shared_materials.size(),
	}


func _reset_ledgers() -> void:
	_tool_states = {
		STATION_FORGE: {"tool_id": "copperanvil_hammer", "durability": 120, "max_durability": 120, "wear_per_use": 4},
		STATION_ALCHEMY: {"tool_id": "clockwork_alembic", "durability": 100, "max_durability": 100, "wear_per_use": 2},
		STATION_COOKING: {"tool_id": "cast_iron_kettle", "durability": 100, "max_durability": 100, "wear_per_use": 1},
		STATION_MARKET: {"tool_id": "guild_abacus_ledger", "durability": 200, "max_durability": 200, "wear_per_use": 0},
	}
	_profession_xp = {
		"blacksmithing": 0,
		"alchemy": 0,
		"cooking": 0,
		"mercantile": 0,
	}
	for cp_key: Variant in CANONICAL_PROFESSIONS.keys():
		_profession_xp[str(cp_key)] = 0
	_active_food_buffs.clear()
	_dining_command_index.clear()
	_dining_serving_index.clear()
	_estate_tier = 1
	_current_day = 1
	_current_weather = "clear"
	_merchant_vault_coins = 50000
	_tax_vault_coins = 0
	_freight_vault_coins = 0
	_job_seq = 0
	_dining_seq = 0
	_trade_seq = 0
	_cmd_seq = 0

	_market_book.clear()
	for dist_id: String in TRADE_DISTRICTS:
		var dist_book: Dictionary = {}
		for raw_id: Variant in COMMODITY_CATALOG.keys():
			var item_id: String = str(raw_id)
			var cat: Dictionary = COMMODITY_CATALOG[item_id] as Dictionary
			var base_stock: int = int(cat["target_stock"])
			var dmul: float = float((cat["district_mul"] as Dictionary).get(dist_id, 1.0))
			var init_stock: int = maxi(4, int(round(float(base_stock) / dmul)))
			dist_book[item_id] = {
				"stock": init_stock,
				"target_stock": base_stock,
				"stock_rev": 1,
				"demand_units": 0,
				"supply_units": init_stock,
			}
		_market_book[dist_id] = dist_book

	_regional_market_book.clear()
	for site_key: Variant in REGIONAL_SETTLEMENT_HUBS.keys():
		var sid: String = str(site_key)
		var hub: Dictionary = REGIONAL_SETTLEMENT_HUBS[sid] as Dictionary
		var hmul: float = float(hub.get("price_mul", 1.0))
		var specs: Array = hub.get("specialty", []) as Array
		var sbook: Dictionary = {}
		for raw_id: Variant in COMMODITY_CATALOG.keys():
			var item_id: String = str(raw_id)
			var cat: Dictionary = COMMODITY_CATALOG[item_id] as Dictionary
			var base_stock: int = int(cat["target_stock"])
			var spec_boost: float = 1.35 if specs.has(item_id) else 1.0
			var init_stock: int = maxi(4, int(round(float(base_stock) * spec_boost / maxf(0.5, hmul))))
			sbook[item_id] = {
				"stock": init_stock,
				"target_stock": base_stock,
				"stock_rev": 1,
				"demand_units": 0,
				"supply_units": init_stock,
			}
		_regional_market_book[sid] = sbook
	_ensure_trophy_recipe_registry()


func _ensure_trophy_recipe_registry() -> void:
	if _trophy_catalog_loaded:
		return
	_trophy_catalog_loaded = true
	_trophy_recipes.clear()
	if not FileAccess.file_exists(TROPHY_CATALOG_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(TROPHY_CATALOG_PATH))
	if not (parsed is Dictionary):
		return
	var raw_recipes: Array = (parsed as Dictionary).get("recipes", []) as Array
	for raw_r: Variant in raw_recipes:
		if not (raw_r is Dictionary):
			continue
		var r: Dictionary = raw_r as Dictionary
		var rid: String = str(r.get("id", "")).strip_edges().to_lower()
		if rid.is_empty():
			continue
		var inputs_dict: Dictionary = {}
		for inp_v: Variant in (r.get("inputs", []) as Array):
			if inp_v is Dictionary:
				var ind: Dictionary = inp_v as Dictionary
				var iid: String = str(ind.get("item_id", "")).strip_edges()
				var iqty: int = int(ind.get("quantity", 1))
				if not iid.is_empty() and iqty > 0:
					inputs_dict[iid] = int(inputs_dict.get(iid, 0)) + iqty
		if inputs_dict.is_empty():
			continue
		var raw_station: String = str(r.get("station", "forge")).strip_edges().to_lower()
		var stype: String = STATION_COOKING if raw_station == "cooking" else STATION_FORGE
		var kind: String = str(r.get("kind", "weapon")).strip_edges().to_lower()
		var prof: String = "cooking" if kind == "dish" else ("tailoring" if kind == "armor" else "smithing")
		var output_d: Dictionary = r.get("output", {}) as Dictionary
		var out_item: String = str(output_d.get("item_id", r.get("asset_id", rid)))
		var out_qty: int = maxi(1, int(output_d.get("quantity", 1)))
		var eff_val: int = maxi(1, int(r.get("effect", 10)))
		var entry: Dictionary = {
			"recipe_id": rid,
			"station_type": stype,
			"profession": prof,
			"name_en": rid,
			"name_zh": str(r.get("name", rid)),
			"inputs": inputs_dict,
			"output_item": out_item,
			"output_qty": out_qty,
			"coin_fee": 0,
			"tool_wear": 2 if stype == STATION_FORGE else 1,
			"xp_reward": 24 + mini(36, eff_val / 2),
			"effect": {"trophy_effect_value": eff_val, "kind": kind, "asset_id": str(r.get("asset_id", out_item))},
			"source": "trophy_catalog_v1",
		}
		if kind == "dish":
			entry["food_buff"] = {
				"buff_id": "trophy_feast_" + rid,
				"label": "Trophy Feast +%d HP" % eff_val,
				"label_zh": "%s (+%d 生命)" % [str(r.get("name", rid)), eff_val],
				"runtime_status_id": "warm_meal",
				"stamina_bonus_pct": 15,
				"stamina_regen_mul": 1.18,
				"cold_resist_add": 10.0,
				"max_hp_bonus": float(eff_val),
				"hp_restore": float(eff_val),
				"duration_ticks": 720,
				"potency": 1.25,
			}
		_trophy_recipes[rid] = entry


func _ensure_root() -> void:
	if _stations_root == null or not is_instance_valid(_stations_root):
		_stations_root = Node3D.new()
		_stations_root.name = "WorldEconomyStations"
		add_child(_stations_root)


func _make_sculpted_station_block_mesh(size: Vector3, bevel: float = 0.04) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var b: float = clampf(bevel, 0.0, minf(hx, minf(hy, hz)) * 0.25)
	var tx: float = maxf(0.01, hx - b)
	var tz: float = maxf(0.01, hz - b)
	var c0 := Vector3(-hx, -hy, -hz)
	var c1 := Vector3(hx, -hy, -hz)
	var c2 := Vector3(hx, -hy, hz)
	var c3 := Vector3(-hx, -hy, hz)
	var t0 := Vector3(-tx, hy, -tz)
	var t1 := Vector3(tx, hy, -tz)
	var t2 := Vector3(tx, hy, tz)
	var t3 := Vector3(-tx, hy, tz)
	var q := func(a: Vector3, bp: Vector3, c: Vector3, d: Vector3) -> void:
		st.set_uv(Vector2(0.0, 0.0)); st.add_vertex(a)
		st.set_uv(Vector2(1.0, 0.0)); st.add_vertex(bp)
		st.set_uv(Vector2(1.0, 1.0)); st.add_vertex(c)
		st.set_uv(Vector2(0.0, 0.0)); st.add_vertex(a)
		st.set_uv(Vector2(1.0, 1.0)); st.add_vertex(c)
		st.set_uv(Vector2(0.0, 1.0)); st.add_vertex(d)
	q.call(t0, t1, t2, t3)
	q.call(c3, c2, c1, c0)
	q.call(c0, c1, t1, t0)
	q.call(c2, c3, t3, t2)
	q.call(c3, c0, t0, t3)
	q.call(c1, c2, t2, t1)
	st.generate_normals()
	return st.commit()


func _build_station_node(spec: Dictionary, world_pos: Vector3) -> Node3D:
	var stype: String = str(spec["station_type"])
	var root_n := Node3D.new()
	root_n.name = "Station_" + stype
	root_n.position = world_pos
	root_n.rotation_degrees = Vector3(0.0, float(spec["rot_y_deg"]), 0.0)

	var pri_mat: StandardMaterial3D = _get_or_create_material("st_pri_" + stype, spec["color_primary"] as Color, 0.78, 0.15)
	var acc_mat: StandardMaterial3D = _get_or_create_material("st_acc_" + stype, spec["color_accent"] as Color, 0.42, 0.55)
	var sz: Vector3 = spec["size"] as Vector3

	var base_mi := MeshInstance3D.new()
	base_mi.name = "StationBase"
	base_mi.mesh = _make_sculpted_station_block_mesh(Vector3(sz.x, sz.y * 0.65, sz.z), 0.04)
	base_mi.position = Vector3(0.0, sz.y * 0.325, 0.0)
	base_mi.material_override = pri_mat
	root_n.add_child(base_mi)

	var top_mi := MeshInstance3D.new()
	top_mi.name = "StationAccent"
	top_mi.mesh = _make_sculpted_station_block_mesh(Vector3(sz.x * 0.62, sz.y * 0.35, sz.z * 0.62), 0.03)
	top_mi.position = Vector3(0.0, sz.y * 0.82, 0.0)
	top_mi.material_override = acc_mat
	root_n.add_child(top_mi)

	if stype == STATION_COOKING or stype == STATION_FORGE:
		var glow := OmniLight3D.new()
		glow.name = "HearthGlow"
		glow.position = Vector3(0.0, sz.y + 0.35, 0.0)
		glow.light_color = Color(1.0, 0.55, 0.20, 1.0)
		glow.omni_range = 7.0
		glow.light_energy = 1.4
		root_n.add_child(glow)

	var label: String = str(spec["name_zh"])
	var hint: String = str(spec["hint"])
	root_n.set_meta("interactable_id", "station_" + stype)
	root_n.set_meta("interactable_kind", stype)
	root_n.set_meta("station_type", stype)
	root_n.set_meta("interactable_label", label)
	root_n.set_meta("interactable_hint", hint)

	var body := StaticBody3D.new()
	body.name = "StationCollider"
	body.set_meta("interactable_id", "station_" + stype)
	body.set_meta("interactable_kind", stype)
	body.set_meta("station_type", stype)
	body.set_meta("interactable_label", label)
	body.set_meta("interactable_hint", hint)
	var col := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = sz
	col.shape = bs
	col.position = Vector3(0.0, sz.y * 0.5, 0.0)
	body.add_child(col)
	root_n.add_child(body)

	return root_n


func _apply_food_buff_and_sync(
	recipe_id: String,
	buff_spec: Dictionary,
	tick_now: int,
	runtime_node: Object
) -> Dictionary:
	_dining_seq += 1
	var serving_id: String = "srv_%s_%05d" % [recipe_id, _dining_seq]
	var cmd_id_dining: String = "cmd_dining_%s_%05d" % [recipe_id, _dining_seq]
	var buff_id: String = str(buff_spec["buff_id"])
	var digest: String = _sha256_str("%s|%s|%s|%d" % [cmd_id_dining, serving_id, buff_id, tick_now])

	var dining_rec: Dictionary = {
		"command_id": cmd_id_dining,
		"serving_id": serving_id,
		"recipe_id": recipe_id,
		"buff_id": buff_id,
		"actor_id": "player",
		"shares": 1,
		"served_tick": tick_now,
		"payload_digest": digest,
	}
	# Atomic dual-index insert (aligned with rust/seed_core/src/dining.rs)
	_dining_command_index[cmd_id_dining] = dining_rec
	_dining_serving_index[serving_id] = {
		"serving_id": serving_id,
		"command_id": cmd_id_dining,
		"host_actor_id": "player",
		"total_shares": 1,
		"consumed_shares": {0: {"consumer_actor_id": "player", "consumed_tick": tick_now}},
		"served_tick": tick_now,
	}

	var active_entry: Dictionary = buff_spec.duplicate(true)
	active_entry["recipe_id"] = recipe_id
	active_entry["serving_id"] = serving_id
	active_entry["applied_tick"] = tick_now
	var dur_ticks: int = int(buff_spec.get("duration_ticks", 600))
	active_entry["duration_s"] = snappedf(float(dur_ticks) / 20.0, 0.1)
	active_entry["expires_tick"] = tick_now + dur_ticks
	_active_food_buffs[buff_id] = active_entry

	var dining_reply: Dictionary = _submit_runtime_command_explicit(
		runtime_node,
		cmd_id_dining,
		"record_dining",
		{
			"serving_id": serving_id,
			"source": STATION_COOKING,
			"payload_digest": digest,
			"applied_dish_count": 1,
		}
	)
	var status_reply: Dictionary = _submit_runtime_command(
		runtime_node,
		"apply_status",
		{
			"entity_id": 1,
			"status_id": str(buff_spec.get("runtime_status_id", "warm_meal")),
			"duration_ticks": int(buff_spec.get("duration_ticks", 600)),
			"potency": float(buff_spec.get("potency", 1.0)),
			"source_key": "dining:%s:%s" % [recipe_id, buff_id],
		}
	)

	return {
		"buff": active_entry,
		"dining_receipt": dining_rec,
		"dining_synced": bool(dining_reply.get("ok", false)),
		"status_synced": bool(status_reply.get("ok", false)),
	}


func _effective_tool_wear(rec: Dictionary) -> int:
	var tier_cfg: Dictionary = _get_estate_tier_cfg(_estate_tier)
	return maxi(1, int(rec["tool_wear"]) - int(tier_cfg["wear_discount"]))


func _check_recipe_requirements(rec: Dictionary, inventory: Dictionary, coins: int) -> Dictionary:
	var coin_fee: int = int(rec.get("coin_fee", 0))
	if coins < coin_fee:
		return {
			"ok": false,
			"reason": "insufficient_funds",
			"missing": {"coins": coin_fee - coins},
			"resolved_deductions": {},
		}
	var inputs: Dictionary = rec["inputs"] as Dictionary
	var missing: Dictionary = {}
	var resolved: Dictionary = {}
	for raw_k: Variant in inputs.keys():
		var req_item: String = str(raw_k)
		var req_qty: int = int(inputs[raw_k])
		var inv_k: String = _find_inventory_key(inventory, req_item)
		var have: int = int(inventory.get(inv_k, 0))
		if have < req_qty:
			missing[req_item] = req_qty - have
		else:
			resolved[inv_k] = int(resolved.get(inv_k, 0)) + req_qty
	if not missing.is_empty():
		return {
			"ok": false,
			"reason": "insufficient_ingredients",
			"missing": missing,
			"resolved_deductions": {},
		}
	return {"ok": true, "reason": "", "missing": {}, "resolved_deductions": resolved}


func _quote_item_in_district(item_id: String, district_id: String, day: int, weather: String) -> Dictionary:
	var cat: Dictionary = COMMODITY_CATALOG[item_id] as Dictionary
	var slot: Dictionary = _get_market_slot(district_id, item_id)
	var base_p: float = float(cat["base_price"])
	var min_p: int = int(cat["min_price"])
	var max_p: int = int(cat["max_price"])
	var dist_mul: float = float((cat["district_mul"] as Dictionary).get(district_id, 1.0))

	# Deterministic supply scarcity multiplier (aligned with rust/seed_core/src/economy.rs)
	var target_stock: float = maxf(float(slot.get("target_stock", 20)), 1.0)
	var cur_stock: float = float(slot.get("stock", 0))
	var stock_ratio: float = clampf(cur_stock / target_stock, 0.0, 2.0)
	var scarcity_mul: float = 1.0 + (1.0 - stock_ratio) * 0.35 if stock_ratio < 1.0 else maxf(0.84, 1.0 - (stock_ratio - 1.0) * 0.14)

	# Deterministic day trade-cycle wave + weather trade-route disruption
	var phase: float = float(day) * 0.95 + float(absi(item_id.hash()) % 11) * 0.55 + float(TRADE_DISTRICTS.find(district_id)) * 0.45
	var day_mul: float = 1.0 + sin(phase) * 0.11
	var wx_info: Dictionary = _weather_route_shift(item_id, district_id, weather)
	var wx_mul: float = float(wx_info["price_mul"])

	var raw_buy: float = base_p * dist_mul * scarcity_mul * day_mul * wx_mul
	var buy_price: int = clampi(int(round(raw_buy)), maxi(min_p, 2), max_p)

	# Bid-ask spread guarantees sell_price < buy_price (zero wash-trade arbitrage!)
	var spread_disc: int = maxi(1, int(ceil(float(buy_price * BUYBACK_SPREAD_BPS) / float(BPS_DENOMINATOR))))
	var sell_price: int = maxi(1, mini(buy_price - 1, buy_price - spread_disc))
	var freight_fee: int = int(cat["freight"]) + int(wx_info["extra_freight"])

	return {
		"district_id": district_id,
		"buy_price": buy_price,
		"sell_price": sell_price,
		"stock": int(slot["stock"]),
		"stock_rev": int(slot["stock_rev"]),
		"demand_ratio": snapped(dist_mul * scarcity_mul * day_mul * wx_mul, 0.001),
		"freight_fee": freight_fee,
		"route_status": str(wx_info["route_status"]),
		"weather_delay_ticks": int(wx_info["delay_ticks"]),
	}


func _weather_route_shift(item_id: String, district_id: String, weather: String) -> Dictionary:
	var cat_name: String = str((COMMODITY_CATALOG[item_id] as Dictionary)["category"])
	match weather:
		"storm", "ash_storm":
			var is_maritime: bool = district_id == "harbor_quay"
			var mul: float = 1.24 if (is_maritime or item_id in ["flour", "timber", "pelts"]) else 1.12
			return {
				"price_mul": mul,
				"extra_freight": 2 if is_maritime else 1,
				"route_status": "storm_delayed",
				"delay_ticks": 2400 if is_maritime else 1200,
			}
		"rain":
			var mul_r: float = 0.92 if (district_id == "hydro_mill" and item_id == "flour") else (1.10 if cat_name in ["provision", "trade_good"] else 1.03)
			return {
				"price_mul": mul_r,
				"extra_freight": 1 if cat_name in ["provision", "trade_good"] else 0,
				"route_status": "hydro_surplus" if (district_id == "hydro_mill" and item_id == "flour") else "wet_roads",
				"delay_ticks": 600,
			}
		"snow", "blizzard":
			var mul_s: float = 1.22 if item_id in ["timber", "venison", "flour", "frost_crystals"] else 1.08
			return {
				"price_mul": mul_s,
				"extra_freight": 2,
				"route_status": "winter_pass_slow",
				"delay_ticks": 1800,
			}
		_:
			return {
				"price_mul": 1.0,
				"extra_freight": 0,
				"route_status": "clear_transit",
				"delay_ticks": 0,
			}


func _build_trade_route_status(day: int, weather: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var stormy: bool = weather in ["storm", "ash_storm", "blizzard"]
	for r: Dictionary in TRADE_ROUTES:
		var delay_ticks: int = int(r["storm_delay_ticks"]) if stormy else (int(r["storm_delay_ticks"]) / 3 if weather == "rain" else 0)
		out.append({
			"route_id": str(r["route_id"]),
			"from_district": str(r["from"]),
			"to_district": str(r["to"]),
			"goods": (r["goods"] as Array).duplicate(),
			"day": day,
			"weather": weather,
			"status": "delayed" if stormy else ("caution" if delay_ticks > 0 else "active"),
			"transit_ticks": int(r["base_delay_ticks"]) + delay_ticks,
			"weather_delay_ticks": delay_ticks,
		})
	return out


func _get_market_slot(district_id: String, item_id: String) -> Dictionary:
	var dbook: Dictionary = _market_book.get(district_id, {}) as Dictionary
	if dbook.has(item_id):
		return dbook[item_id] as Dictionary
	return {"stock": 10, "target_stock": 20, "stock_rev": 1, "demand_units": 0, "supply_units": 10}


func _set_market_slot(district_id: String, item_id: String, slot: Dictionary) -> void:
	if not _market_book.has(district_id):
		_market_book[district_id] = {}
	var dbook: Dictionary = _market_book[district_id] as Dictionary
	dbook[item_id] = slot
	_market_book[district_id] = dbook


func _get_regional_slot(site_id: String, item_id: String) -> Dictionary:
	var sbook: Dictionary = _regional_market_book.get(site_id, {}) as Dictionary
	if sbook.has(item_id):
		return sbook[item_id] as Dictionary
	return {"stock": 12, "target_stock": 20, "stock_rev": 1, "demand_units": 0, "supply_units": 12}


func _set_regional_slot(site_id: String, item_id: String, slot: Dictionary) -> void:
	if not _regional_market_book.has(site_id):
		_regional_market_book[site_id] = {}
	var sbook: Dictionary = _regional_market_book[site_id] as Dictionary
	sbook[item_id] = slot
	_regional_market_book[site_id] = sbook


func _quote_item_in_settlement(item_id: String, site_id: String, day: int, weather: String) -> Dictionary:
	var cat: Dictionary = COMMODITY_CATALOG[item_id] as Dictionary
	var hub: Dictionary = REGIONAL_SETTLEMENT_HUBS.get(site_id, REGIONAL_SETTLEMENT_HUBS["pilot_port_hydro_megacity"]) as Dictionary
	var slot: Dictionary = _get_regional_slot(site_id, item_id)
	var base_p: float = float(cat["base_price"])
	var min_p: int = int(cat["min_price"])
	var max_p: int = int(cat["max_price"])
	var specs: Array = hub.get("specialty", []) as Array
	var hub_mul: float = float(hub.get("price_mul", 1.0)) * (0.86 if specs.has(item_id) else 1.04)
	var target_stock: float = maxf(float(slot.get("target_stock", 20)), 1.0)
	var cur_stock: float = float(slot.get("stock", 0))
	var stock_ratio: float = clampf(cur_stock / target_stock, 0.0, 2.0)
	var scarcity_mul: float = 1.0 + (1.0 - stock_ratio) * 0.35 if stock_ratio < 1.0 else maxf(0.84, 1.0 - (stock_ratio - 1.0) * 0.14)
	var phase: float = float(day) * 0.85 + float(absi((site_id + ":" + item_id).hash()) % 17) * 0.41
	var day_mul: float = 1.0 + sin(phase) * 0.10
	var wx_info: Dictionary = _weather_route_shift(item_id, "harbor_quay" if site_id == "pilot_port_hydro_megacity" else "market_plaza", weather)
	var wx_mul: float = float(wx_info["price_mul"])
	var raw_buy: float = base_p * hub_mul * scarcity_mul * day_mul * wx_mul
	var buy_price: int = clampi(int(round(raw_buy)), maxi(min_p, 2), max_p)
	var spread_disc: int = maxi(1, int(ceil(float(buy_price * BUYBACK_SPREAD_BPS) / float(BPS_DENOMINATOR))))
	var sell_price: int = maxi(1, mini(buy_price - 1, buy_price - spread_disc))
	var hub_pos: Vector3 = hub.get("pos", Vector3.ZERO) as Vector3
	var dist_freight: int = clampi(int(round(hub_pos.distance_to(Vector3(0.0, 34.0, -520.0)) / 3000.0)), 0, 4)
	return {
		"site_id": site_id,
		"buy_price": buy_price,
		"sell_price": sell_price,
		"stock": int(slot["stock"]),
		"stock_rev": int(slot["stock_rev"]),
		"demand_ratio": snapped(hub_mul * scarcity_mul * day_mul * wx_mul, 0.001),
		"freight_fee": int(cat["freight"]) + int(wx_info["extra_freight"]) + dist_freight,
		"route_status": str(wx_info["route_status"]),
	}


func _get_estate_tier_cfg(tier: int) -> Dictionary:
	var idx: int = clampi(tier - 1, 0, ESTATE_TIERS.size() - 1)
	return ESTATE_TIERS[idx]


func _get_effective_tax_bps() -> int:
	var cfg: Dictionary = _get_estate_tier_cfg(_estate_tier)
	return maxi(100, BASE_TAX_BPS - int(cfg["tax_discount_bps"]))


func _normalize_station_type(raw_type: String) -> String:
	match raw_type.strip_edges().to_lower():
		"forge", "anvil", "blacksmith", "blacksmithing", STATION_FORGE:
			return STATION_FORGE
		"alchemy", "workbench", "alchemical", STATION_ALCHEMY:
			return STATION_ALCHEMY
		"cooking", "hearth", "dining", "kitchen", STATION_COOKING:
			return STATION_COOKING
		"market", "trade", "ledger", "shop", "shop_counter", "estate", STATION_MARKET:
			return STATION_MARKET
		_:
			return raw_type.strip_edges().to_lower()


func _find_inventory_key(inventory: Dictionary, item_id: String) -> String:
	if inventory.has(item_id) and int(inventory[item_id]) > 0:
		return item_id
	if INGREDIENT_ALIASES.has(item_id):
		for alt: Variant in (INGREDIENT_ALIASES[item_id] as Array):
			var ak: String = str(alt)
			if inventory.has(ak) and int(inventory[ak]) > 0:
				return ak
	return item_id


func _get_or_create_material(key: String, color: Color, roughness: float, metallic: float) -> StandardMaterial3D:
	if _shared_materials.has(key):
		return _shared_materials[key] as StandardMaterial3D
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = metallic
	_shared_materials[key] = mat
	return mat


func _query_runtime_tick(runtime_node: Object) -> int:
	if runtime_node != null and is_instance_valid(runtime_node) and runtime_node.has_method("get_tick"):
		return int(runtime_node.call("get_tick"))
	return _job_seq + _dining_seq + _trade_seq


func _submit_runtime_command(runtime_node: Object, kind: String, body: Dictionary) -> Dictionary:
	_cmd_seq += 1
	var cmd_id: String = "b8_econ_%06d_%s" % [_cmd_seq, kind]
	return _submit_runtime_command_explicit(runtime_node, cmd_id, kind, body)


func _submit_runtime_command_explicit(
	runtime_node: Object,
	cmd_id: String,
	kind: String,
	body: Dictionary
) -> Dictionary:
	if runtime_node == null or not is_instance_valid(runtime_node):
		return {}
	var payload_str: String = JSON.stringify({"kind": kind, "body": body})
	if runtime_node.has_method("submit_command_with_id"):
		var raw: Variant = runtime_node.call("submit_command_with_id", cmd_id, payload_str)
		if raw is Dictionary:
			return raw as Dictionary
		if raw is String:
			var parsed: Variant = JSON.parse_string(raw as String)
			if parsed is Dictionary:
				return parsed as Dictionary
	elif runtime_node.has_method("dispatch_command_json"):
		var raw_j: Variant = runtime_node.call("dispatch_command_json", payload_str)
		if raw_j is String:
			var pj: Variant = JSON.parse_string(raw_j as String)
			if pj is Dictionary:
				return pj as Dictionary
	return {"ok": false, "reason": "unsupported_runtime_bridge"}


func _sha256_str(text: String) -> String:
	var bytes: PackedByteArray = text.to_utf8_buffer()
	if bytes.is_empty():
		return "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(bytes)
	return ctx.finish().hex_encode()


func _parse_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", fallback.x)), float(d.get("y", fallback.y)), float(d.get("z", fallback.z)))
	return fallback
