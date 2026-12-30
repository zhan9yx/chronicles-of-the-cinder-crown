class_name SeedLivingSocietyV2
extends Node3D

## Expanded Living Society Runtime v2 (WP-V02-G).
## Scales the Capital and Outer Wilds population from 7 to 26 living named NPCs
## across all 6 districts (hydro_mill, harbor_quay, market_plaza, guild_terrace,
## citadel_crown, wilds_camp), including:
## - Guild clerks, harbor dockworkers, market stall merchants, blacksmith/alchemist/
##   baker apprentices, patrolling city guards, traveling merchant caravans moving
##   between Outer Wilds and Market Square, tavern patrons, and scholars.
## - 24-hour 5-shift daily schedules with automatic rain/ash-storm shelter seeking.
## - Hop-attenuated rumor gossip propagation deduplicated by (origin, event).
## - 4 faction reputation pools directly affecting dynamic supply/demand pricing
##   and context-aware deterministic dialogue.
## - Optional untyped Rust SeedSubsystemHubNode synchronization (zero static
##   Seed*Node type annotations) and atomic F5/F9 export_state / import_state.

signal npc_interacted(npc_id: String, dialogue: Dictionary)
signal caravan_arrived(caravan_id: String, destination_district: String, trip_count: int)
signal regional_caravan_disrupted(corridor_id: String, reason: String, region_id: String)
signal rumor_propagated(from_npc: String, to_npc: String, event_id: String, confidence: float)
signal market_prices_updated(quotes: Dictionary)

const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")

const SCHEMA_VERSION: int = 2
const RUMOR_HOP_DECAY: float = 0.75
const RUMOR_MIN_CONFIDENCE: float = 0.05
const RUMOR_MAX_HOPS: int = 8

const DISTRICTS: Array[String] = [
	"hydro_mill",
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"citadel_crown",
	"wilds_camp",
]

const DISTRICT_ANCHORS: Dictionary = {
	"hydro_mill": Vector3(-300.0, 34.0, -490.0),
	"harbor_quay": Vector3(-198.0, 2.0, -184.0),
	"market_plaza": Vector3(68.0, 12.0, -438.0),
	"guild_terrace": Vector3(-14.0, 42.0, -642.0),
	"citadel_crown": Vector3(342.0, 136.0, -1068.0),
	"wilds_camp": Vector3(-740.0, 34.0, -620.0),
}

const SHELTER_ANCHORS: Dictionary = {
	"hydro_mill": Vector3(-290.0, 34.0, -502.0),
	"harbor_quay": Vector3(-198.0, 2.0, -186.0),
	"market_plaza": Vector3(54.0, 12.0, -428.0),
	"guild_terrace": Vector3(-24.0, 42.0, -638.0),
	"citadel_crown": Vector3(342.0, 136.0, -1096.0),
	"wilds_camp": Vector3(-732.0, 34.0, -616.0),
}

const TAVERN_ANCHORS: Dictionary = {
	"hydro_mill": Vector3(48.0, 12.0, -424.0),
	"harbor_quay": Vector3(52.0, 12.0, -420.0),
	"market_plaza": Vector3(46.0, 12.0, -426.0),
	"guild_terrace": Vector3(44.0, 12.0, -422.0),
	"citadel_crown": Vector3(-40.0, 86.0, -960.0),
	"wilds_camp": Vector3(-736.0, 34.0, -622.0),
}

const CARAVAN_WAYPOINTS: Array[Vector3] = [
	Vector3(-740.0, 34.0, -620.0), # wilds_camp
	Vector3(-520.0, 34.0, -555.0), # west_gate_road
	Vector3(-304.0, 34.0, -490.0), # hydro_mill
	Vector3(-110.0, 22.0, -465.0), # lower_bridge
	Vector3(68.0, 12.0, -440.0),   # market_plaza
]

const FACTION_DEFAULTS: Dictionary = {
	"iron_anvil_guild": {"name_zh": "铁砧匠会", "name_en": "Iron Anvil Guild", "standing": 12},
	"harbor_merchants": {"name_zh": "港湾商会", "name_en": "Harbor Merchant League", "standing": 10},
	"morningstar_guild": {"name_zh": "晨星公会", "name_en": "Morningstar Guild", "standing": 15},
	"cinder_garrison": {"name_zh": "烬冠卫戍", "name_en": "Cinder Crown Garrison", "standing": 10},
}

const BASE_COMMODITIES: Dictionary = {
	"flour_sacks": {"name_zh": "水磨麦粉", "base_price": 60, "supply": 48, "demand": 22},
	"iron_ingots": {"name_zh": "精炼铁锭", "base_price": 140, "supply": 30, "demand": 20},
	"harbor_spices": {"name_zh": "灰港香料", "base_price": 210, "supply": 24, "demand": 18},
	"wild_herbs": {"name_zh": "荒野草药", "base_price": 95, "supply": 36, "demand": 24},
	"fir_timber": {"name_zh": "冷杉木材", "base_price": 75, "supply": 40, "demand": 20},
	"hearth_bread": {"name_zh": "暖炉麦包", "base_price": 45, "supply": 52, "demand": 28},
}

const NPC_ROSTER_SPECS: Array[Dictionary] = [
	# --- 1. hydro_mill (4) ---
	{
		"npc_id": "npc_blacksmith_bren", "name_zh": "铜砧铁匠布伦", "name_en": "Bren the Smith",
		"role": "blacksmith", "archetype": "artisan", "district": "hydro_mill",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-284.0, 34.0, -493.5), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "炉火正旺，刚出炉的铁锭正等水车淬火。",
	},
	{
		"npc_id": "npc_mill_overseer_tomas", "name_zh": "磨坊总监托马斯", "name_en": "Overseer Tomas",
		"role": "mill_overseer", "archetype": "engineer", "district": "hydro_mill",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_clockwork_rock_gnome",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-312.0, 34.0, -479.0), "is_guard": false, "is_caravan": false,
		"trade_item": "flour_sacks", "greeting_zh": "西峡谷引水渠水头充沛，九米水轮转矩稳得很。",
	},
	{
		"npc_id": "npc_forge_apprentice_kale", "name_zh": "锻炉学徒凯尔", "name_en": "Forge Apprentice Kale",
		"role": "blacksmith_apprentice", "archetype": "apprentice", "district": "hydro_mill",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-280.0, 34.0, -496.5), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "布伦师傅让我盯紧风箱火候和淬火油温。",
	},
	{
		"npc_id": "npc_aqueduct_keeper_vera", "name_zh": "引水守闸人薇拉", "name_en": "Aqueduct Keeper Vera",
		"role": "aqueduct_keeper", "archetype": "engineer", "district": "hydro_mill",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-320.0, 34.0, -488.0), "is_guard": false, "is_caravan": false,
		"trade_item": "flour_sacks", "greeting_zh": "每次暴雨前我都要先校准高位水闸泄洪量。",
	},
	# --- 2. harbor_quay (5) ---
	{
		"npc_id": "npc_harbor_merchant_selene", "name_zh": "灰港海商塞琳", "name_en": "Merchant Selene",
		"role": "harbor_merchant", "archetype": "merchant", "district": "harbor_quay",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-194.0, 2.0, -178.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "刚过双拱海门的商船带来了新鲜香料与海货。",
	},
	{
		"npc_id": "npc_guard_harbor_01", "name_zh": "灰港巡守卡斯", "name_en": "Harbor Guard Cass",
		"role": "city_guard", "archetype": "guard", "district": "harbor_quay",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_ironthorn_half_orc",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(-222.0, 2.0, -190.0), "is_guard": true, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "码头夜间照常执勤，货箱查验通行无阻。",
	},
	{
		"npc_id": "npc_dockworker_bram", "name_zh": "码头搬运工布拉姆", "name_en": "Dockworker Bram",
		"role": "harbor_dockworker", "archetype": "dockworker", "district": "harbor_quay",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_ironthorn_half_orc",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-184.0, 2.0, -172.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "趁退潮前把香料箱全部吊上税关栈桥！",
	},
	{
		"npc_id": "npc_dockworker_ivo", "name_zh": "缆绳手伊沃", "name_en": "Dockworker Ivo",
		"role": "harbor_dockworker", "archetype": "dockworker", "district": "harbor_quay",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-176.0, 2.0, -168.0), "is_guard": false, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "西船闸刚放行两艘平底货船，绳索绷得直响。",
	},
	{
		"npc_id": "npc_customs_clerk_noel", "name_zh": "税关书记诺埃尔", "name_en": "Customs Clerk Noel",
		"role": "guild_clerk", "archetype": "clerk", "district": "harbor_quay",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-208.0, 2.0, -184.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "每一笔进港货单都要核对商路税票。",
	},
	# --- 3. market_plaza (6) ---
	{
		"npc_id": "npc_guard_market_02", "name_zh": "市集巡守林", "name_en": "Market Guard Lin",
		"role": "city_guard", "archetype": "guard", "district": "market_plaza",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(60.0, 12.0, -432.0), "is_guard": true, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "下城集市人潮涌动，若遇扒窃随时呼救。",
	},
	{
		"npc_id": "npc_market_broker_mira", "name_zh": "集市摊主米拉", "name_en": "Market Merchant Mira",
		"role": "market_merchant", "archetype": "merchant", "district": "market_plaza",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(72.0, 12.0, -444.0), "is_guard": false, "is_caravan": false,
		"trade_item": "flour_sacks", "greeting_zh": "今日商队刚卸新货，集市粮价实惠得很！",
	},
	{
		"npc_id": "npc_baker_marta", "name_zh": "暖炉烘焙师玛塔", "name_en": "Baker Marta",
		"role": "baker", "archetype": "artisan", "district": "market_plaza",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(50.0, 12.0, -418.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "刚出窑的热麦包，配一碗肉汤最解疲乏。",
	},
	{
		"npc_id": "npc_baker_apprentice_pip", "name_zh": "面坊学徒皮普", "name_en": "Baker Apprentice Pip",
		"role": "baker_apprentice", "archetype": "apprentice", "district": "market_plaza",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(54.0, 12.0, -415.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "今天揉了三十袋水磨面粉，胳膊都酸啦！",
	},
	{
		"npc_id": "npc_tavern_patron_garrick", "name_zh": "酒馆熟客加里克", "name_en": "Tavern Patron Garrick",
		"role": "tavern_patron", "archetype": "patron", "district": "market_plaza",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(46.0, 12.0, -426.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "听商队说西门外荒野昨夜有狼嚎，来杯麦酒细说。",
	},
	{
		"npc_id": "npc_cloth_peddler_sena", "name_zh": "织物摊主塞娜", "name_en": "Stall Merchant Sena",
		"role": "market_merchant", "archetype": "merchant", "district": "market_plaza",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_dawn_aasimar",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(82.0, 12.0, -436.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "防雨披风与染布刚补齐，下雨天最紧俏。",
	},
	# --- 4. guild_terrace (4) ---
	{
		"npc_id": "npc_guild_master_aldric", "name_zh": "行会大掌柜奥德里克", "name_en": "Guild Master Aldric",
		"role": "guild_master", "archetype": "guild_leader", "district": "guild_terrace",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-10.0, 42.0, -634.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "晨星行会悬赏榜已更新，副职业进修也在火热招募。",
	},
	{
		"npc_id": "npc_guild_clerk_finn", "name_zh": "行会文书芬恩", "name_en": "Guild Clerk Finn",
		"role": "guild_clerk", "archetype": "clerk", "district": "guild_terrace",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_clockwork_rock_gnome",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-18.0, 42.0, -640.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "冒险者委任契约与商路补贴都在我这里登记。",
	},
	{
		"npc_id": "npc_alchemist_lyra", "name_zh": "发条炼金师莱拉", "name_en": "Alchemist Lyra",
		"role": "alchemist", "archetype": "artisan", "district": "guild_terrace",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_dawn_aasimar",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-24.0, 42.0, -650.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "潮湿配合雷电与冰霜会产生剧烈炼金链式反应。",
	},
	{
		"npc_id": "npc_alchemist_apprentice_tamsin", "name_zh": "炼金学徒塔姆辛", "name_en": "Alchemist Apprentice Tamsin",
		"role": "alchemist_apprentice", "archetype": "apprentice", "district": "guild_terrace",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_clockwork_rock_gnome",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-20.0, 42.0, -654.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "小心那瓶火油试剂，沾到火星就会瞬间爆燃！",
	},
	# --- 5. citadel_crown (4) ---
	{
		"npc_id": "npc_guard_citadel_03", "name_zh": "高城卫戍雷恩", "name_en": "Citadel Guard Raine",
		"role": "city_guard", "archetype": "guard", "district": "citadel_crown",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_dawn_aasimar",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(334.0, 136.0, -1080.0), "is_guard": true, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "风冠台地风势强劲，卫戍队日夜换防绝不懈怠。",
	},
	{
		"npc_id": "npc_scholar_corvus", "name_zh": "星穹学者科沃斯", "name_en": "Scholar Corvus",
		"role": "scholar", "archetype": "scholar", "district": "citadel_crown",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_dawn_aasimar",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(350.0, 136.0, -1068.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "我正记录魔物真名授名与进化谱系的对应规律。",
	},
	{
		"npc_id": "npc_archivist_seraphina", "name_zh": "秘录馆长塞拉菲娜", "name_en": "Scholar Seraphina",
		"role": "scholar", "archetype": "scholar", "district": "citadel_crown",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_ms_garment_suncrest_chancellor_surcoat", "wearable_slot": "torso",
		"home_pos": Vector3(340.0, 136.0, -1060.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "上城议政穹顶保存着六大城区的古籍与地形图谱。",
	},
	{
		"npc_id": "npc_tavern_patron_doran", "name_zh": "上城旅人多兰", "name_en": "Upper Inn Patron Doran",
		"role": "tavern_patron", "archetype": "patron", "district": "citadel_crown",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-38.0, 86.0, -958.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "爬完大阶梯来上城暖炉歇口气，顺便打听前线军情。",
	},
	# --- 6. wilds_camp & Traveling Merchant Caravan (3) ---
	{
		"npc_id": "npc_caravan_master_orrin", "name_zh": "商队领队奥林", "name_en": "Caravan Master Orrin",
		"role": "caravan_merchant", "archetype": "caravan", "district": "wilds_camp",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-736.0, 34.0, -616.0), "is_guard": false, "is_caravan": true,
		"trade_item": "fir_timber", "greeting_zh": "我们的商队往返城外冷杉荒野与下城集市，满载木材和草药！",
	},
	{
		"npc_id": "npc_caravan_guard_talia", "name_zh": "商队护卫塔莉娅", "name_en": "Caravan Guard Talia",
		"role": "caravan_guard", "archetype": "caravan", "district": "wilds_camp",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_ironthorn_half_orc",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(-744.0, 34.0, -624.0), "is_guard": true, "is_caravan": true,
		"trade_item": "wild_herbs", "greeting_zh": "护送商队穿越哥布林出没的西门商道可不能掉以轻心。",
	},
	{
		"npc_id": "npc_wilds_ranger_kestrel", "name_zh": "荒野游侠红隼", "name_en": "Wilds Ranger Kestrel",
		"role": "wilds_ranger", "archetype": "ranger", "district": "wilds_camp",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(-728.0, 34.0, -610.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "前方的赤砂遗迹有精英怪与头领盘踞，务必做好元素搭配。",
	},
]

## Canonical 5 Capitals + 9 Anchored Towns across the 315 km^2 continent
## (1:1 coordinates and road connectivity with world_atlas_v1.json & SeedSettlementNode).
const WORLD_SETTLEMENT_SPECS: Array[Dictionary] = [
	{
		"id": "pilot_port_hydro_megacity", "name_zh": "灰帆港", "kind": "capital",
		"pos": Vector3(0.0, 34.0, -520.0), "radius_m": 720.0, "biome_id": "coastal_bay",
		"culture_id": "freeport", "faction_id": "harbor_merchants", "staple": "flour_sacks",
		"produces": ["flour_sacks", "harbor_spices", "hearth_bread"],
		"neighbors": ["town_caravan_crossing", "town_mistfen"],
		"aliases": ["market_plaza", "harbor_quay", "hydro_mill", "guild_terrace", "citadel_crown", "wilds_camp"],
	},
	{
		"id": "capital_morningstar_dawncrest", "name_zh": "晨辉城", "kind": "capital",
		"pos": Vector3(4020.0, 18.0, 880.0), "radius_m": 238.0, "biome_id": "wildflower_meadow",
		"culture_id": "morningstar", "faction_id": "morningstar_guild", "staple": "grain",
		"produces": ["grain", "flour_sacks", "hearth_bread"],
		"neighbors": ["town_mistfen"],
	},
	{
		"id": "capital_emeraldbough_whitebirch", "name_zh": "白桦城", "kind": "capital",
		"pos": Vector3(4360.0, 52.0, -2020.0), "radius_m": 204.0, "biome_id": "whispering_forest",
		"culture_id": "emerald_bough", "faction_id": "morningstar_guild", "staple": "wild_herbs",
		"produces": ["wild_herbs", "fir_timber", "healing_draught"],
		"neighbors": ["town_oak_ring", "town_eastmere"],
	},
	{
		"id": "capital_copperanvil_ironvein", "name_zh": "铁脉城", "kind": "capital",
		"pos": Vector3(-4370.0, 128.0, -1790.0), "radius_m": 220.0, "biome_id": "terracotta_canyon",
		"culture_id": "copperanvil", "faction_id": "iron_anvil_guild", "staple": "iron_ingots",
		"produces": ["ore", "iron_ingots"],
		"neighbors": ["town_silver_claim", "town_copper_springs"],
	},
	{
		"id": "capital_ironthorn_frostgate", "name_zh": "霜关城", "kind": "capital",
		"pos": Vector3(-950.0, 208.0, -5440.0), "radius_m": 224.0, "biome_id": "alpine_snowpeak",
		"culture_id": "ironthorn", "faction_id": "cinder_garrison", "staple": "iron_ingots",
		"produces": ["iron_ingots", "fir_timber"],
		"neighbors": ["town_observatory", "town_white_horn"],
	},
	{
		"id": "town_caravan_crossing", "name_zh": "风帆驿镇", "kind": "town",
		"pos": Vector3(-1660.0, 32.0, -590.0), "radius_m": 112.0, "biome_id": "wildflower_meadow",
		"culture_id": "freeport", "faction_id": "harbor_merchants", "staple": "flour_sacks",
		"produces": ["flour_sacks", "hearth_bread"],
		"neighbors": ["wilds_camp", "market_plaza", "town_silver_claim"],
	},
	{
		"id": "town_silver_claim", "name_zh": "青纹银镇", "kind": "town",
		"pos": Vector3(-3030.0, 76.0, -1060.0), "radius_m": 126.0, "biome_id": "terracotta_canyon",
		"culture_id": "copperanvil", "faction_id": "iron_anvil_guild", "staple": "ore",
		"produces": ["ore", "iron_ingots"],
		"neighbors": ["town_caravan_crossing", "capital_copperanvil_ironvein", "town_steppe"],
	},
	{
		"id": "town_steppe", "name_zh": "苍风集", "kind": "town",
		"pos": Vector3(-3200.0, 112.0, -2600.0), "radius_m": 124.0, "biome_id": "highland_steppe",
		"culture_id": "steppe_nomad", "faction_id": "harbor_merchants", "staple": "harbor_spices",
		"produces": ["wild_herbs", "harbor_spices"],
		"neighbors": ["town_silver_claim", "town_observatory"],
	},
	{
		"id": "town_observatory", "name_zh": "云顶镇", "kind": "town",
		"pos": Vector3(-2670.0, 178.0, -4090.0), "radius_m": 108.0, "biome_id": "alpine_snowpeak",
		"culture_id": "ironthorn", "faction_id": "morningstar_guild", "staple": "wild_herbs",
		"produces": ["wild_herbs", "healing_draught"],
		"neighbors": ["town_steppe", "capital_ironthorn_frostgate"],
	},
	{
		"id": "town_mistfen", "name_zh": "雾泽寨", "kind": "town",
		"pos": Vector3(1580.0, 14.0, -515.0), "radius_m": 108.0, "biome_id": "marsh_fen",
		"culture_id": "mistfen", "faction_id": "morningstar_guild", "staple": "wild_herbs",
		"produces": ["wild_herbs", "healing_draught"],
		"neighbors": ["market_plaza", "town_oak_ring", "capital_morningstar_dawncrest"],
	},
	{
		"id": "town_oak_ring", "name_zh": "古橡镇", "kind": "town",
		"pos": Vector3(2960.0, 36.0, -1360.0), "radius_m": 118.0, "biome_id": "whispering_forest",
		"culture_id": "emerald_bough", "faction_id": "morningstar_guild", "staple": "fir_timber",
		"produces": ["fir_timber", "wild_herbs"],
		"neighbors": ["town_mistfen", "capital_emeraldbough_whitebirch"],
	},
	{
		"id": "town_copper_springs", "name_zh": "铜泉关", "kind": "town",
		"pos": Vector3(-8020.0, 145.0, -3780.0), "radius_m": 112.0, "biome_id": "terracotta_canyon",
		"culture_id": "copperanvil", "faction_id": "iron_anvil_guild", "staple": "ore",
		"produces": ["ore", "iron_ingots"],
		"neighbors": ["capital_copperanvil_ironvein"],
	},
	{
		"id": "town_white_horn", "name_zh": "白角哨镇", "kind": "town",
		"pos": Vector3(-3150.0, 264.0, -10500.0), "radius_m": 112.0, "biome_id": "alpine_snowpeak",
		"culture_id": "ironthorn", "faction_id": "cinder_garrison", "staple": "fir_timber",
		"produces": ["fir_timber", "iron_ingots"],
		"neighbors": ["capital_ironthorn_frostgate"],
	},
	{
		"id": "town_eastmere", "name_zh": "东丘驿", "kind": "town",
		"pos": Vector3(8600.0, 132.0, -3220.0), "radius_m": 116.0, "biome_id": "whispering_forest",
		"culture_id": "emerald_bough", "faction_id": "harbor_merchants", "staple": "fir_timber",
		"produces": ["fir_timber", "harbor_spices"],
		"neighbors": ["capital_emeraldbough_whitebirch"],
	},
]

## Continental inter-settlement trade corridors matching world_atlas_v1.json roads.
const WORLD_TRADE_CORRIDORS: Array[Dictionary] = [
	{
		"corridor_id": "west_trade", "name_zh": "铜砧商道",
		"origin_settlement": "market_plaza", "destination_settlement": "capital_copperanvil_ironvein",
		"cargo_item": "iron_ingots", "secondary_item": "flour_sacks", "cargo_qty": 14,
		"transit_minutes": 360, "faction_id": "iron_anvil_guild",
		"waypoints": [
			Vector3(68.0, 12.0, -438.0), Vector3(-740.0, 30.0, -620.0),
			Vector3(-1660.0, 32.0, -590.0), Vector3(-3030.0, 76.0, -1060.0),
			Vector3(-4370.0, 128.0, -1790.0),
		],
	},
	{
		"corridor_id": "north_pass", "name_zh": "断戟山道",
		"origin_settlement": "town_silver_claim", "destination_settlement": "capital_ironthorn_frostgate",
		"cargo_item": "iron_ingots", "secondary_item": "fir_timber", "cargo_qty": 12,
		"transit_minutes": 420, "faction_id": "cinder_garrison",
		"waypoints": [
			Vector3(-3030.0, 76.0, -1060.0), Vector3(-3200.0, 112.0, -2600.0),
			Vector3(-2670.0, 178.0, -4090.0), Vector3(-950.0, 208.0, -5440.0),
		],
	},
	{
		"corridor_id": "east_forest", "name_zh": "白桦林道",
		"origin_settlement": "market_plaza", "destination_settlement": "capital_emeraldbough_whitebirch",
		"cargo_item": "fir_timber", "secondary_item": "wild_herbs", "cargo_qty": 15,
		"transit_minutes": 360, "faction_id": "morningstar_guild",
		"waypoints": [
			Vector3(68.0, 12.0, -438.0), Vector3(1580.0, 14.0, -515.0),
			Vector3(2960.0, 36.0, -1360.0), Vector3(4360.0, 52.0, -2020.0),
		],
	},
	{
		"corridor_id": "grain_road", "name_zh": "晨星粮道",
		"origin_settlement": "capital_morningstar_dawncrest", "destination_settlement": "town_mistfen",
		"cargo_item": "flour_sacks", "secondary_item": "hearth_bread", "cargo_qty": 18,
		"transit_minutes": 300, "faction_id": "morningstar_guild",
		"waypoints": [
			Vector3(4020.0, 18.0, 880.0), Vector3(2800.0, 14.0, 300.0),
			Vector3(1580.0, 14.0, -515.0),
		],
	},
	{
		"corridor_id": "copper_crest_road", "name_zh": "铜泉脊道",
		"origin_settlement": "capital_copperanvil_ironvein", "destination_settlement": "town_copper_springs",
		"cargo_item": "ore", "secondary_item": "iron_ingots", "cargo_qty": 14,
		"transit_minutes": 360, "faction_id": "iron_anvil_guild",
		"waypoints": [
			Vector3(-4370.0, 128.0, -1790.0), Vector3(-6370.0, 131.0, -3100.0),
			Vector3(-8020.0, 145.0, -3780.0),
		],
	},
	{
		"corridor_id": "white_horn_pass", "name_zh": "白角山道",
		"origin_settlement": "capital_ironthorn_frostgate", "destination_settlement": "town_white_horn",
		"cargo_item": "fir_timber", "secondary_item": "harbor_spices", "cargo_qty": 10,
		"transit_minutes": 480, "faction_id": "cinder_garrison",
		"waypoints": [
			Vector3(-950.0, 208.0, -5440.0), Vector3(-2240.0, 271.0, -7710.0),
			Vector3(-3150.0, 264.0, -10500.0),
		],
	},
	{
		"corridor_id": "east_mere_road", "name_zh": "东丘驿道",
		"origin_settlement": "capital_emeraldbough_whitebirch", "destination_settlement": "town_eastmere",
		"cargo_item": "harbor_spices", "secondary_item": "wild_herbs", "cargo_qty": 12,
		"transit_minutes": 420, "faction_id": "harbor_merchants",
		"waypoints": [
			Vector3(4360.0, 52.0, -2020.0), Vector3(6210.0, 97.0, -2740.0),
			Vector3(8600.0, 132.0, -3220.0),
		],
	},
]

## Regional named residents across the 4 outer Capitals & 9 Anchored Towns (26 named NPCs).
## Combined with the 26 Freeport residents in NPC_ROSTER_SPECS, this provides 52 named
## society residents across all 5 capitals and 9 anchored towns.
const REGIONAL_SETTLEMENT_NPCS: Array[Dictionary] = [
	# --- Capital 2: Dawncrest (capital_morningstar_dawncrest) ---
	{
		"npc_id": "npc_dawncrest_chancellor_celia", "name_zh": "晨辉城务官塞莉亚", "name_en": "Chancellor Celia",
		"role": "guild_clerk", "archetype": "clerk", "district": "capital_morningstar_dawncrest",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_dawn_aasimar",
		"wearable_id": "c2_ward_upper_morningstar_brocade_doublet", "wearable_slot": "torso",
		"home_pos": Vector3(4026.0, 18.0, 874.0), "is_guard": false, "is_caravan": false,
		"trade_item": "flour_sacks", "greeting_zh": "晨辉平原今年麦穗饱满，粮车正源源不断发往灰帆港。",
	},
	{
		"npc_id": "npc_dawncrest_granary_milo", "name_zh": "粮仓行商米洛", "name_en": "Granary Broker Milo",
		"role": "market_merchant", "archetype": "merchant", "district": "capital_morningstar_dawncrest",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c2_ward_upper_morningstar_brocade_doublet", "wearable_slot": "torso",
		"home_pos": Vector3(4012.0, 18.0, 888.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "只要晨星粮道畅通，各地的麦包和麦粉都不会断货。",
	},
	{
		"npc_id": "npc_dawncrest_warden_edric", "name_zh": "晨曦巡卫艾德里克", "name_en": "Dawncrest Guard Edric",
		"role": "city_guard", "archetype": "guard", "district": "capital_morningstar_dawncrest",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c2_ward_cloak_morningstar_heraldic_halfcape", "wearable_slot": "cape",
		"home_pos": Vector3(4004.0, 18.0, 868.0), "is_guard": true, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "晨辉城南门戒备森严，欢迎远道而来的旅人。",
	},
	# --- Capital 3: Whitebirch (capital_emeraldbough_whitebirch) ---
	{
		"npc_id": "npc_whitebirch_warden_sylva", "name_zh": "白桦林语者西尔瓦", "name_en": "Grove Warden Sylva",
		"role": "alchemist", "archetype": "artisan", "district": "capital_emeraldbough_whitebirch",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_wood_elf",
		"wearable_id": "c2_ward_upper_emeraldbough_leafvein_tunic", "wearable_slot": "torso",
		"home_pos": Vector3(4368.0, 52.0, -2014.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "银镜林海的露水草药只在清晨采摘才保留灵效。",
	},
	{
		"npc_id": "npc_whitebirch_timber_rowan", "name_zh": "林木商罗文", "name_en": "Timber Broker Rowan",
		"role": "market_merchant", "archetype": "merchant", "district": "capital_emeraldbough_whitebirch",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_diplomat_half_elf",
		"wearable_id": "c3_eb_garment_silverleaf_evening_mantle", "wearable_slot": "cape",
		"home_pos": Vector3(4352.0, 52.0, -2028.0), "is_guard": false, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "白桦城的优质杉木是灰帆港造船坞最抢手的货源。",
	},
	{
		"npc_id": "npc_whitebirch_sentinel_lyriel", "name_zh": "翠枝哨卫莉瑞尔", "name_en": "Bough Sentinel Lyriel",
		"role": "city_guard", "archetype": "guard", "district": "capital_emeraldbough_whitebirch",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_wood_elf",
		"wearable_id": "c3_eb_garment_silverleaf_evening_mantle", "wearable_slot": "cape",
		"home_pos": Vector3(4346.0, 52.0, -2006.0), "is_guard": true, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "白桦林道深处时有林精与狼人出没，切莫偏离驿标。",
	},
	# --- Capital 4: Ironvein (capital_copperanvil_ironvein) ---
	{
		"npc_id": "npc_ironvein_forgeman_durn", "name_zh": "铁脉大锻师杜恩", "name_en": "High Forgeman Durn",
		"role": "blacksmith", "archetype": "artisan", "district": "capital_copperanvil_ironvein",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_deepforge_gold_dwarf",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-4364.0, 128.0, -1784.0), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "赤岩峡谷深脉出的精铁，经三次水淬才配叫铜砧品质！",
	},
	{
		"npc_id": "npc_ironvein_factor_helda", "name_zh": "矿业行商赫尔达", "name_en": "Ore Factor Helda",
		"role": "market_merchant", "archetype": "merchant", "district": "capital_copperanvil_ironvein",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-4378.0, 128.0, -1798.0), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "铜砧商道的运铁商队准点发车，铁锭行情随战线波动。",
	},
	{
		"npc_id": "npc_ironvein_guard_borin", "name_zh": "铁脉重盾卫博林", "name_en": "Ironvein Guard Borin",
		"role": "city_guard", "archetype": "guard", "district": "capital_copperanvil_ironvein",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c9_sig_cloak_copperanvil_scales", "wearable_slot": "cape",
		"home_pos": Vector3(-4382.0, 128.0, -1776.0), "is_guard": true, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "峡谷东崖刚赶走一批蚁人矿贼，熔炉区现在很安全。",
	},
	# --- Capital 5: Frostgate (capital_ironthorn_frostgate) ---
	{
		"npc_id": "npc_frostgate_commander_torvald", "name_zh": "霜关守备官托瓦尔德", "name_en": "Commander Torvald",
		"role": "city_guard", "archetype": "guard", "district": "capital_ironthorn_frostgate",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_frostspine_goliath",
		"wearable_id": "c3_it_garment_frostwolf_collar_greatcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-944.0, 208.0, -5432.0), "is_guard": true, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "霜脊雪线风雪刺骨，烬冠卫戍常年守望北境山口。",
	},
	{
		"npc_id": "npc_frostgate_quartermaster_yara", "name_zh": "霜关军需官雅拉", "name_en": "Quartermaster Yara",
		"role": "market_merchant", "archetype": "merchant", "district": "capital_ironthorn_frostgate",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_ironthorn_half_orc",
		"wearable_id": "c3_it_garment_frostwolf_collar_greatcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-958.0, 208.0, -5446.0), "is_guard": false, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "暴雪封路时，补给商队每晚一步，燃料与粮草都会涨价。",
	},
	{
		"npc_id": "npc_frostgate_smith_skald", "name_zh": "霜炉铁匠斯卡尔德", "name_en": "Frostforge Smith Skald",
		"role": "blacksmith", "archetype": "artisan", "district": "capital_ironthorn_frostgate",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_ancient_dragonborn",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-940.0, 208.0, -5450.0), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "霜雪淬火的战斧最能劈开雪线魔兽的厚冰甲。",
	},
	# --- 9 Anchored Towns (14 named residents) ---
	{
		"npc_id": "npc_crossing_innkeeper_nora", "name_zh": "风帆驿馆主诺拉", "name_en": "Innkeeper Nora",
		"role": "baker", "archetype": "artisan", "district": "town_caravan_crossing",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-1654.0, 32.0, -584.0), "is_guard": false, "is_caravan": false,
		"trade_item": "hearth_bread", "greeting_zh": "灰帆港往铜砧方向的第一座驿站，热汤麦包全天供应。",
	},
	{
		"npc_id": "npc_crossing_factor_gideon", "name_zh": "驿镇车马商吉迪恩", "name_en": "Caravan Factor Gideon",
		"role": "market_merchant", "archetype": "merchant", "district": "town_caravan_crossing",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_morningstar_human",
		"wearable_id": "c2_ward_cloak_greyharbor_storm_oilskin_cape", "wearable_slot": "cape",
		"home_pos": Vector3(-1668.0, 32.0, -596.0), "is_guard": false, "is_caravan": false,
		"trade_item": "flour_sacks", "greeting_zh": "铜砧商道的货车每天都在这里换马补水。",
	},
	{
		"npc_id": "npc_silver_assayer_brim", "name_zh": "青纹验矿师布里姆", "name_en": "Silver Assayer Brim",
		"role": "blacksmith", "archetype": "artisan", "district": "town_silver_claim",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_clockwork_rock_gnome",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-3024.0, 76.0, -1054.0), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "青纹银镇是断戟山道与铜砧商道的咽喉要冲。",
	},
	{
		"npc_id": "npc_silver_warden_kor", "name_zh": "银镇巡守科尔", "name_en": "Silver Claim Guard Kor",
		"role": "city_guard", "archetype": "guard", "district": "town_silver_claim",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"wearable_id": "c2_ward_upper_copperanvil_riveted_forgecoat", "wearable_slot": "torso",
		"home_pos": Vector3(-3038.0, 76.0, -1066.0), "is_guard": true, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "矿队通行一律登记在册，夜里别靠近红岩裂缝。",
	},
	{
		"npc_id": "npc_steppe_trader_temur", "name_zh": "苍风集大商帖木儿", "name_en": "Steppe Trader Temur",
		"role": "market_merchant", "archetype": "merchant", "district": "town_steppe",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_steppe_nomad_human",
		"wearable_id": "c2_ward_lower_steppe_embroidered_riding_trousers", "wearable_slot": "legs",
		"home_pos": Vector3(-3194.0, 112.0, -2594.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "苍风高原风急草长，我们的驼队与马帮连通南北。",
	},
	{
		"npc_id": "npc_steppe_herder_altan", "name_zh": "高原驯鹰人阿勒坦", "name_en": "Falconer Altan",
		"role": "wilds_ranger", "archetype": "ranger", "district": "town_steppe",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_steppe_nomad_human",
		"wearable_id": "c2_ward_waist_steppe_jade_falcon_belt", "wearable_slot": "waist",
		"home_pos": Vector3(-3208.0, 112.0, -2608.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "苍风草原上有狮鹫和雷鬃狮巡游，骑行请结伴。",
	},
	{
		"npc_id": "npc_observatory_astrologer_veyra", "name_zh": "云顶观星师薇拉", "name_en": "Astrologer Veyra",
		"role": "scholar", "archetype": "scholar", "district": "town_observatory",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_astral_high_elf",
		"wearable_id": "c2_ward_cloak_astral_nebula_mantle", "wearable_slot": "cape",
		"home_pos": Vector3(-2664.0, 178.0, -4084.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "云顶镇海拔清朗，可观测整个霜脊雪线的气象变幻。",
	},
	{
		"npc_id": "npc_mistfen_apothecary_moss", "name_zh": "雾泽菌语药师莫斯", "name_en": "Apothecary Moss",
		"role": "alchemist", "archetype": "artisan", "district": "town_mistfen",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_sporelight_myconid_kin",
		"wearable_id": "c2_ward_waist_mistfen_apothecary_vial_girdle", "wearable_slot": "waist",
		"home_pos": Vector3(1586.0, 14.0, -510.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "沼泽雾气重，带上解毒药膏再穿越迷雾草泽吧。",
	},
	{
		"npc_id": "npc_mistfen_ferryman_dren", "name_zh": "雾泽渡夫德伦", "name_en": "Ferryman Dren",
		"role": "market_merchant", "archetype": "merchant", "district": "town_mistfen",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_cinder_tiefling",
		"wearable_id": "c2_ward_cloak_greyharbor_storm_oilskin_cape", "wearable_slot": "cape",
		"home_pos": Vector3(1572.0, 14.0, -522.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "往晨辉城和白桦城的商船都要经过我这处草泽渡口。",
	},
	{
		"npc_id": "npc_oak_ring_woodwright_fenn", "name_zh": "古橡木匠芬恩", "name_en": "Woodwright Fenn",
		"role": "blacksmith", "archetype": "artisan", "district": "town_oak_ring",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_wood_elf",
		"wearable_id": "c2_ward_upper_emeraldbough_leafvein_tunic", "wearable_slot": "torso",
		"home_pos": Vector3(2966.0, 36.0, -1354.0), "is_guard": false, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "古橡镇依林而建，我们的林道货车专供白桦与灰帆。",
	},
	{
		"npc_id": "npc_copper_springs_smelter_krag", "name_zh": "铜泉熔炼官克拉格", "name_en": "Smelter Krag",
		"role": "blacksmith", "archetype": "artisan", "district": "town_copper_springs",
		"faction_id": "iron_anvil_guild", "entry_id": "c2_rc_race_deepforge_gold_dwarf",
		"wearable_id": "c3_ca_garment_runesmith_leather_apron_coat", "wearable_slot": "torso",
		"home_pos": Vector3(-8014.0, 145.0, -3774.0), "is_guard": false, "is_caravan": false,
		"trade_item": "iron_ingots", "greeting_zh": "铜泉关的地热矿泉让冶铁效率高出三成！",
	},
	{
		"npc_id": "npc_white_horn_watch_bryn", "name_zh": "白角哨长布琳", "name_en": "Outpost Captain Bryn",
		"role": "city_guard", "archetype": "guard", "district": "town_white_horn",
		"faction_id": "cinder_garrison", "entry_id": "c2_rc_race_frostspine_goliath",
		"wearable_id": "c3_it_garment_frostwolf_collar_greatcoat", "wearable_slot": "torso",
		"home_pos": Vector3(-3144.0, 264.0, -10494.0), "is_guard": true, "is_caravan": false,
		"trade_item": "fir_timber", "greeting_zh": "白角群峰最北哨所，注意冰霜猛犸与雪豹踪迹。",
	},
	{
		"npc_id": "npc_eastmere_postmaster_orin", "name_zh": "东丘驿长奥林", "name_en": "Postmaster Orin",
		"role": "market_merchant", "archetype": "merchant", "district": "town_eastmere",
		"faction_id": "harbor_merchants", "entry_id": "c2_rc_race_diplomat_half_elf",
		"wearable_id": "c3_gh_garment_corsair_admiral_sea_coat", "wearable_slot": "torso",
		"home_pos": Vector3(8606.0, 132.0, -3214.0), "is_guard": false, "is_caravan": false,
		"trade_item": "harbor_spices", "greeting_zh": "东丘驿站收发东部草原与林地的远途货单。",
	},
	{
		"npc_id": "npc_eastmere_scout_tara", "name_zh": "东丘林道斥候塔拉", "name_en": "Eastmere Scout Tara",
		"role": "wilds_ranger", "archetype": "ranger", "district": "town_eastmere",
		"faction_id": "morningstar_guild", "entry_id": "c2_rc_race_wood_elf",
		"wearable_id": "c2_ward_upper_emeraldbough_leafvein_tunic", "wearable_slot": "torso",
		"home_pos": Vector3(8594.0, 132.0, -3226.0), "is_guard": false, "is_caravan": false,
		"trade_item": "wild_herbs", "greeting_zh": "东丘草谷常有商旅扎营，但夜晚林缘仍有野兽出没。",
	},
]

## A society-controlled view uses the existing M3-05 registry, pool and
## classification. Authority remains available even for culled residents.
class SocietyPopulation extends "res://scripts/npc_population/npc_population_runtime.gd":
	var society: WeakRef

	func _uses_custom_schedule_override() -> bool:
		return true

	func authoritative_position(index: int) -> Vector3:
		var source: Node = society.get_ref() if society != null else null
		if source != null and source._npc_states.has(registry.ids[index]):
			return source._population_position(registry.ids[index])
		return super.authoritative_position(index)

	func schedule_phase(index: int) -> int:
		var source: Node = society.get_ref() if society != null else null
		if source == null or not source._npc_states.has(registry.ids[index]):
			return super.schedule_phase(index)
		match str(source._npc_states[registry.ids[index]].activity):
			"commute_out", "travel", "patrol", "guard_converge": return Schedule.Phase.COMMUTE_OUT
			"commute_home", "evacuate", "civilian_flee": return Schedule.Phase.COMMUTE_HOME
			"sleep": return Schedule.Phase.SLEEP
			"social": return Schedule.Phase.LEISURE
		return Schedule.Phase.WORK

	func _apply_sim(index: int, tier: int) -> void:
		var source: Node = society.get_ref() if society != null else null
		if source != null:
			match source._population_region_tier(registry.ids[index]):
				"dormant": tier = Tier.Sim.ABSTRACT
				"mid": tier = maxi(tier, Tier.Sim.MEDIUM)
		if _sim[index] != tier:
			super._apply_sim(index, tier)

	func _allot(candidates: Array[int], tier: int, cap: int, limit: float, out: PackedByteArray) -> Array[int]:
		var source: Node = society.get_ref() if society != null else null
		if source == null:
			return super._allot(candidates, tier, cap, limit, out)
		var eligible: Array[int] = []
		var spill: Array[int] = []
		for index in candidates:
			var region_tier: String = source._population_region_tier(registry.ids[index])
			if region_tier == "dormant":
				continue
			if region_tier == "mid" and tier == Tier.Vis.HERO_7SLOT and not _focus.has(registry.ids[index]):
				spill.append(index)
			else:
				eligible.append(index)
		spill.append_array(super._allot(eligible, tier, cap, limit, out))
		return spill

	func refresh_region_fidelity() -> void:
		if not is_ready():
			return
		var source: Node = society.get_ref() if society != null else null
		if source != null:
			for index: int in registry.count:
				var tier: String = source._population_region_tier(registry.ids[index])
				if tier == "dormant" and _sim[index] != Tier.Sim.ABSTRACT:
					_apply_sim(index, Tier.Sim.ABSTRACT)
				elif tier == "mid" and _sim[index] == Tier.Sim.FULL:
					_apply_sim(index, Tier.Sim.MEDIUM)
		classify(_player)


var _subsystem_hub: Node = null
var _hydrator: RefCounted = null
var _npc_states: Dictionary = {} # npc_id -> Dictionary
var _npc_nodes: Dictionary = {} # npc_id -> Node3D
var _factions: Dictionary = {} # faction_id -> Dictionary
var _commodities: Dictionary = {} # item_id -> Dictionary
var _rumors: Dictionary = {} # "origin|event" -> Dictionary
var _npc_known_rumors: Dictionary = {} # npc_id -> Dictionary(rumor_key -> float confidence)

var _time_of_day_hours: float = 8.5
var _weather_id: String = "clear"
var _caravan_progress_01: float = 0.0
var _caravan_direction: int = 1 # +1 wilds -> market, -1 market -> wilds
var _caravan_trip_count: int = 0
var _sim_time_s: float = 0.0
var _minute: int = 510
var _minute_fraction: float = 0.0
var _mid_view_accum: float = 0.0
var _regions: Dictionary = {}
var _region_tiers: Dictionary = {}
var _world_inputs: Dictionary = {}
var _quest_flags: Dictionary = {}
var _navigation: WeakRef
var _waypoints: Dictionary = {}
var _population: WeakRef
var _population_digest: String = ""
var _owned_population: SocietyPopulation = null
var _regional_world_active: bool = false
var _regional_residents: Dictionary = {} # npc_id -> Dictionary (4 outer capitals + 9 towns)
var _regional_npc_nodes: Dictionary = {} # npc_id -> Node3D
var _world_trade_caravans: Dictionary = {} # corridor_id -> Dictionary
var _settlement_meta: Dictionary = {} # settlement_id -> Dictionary
var _settlement_node_ref: WeakRef = null
# Transient runtime-only terrace cache from Rust SeedSettlementNode (never serialized into capture_society_state()).
var _settlement_terrace_plans: Dictionary = {} # settlement_id -> Dictionary{bands, terrace_json}
# Transient LRU navigation path cache & per-frame sync throttle (WP-PERF-5; never serialized into capture_society_state()).
const PATH_CACHE_CELL_M: float = 2.0
const PATH_CACHE_MAX_ENTRIES: int = 256
const MAX_SYNC_PATHS_PER_FRAME: int = 2
var _nav_path_cache: Dictionary = {} # "ox,oy,oz>tx,ty,tz" -> PackedVector3Array (insertion-ordered LRU)
var _nav_path_cache_hits: int = 0
var _nav_path_cache_misses: int = 0
var _nav_path_sync_calls_total: int = 0
var _nav_path_sync_calls_last_frame: int = 0
var _nav_path_deferred_total: int = 0
var _nav_path_evictions_total: int = 0
# Transient runtime-only local disturbances (combat/fire/danger; never serialized into capture_society_state()).
var _active_disturbances: Array[Dictionary] = []
var _disturbance_overrides: Dictionary = {} # npc_id -> {state, target_pos, expires_at_s}

const MINUTES_PER_DAY := 1440
const CATCH_UP_LIMIT := 7 * MINUTES_PER_DAY
const REGIONAL_STOCK_LIMIT := 1000000000
var _initialized: bool = false


func _ready() -> void:
	if not _initialized:
		initialize(null, null)


func _exit_tree() -> void:
	cleanup()


func initialize(subsystem_hub: Node = null, hydrator: RefCounted = null) -> void:
	_subsystem_hub = subsystem_hub
	_hydrator = hydrator
	if _initialized:
		return
	_initialized = true
	_reset_state()
	_spawn_resident_nodes()


func bind_subsystem_hub(subsystem_hub: Node) -> void:
	_subsystem_hub = subsystem_hub


func _reset_state() -> void:
	_minute = 510
	_minute_fraction = 0.0
	_time_of_day_hours = 8.5
	_weather_id = "clear"
	_caravan_progress_01 = 0.0
	_caravan_direction = 1
	_caravan_trip_count = 0
	_clear_nav_path_cache()
	_active_disturbances.clear()
	_disturbance_overrides.clear()
	_sim_time_s = 0.0
	_regions.clear()
	_region_tiers.clear()
	_world_inputs.clear()
	_quest_flags.clear()
	_population_digest = ""
	_regional_world_active = false
	_regional_residents.clear()
	_world_trade_caravans.clear()
	_settlement_meta.clear()
	for district: String in DISTRICTS:
		var adjacent: Array[String] = ["market_plaza", "wilds_camp"]
		if district == "wilds_camp":
			adjacent.assign(["hydro_mill", "market_plaza"])
		adjacent.erase(district)
		register_society_region(district, {
			"market": DISTRICT_ANCHORS[district],
			"shelter": SHELTER_ANCHORS[district],
			"tavern": TAVERN_ANCHORS[district],
		}, adjacent)
	_factions.clear()
	for fid in FACTION_DEFAULTS.keys():
		var src: Dictionary = FACTION_DEFAULTS[fid]
		_factions[fid] = {
			"faction_id": fid,
			"name_zh": src["name_zh"],
			"name_en": src["name_en"],
			"standing": int(src["standing"]),
		}

	_commodities.clear()
	for cid in BASE_COMMODITIES.keys():
		var c: Dictionary = BASE_COMMODITIES[cid]
		_commodities[cid] = {
			"item_id": cid,
			"name_zh": c["name_zh"],
			"base_price": int(c["base_price"]),
			"current_price": int(c["base_price"]),
			"supply": int(c["supply"]),
			"demand": int(c["demand"]),
		}

	_npc_states.clear()
	_npc_known_rumors.clear()
	for idx in range(NPC_ROSTER_SPECS.size()):
		var spec: Dictionary = NPC_ROSTER_SPECS[idx]
		var npc_id: String = str(spec["npc_id"])
		var home: Vector3 = spec["home_pos"]
		_npc_states[npc_id] = {
			"npc_id": npc_id,
			"name_zh": str(spec["name_zh"]),
			"name_en": str(spec["name_en"]),
			"role": str(spec["role"]),
			"archetype": str(spec["archetype"]),
			"district": str(spec["district"]),
			"current_district": str(spec["district"]),
			"faction_id": str(spec["faction_id"]),
			"entry_id": str(spec["entry_id"]),
			"wearable_id": str(spec["wearable_id"]),
			"wearable_slot": str(spec["wearable_slot"]),
			"home_pos": home,
			"pos": home,
			"target_pos": home,
			"is_guard": bool(spec["is_guard"]),
			"is_caravan": bool(spec["is_caravan"]),
			"trade_item": str(spec["trade_item"]),
			"greeting_zh": str(spec["greeting_zh"]),
			"shift": "morning_work",
			"sheltered": false,
			"patrol_phase": float(idx) * 0.45,
			"affinity": 10,
		}
		var resident: Dictionary = _npc_states[npc_id]
		if npc_id == "npc_guard_citadel_03":
			resident["schedule_offset_minutes"] = 12 * 60
		var district: String = spec.district
		var station: Vector3 = DISTRICT_ANCHORS[district] + Vector3(float(idx % 5) * 2.0, 0.0, float(idx % 3) * 2.0)
		_configure_resident(resident, home, station, "home/%s" % npc_id, "work/%s" % npc_id,
			(npc_id + "|wardrobe").sha256_text())
		_npc_known_rumors[npc_id] = {}

	_rumors.clear()
	seed_rumor(
		"npc_caravan_master_orrin",
		"wilds_wolf_pack_sighting",
		"西门外荒野昨晚出现灰狼群与精英哥布林战酋，商队护卫已加强戒备。",
		0.95
	)
	seed_rumor(
		"npc_mill_overseer_tomas",
		"hydro_mill_bumper_flour",
		"水车磨坊本周水势充沛，新磨麦粉产量大增，集市麦包价格下调。",
		0.90
	)
	bind_resident_quest_duty("npc_mill_overseer_tomas", "flag_hydro_mill_restored", DISTRICT_ANCHORS.hydro_mill)
	_refresh_schedule(false)
	_recompute_market_prices()


func _spawn_resident_nodes() -> void:
	for npc_id in _npc_states.keys():
		if _npc_nodes.has(npc_id) and is_instance_valid(_npc_nodes[npc_id]):
			continue
		var st: Dictionary = _npc_states[npc_id]
		if st.get("population", false) or _region_tiers.get(st.current_district) == "dormant":
			continue
		var anchor: Node3D = Node3D.new()
		anchor.name = "LivingNpc_%s" % npc_id
		anchor.position = st["pos"]
		anchor.set_meta("npc_id", npc_id)
		anchor.set_meta("district", st["district"])
		anchor.set_meta("role", st["role"])
		anchor.set_meta("entry_id", st["entry_id"])
		anchor.set_meta("wearable_id", st["wearable_id"])
		anchor.set_meta("wardrobe_seed", st.wardrobe_seed)
		# Hydrate real voxel model if hydrator has catalog available
		if _hydrator != null and _hydrator.has_method("hydrate_asset_entry"):
			var entry_id: String = str(st["entry_id"])
			if _hydrator.has_method("has_catalog_entry") and bool(_hydrator.call("has_catalog_entry", entry_id)):
				var visual: Variant = _hydrator.call("hydrate_asset_entry", entry_id)
				if visual is Node3D:
					anchor.add_child(visual)
		add_child(anchor)
		_npc_nodes[npc_id] = anchor


func step_society(dt_s: float, time_of_day_hours: float = -1.0, weather_id: String = "") -> Dictionary:
	if not _initialized:
		initialize(_subsystem_hub, _hydrator)
	var safe_dt := clampf(dt_s, 0.0, 10.0)
	_sim_time_s += safe_dt
	var target := _minute
	if time_of_day_hours >= 0.0:
		var day_minute := int(floor(fposmod(time_of_day_hours, 24.0) * 60.0 + 0.000001)) % MINUTES_PER_DAY
		target = _minute - _minute % MINUTES_PER_DAY + day_minute
		if target < _minute and _minute % MINUTES_PER_DAY - day_minute > MINUTES_PER_DAY / 2.0:
			target += MINUTES_PER_DAY
	else:
		_minute_fraction += safe_dt
		var elapsed := int(floor(_minute_fraction))
		_minute_fraction -= float(elapsed)
		target += elapsed
	if not weather_id.is_empty() and weather_id != _weather_id:
		on_weather_changed(weather_id, "", target if target > _minute else -1)
	if target > _minute:
		catch_up_region("", target)
	if _navigation == null and is_inside_tree() and get_parent() != null:
		var world := get_parent().get_parent()
		if world != null and world.has_method("get_city_navigation"):
			var navigation: Node = world.call("get_city_navigation")
			if is_instance_valid(navigation):
				bind_society_navigation(navigation)
	_step_resident_views(safe_dt)
	return {
		"npc_count": _npc_states.size(),
		"time_of_day_hours": _time_of_day_hours,
		"weather_id": _weather_id,
		"shift": _compute_shift(_time_of_day_hours),
		"sheltered_count": _sheltered_count,
		"caravan_progress_01": _caravan_progress_01,
		"caravan_district": _caravan_district_for_progress(_caravan_progress_01),
		"caravan_pos": _sample_caravan_corridor(_caravan_progress_01),
		"caravan_trip_count": _caravan_trip_count,
	}


func _compute_shift(hour: float) -> String:
	if hour >= 6.0 and hour < 11.5:
		return "morning_work"
	if hour >= 11.5 and hour < 13.5:
		return "midday_market_meal"
	if hour >= 13.5 and hour < 18.0:
		return "afternoon_trade"
	if hour >= 18.0 and hour < 22.0:
		return "evening_tavern"
	return "night_rest"


func _sample_caravan_corridor(t01: float) -> Vector3:
	var clamped: float = clampf(t01, 0.0, 1.0)
	var seg_count: int = CARAVAN_WAYPOINTS.size() - 1
	var scaled: float = clamped * float(seg_count)
	var idx: int = clampi(int(floor(scaled)), 0, seg_count - 1)
	var local_t: float = scaled - float(idx)
	return CARAVAN_WAYPOINTS[idx].lerp(CARAVAN_WAYPOINTS[idx + 1], local_t)


func _caravan_district_for_progress(t01: float) -> String:
	if t01 < 0.30:
		return "wilds_camp"
	if t01 < 0.72:
		return "hydro_mill"
	return "market_plaza"


func _on_caravan_arrival(destination_district: String) -> void:
	if destination_district == "market_plaza":
		_adjust_commodity_supply("fir_timber", 12, 0)
		_adjust_commodity_supply("wild_herbs", 8, 0)
		_adjust_commodity_supply("flour_sacks", 6, 4)
	else:
		_adjust_commodity_supply("harbor_spices", 0, 5)
		_adjust_commodity_supply("iron_ingots", 0, 4)
	_recompute_market_prices()
	caravan_arrived.emit("caravan_wilds_market", destination_district, _caravan_trip_count)


func seed_rumor(origin_npc: String, event_id: String, text_zh: String, confidence: float = 0.95) -> String:
	var key: String = "%s|%s" % [origin_npc, event_id]
	var conf: float = clampf(confidence, RUMOR_MIN_CONFIDENCE, 1.0)
	_rumors[key] = {
		"key": key,
		"origin": origin_npc,
		"event_id": event_id,
		"text_zh": text_zh,
		"hops": 0,
		"base_confidence": conf,
	}
	if not _npc_known_rumors.has(origin_npc):
		_npc_known_rumors[origin_npc] = {}
	_npc_known_rumors[origin_npc][key] = conf
	return key


func propagate_rumor(from_npc: String, to_npc: String, origin_npc: String, event_id: String) -> Dictionary:
	var key: String = "%s|%s" % [origin_npc, event_id]
	if not _rumors.has(key):
		return {"ok": false, "reason": "unknown_rumor"}
	if not _npc_known_rumors.has(from_npc) or not _npc_known_rumors[from_npc].has(key):
		return {"ok": false, "reason": "sender_does_not_know"}
	if from_npc == to_npc:
		return {"ok": false, "reason": "self_relay"}
	var src_conf: float = float(_npc_known_rumors[from_npc][key])
	var next_conf: float = src_conf * RUMOR_HOP_DECAY
	if next_conf < RUMOR_MIN_CONFIDENCE:
		return {"ok": false, "reason": "attenuated_below_threshold"}
	if not _npc_known_rumors.has(to_npc):
		_npc_known_rumors[to_npc] = {}
	var prev_conf: float = float(_npc_known_rumors[to_npc].get(key, 0.0))
	if prev_conf >= next_conf:
		return {"ok": false, "reason": "already_known_higher_confidence"}
	_npc_known_rumors[to_npc][key] = next_conf
	var rec: Dictionary = _rumors[key]
	rec["hops"] = mini(int(rec["hops"]) + 1, RUMOR_MAX_HOPS)
	rumor_propagated.emit(from_npc, to_npc, event_id, next_conf)
	return {"ok": true, "key": key, "confidence": next_conf, "hops": int(rec["hops"])}


func _tick_gossip_propagation() -> void:
	var ids := get_all_npc_ids()
	for i in range(ids.size()):
		var a_id: String = str(ids[i])
		var a_known: Dictionary = _npc_known_rumors.get(a_id, {})
		if a_known.is_empty():
			continue
		var a_st: Dictionary = _npc_states[a_id]
		var a_dist: String = str(a_st["current_district"])
		if a_st.get("activity") != "social":
			continue
		for j in range(ids.size()):
			if i == j:
				continue
			var b_id: String = str(ids[j])
			var b_st: Dictionary = _npc_states[b_id]
			if str(b_st["current_district"]) != a_dist or b_st.get("activity") != "social":
				continue
			var rumor_ids := a_known.keys()
			rumor_ids.sort()
			for rkey in rumor_ids:
				if not _npc_known_rumors[b_id].has(rkey):
					var rec: Dictionary = _rumors[rkey]
					if propagate_rumor(a_id, b_id, str(rec["origin"]), str(rec["event_id"])).ok:
						_record_region_event(a_dist, "rumor", str(rec.event_id), 1)
						return


func adjust_faction_reputation(faction_id: String, delta: int) -> Dictionary:
	if not _factions.has(faction_id):
		return {"ok": false, "reason": "unknown_faction"}
	var fac: Dictionary = _factions[faction_id]
	fac["standing"] = clampi(int(fac["standing"]) + delta, -100, 100)
	_recompute_market_prices()
	return {"ok": true, "faction_id": faction_id, "standing": int(fac["standing"])}


func get_faction_standing(faction_id: String) -> int:
	if not _factions.has(faction_id):
		return 0
	return int(_factions[faction_id]["standing"])


func _adjust_commodity_supply(item_id: String, supply_delta: int, demand_delta: int) -> void:
	if not _commodities.has(item_id):
		return
	var c: Dictionary = _commodities[item_id]
	c["supply"] = maxi(4, int(c["supply"]) + supply_delta)
	c["demand"] = maxi(4, int(c["demand"]) + demand_delta)


func get_faction_price_multiplier(faction_id: String) -> float:
	var standing: int = get_faction_standing(faction_id)
	return clampf(1.0 - float(standing) * 0.0025, 0.78, 1.25)


func get_region_controlling_faction(region_id: String) -> String:
	if _settlement_meta.has(region_id):
		return str((_settlement_meta[region_id] as Dictionary).get("faction_id", "harbor_merchants"))
	match region_id:
		"hydro_mill":
			return "iron_anvil_guild"
		"guild_terrace", "wilds_camp":
			return "morningstar_guild"
		"citadel_crown":
			return "cinder_garrison"
		_:
			return "harbor_merchants"


func _recompute_market_prices() -> void:
	var weather_mult: float = 1.15 if (_weather_id == "rain" or _weather_id == "ash_storm") else 1.0
	var rep_discount: float = get_faction_price_multiplier("harbor_merchants")
	for cid in _commodities.keys():
		var c: Dictionary = _commodities[cid]
		var ratio: float = float(int(c["demand"])) / float(maxi(1, int(c["supply"])))
		var scarcity_mult: float = clampf(0.70 + ratio * 0.65, 0.65, 2.20)
		c["current_price"] = maxi(5, int(round(float(int(c["base_price"])) * scarcity_mult * weather_mult * rep_discount)))
	market_prices_updated.emit(get_market_quotes())


func get_effective_regional_price(region_id: String, item_id: String) -> int:
	if not _regions.has(region_id):
		return int((_commodities.get(item_id, {}) as Dictionary).get("current_price", 50))
	var region: Dictionary = _regions[region_id] as Dictionary
	var goods: Dictionary = region.get("goods", {}) as Dictionary
	var good: Dictionary = goods.get(item_id, {}) as Dictionary
	if good.is_empty():
		return int((_commodities.get(item_id, {}) as Dictionary).get("current_price", 50))
	var base_regional: int = _regional_price(good)
	var faction_id: String = get_region_controlling_faction(region_id)
	var rep_mult: float = get_faction_price_multiplier(faction_id)
	var weather_s: String = str(region.get("weather", _weather_id))
	var weather_mult: float = 1.18 if weather_s in ["rain", "storm", "ash_storm", "snow"] else 1.0
	var raid_mult: float = 1.35 if str(region.get("alert", "peace")) == "raid" else (1.12 if str(region.get("alert", "peace")) == "alert" else 1.0)
	return maxi(5, int(round(float(base_regional) * rep_mult * weather_mult * raid_mult)))


func execute_regional_market_trade(region_id: String, item_id: String, qty: int, is_buy: bool) -> Dictionary:
	if not _regions.has(region_id) or qty <= 0:
		return {"ok": false, "reason": "invalid_region_or_qty"}
	var region: Dictionary = _regions[region_id] as Dictionary
	var goods: Dictionary = region.get("goods", {}) as Dictionary
	if not goods.has(item_id):
		return {"ok": false, "reason": "unknown_regional_item"}
	var good: Dictionary = goods[item_id] as Dictionary
	var faction_id: String = get_region_controlling_faction(region_id)
	var unit_price: int = get_effective_regional_price(region_id, item_id)
	if is_buy:
		if int(good["supply"]) < qty:
			return {"ok": false, "reason": "insufficient_regional_stock", "available": int(good["supply"])}
		good["supply"] = int(good["supply"]) - qty
		good["demand"] = mini(REGIONAL_STOCK_LIMIT, int(good["demand"]) + qty)
		adjust_faction_reputation(faction_id, 2)
		_record_region_event(region_id, "regional_buy", item_id, qty)
	else:
		good["supply"] = mini(REGIONAL_STOCK_LIMIT, int(good["supply"]) + qty)
		@warning_ignore("integer_division")
		good["demand"] = maxi(4, int(good["demand"]) - maxi(1, qty / 2))
		unit_price = maxi(1, int(round(float(unit_price) * 0.85)))
		adjust_faction_reputation(faction_id, 1)
		_record_region_event(region_id, "regional_sell", item_id, qty)
	var new_price: int = get_effective_regional_price(region_id, item_id)
	if _subsystem_hub != null and is_instance_valid(_subsystem_hub) and _subsystem_hub.has_method("settle_shop_purchase") and is_buy:
		var offer_key: String = "offer_flour"
		if item_id == "iron_ingots" or item_id == "ore":
			offer_key = "offer_iron"
		elif item_id == "harbor_spices":
			offer_key = "offer_spice"
		elif item_id == "wild_herbs" or item_id == "healing_draught":
			offer_key = "offer_herbs"
		elif item_id == "fir_timber":
			offer_key = "offer_timber"
		elif item_id == "hearth_bread":
			offer_key = "offer_bread"
		_subsystem_hub.call("settle_shop_purchase", "player_hero", offer_key, qty)
	return {
		"ok": true,
		"region_id": region_id,
		"faction_id": faction_id,
		"faction_standing": get_faction_standing(faction_id),
		"item_id": item_id,
		"qty": qty,
		"is_buy": is_buy,
		"unit_price": unit_price,
		"total_price": unit_price * qty,
		"new_regional_price": new_price,
		"remaining_supply": int(good["supply"]),
	}


func execute_market_trade(item_id: String, qty: int, is_buy: bool, faction_id: String = "harbor_merchants") -> Dictionary:
	if not _commodities.has(item_id) or qty <= 0:
		return {"ok": false, "reason": "invalid_trade"}
	var c: Dictionary = _commodities[item_id]
	var unit_price: int = int(c["current_price"])
	if is_buy:
		if int(c["supply"]) < qty:
			return {"ok": false, "reason": "insufficient_stock"}
		c["supply"] = int(c["supply"]) - qty
		c["demand"] = int(c["demand"]) + qty
		adjust_faction_reputation(faction_id, 2)
	else:
		c["supply"] = int(c["supply"]) + qty
		@warning_ignore("integer_division")
		c["demand"] = maxi(4, int(c["demand"]) - maxi(1, qty / 2))
		unit_price = maxi(1, int(round(float(unit_price) * 0.85)))
		adjust_faction_reputation(faction_id, 1)
	_recompute_market_prices()

	if _subsystem_hub != null and _subsystem_hub.has_method("settle_shop_purchase") and is_buy:
		var offer_key: String = "offer_flour"
		if item_id == "iron_ingots":
			offer_key = "offer_iron"
		elif item_id == "harbor_spices":
			offer_key = "offer_spice"
		elif item_id == "wild_herbs":
			offer_key = "offer_herbs"
		elif item_id == "fir_timber":
			offer_key = "offer_timber"
		elif item_id == "hearth_bread":
			offer_key = "offer_bread"
		_subsystem_hub.call("settle_shop_purchase", "player_hero", offer_key, qty)

	return {
		"ok": true,
		"item_id": item_id,
		"qty": qty,
		"is_buy": is_buy,
		"unit_price": unit_price,
		"total_price": unit_price * qty,
		"new_market_price": int(c["current_price"]),
	}


func get_market_quotes() -> Dictionary:
	var out: Dictionary = {}
	for cid in _commodities.keys():
		out[cid] = _commodities[cid].duplicate(true)
	return out


func _find_resident_record(npc_id: String) -> Dictionary:
	if _npc_states.has(npc_id):
		return _npc_states[npc_id] as Dictionary
	if _regional_residents.has(npc_id):
		return _regional_residents[npc_id] as Dictionary
	return {}


func get_context_dialogue(npc_id: String, player_ctx: Dictionary = {}) -> Dictionary:
	var st: Dictionary = _find_resident_record(npc_id)
	if st.is_empty():
		return {"ok": false, "reason": "unknown_npc"}
	var faction_id: String = str(st["faction_id"])
	var standing: int = get_faction_standing(faction_id)
	var trade_item: String = str(st["trade_item"])
	var is_regional: bool = _regional_residents.has(npc_id)
	var price: int = get_effective_regional_price(str(st["current_district"]), trade_item) if is_regional else int(_commodities.get(trade_item, {}).get("current_price", 50))
	var known: Dictionary = _npc_known_rumors.get(npc_id, {})
	var rumor_line: String = ""
	if not known.is_empty():
		var rkeys: Array = known.keys()
		rkeys.sort()
		var first_key: String = str(rkeys[0])
		if _rumors.has(first_key):
			rumor_line = str(_rumors[first_key]["text_zh"])

	var weather_comment: String = ""
	if bool(st["sheltered"]):
		weather_comment = "外头风雨太大，快进屋檐避一避。"
	elif str(st["shift"]) == "evening_tavern":
		weather_comment = "忙了一整天，酒馆暖炉边正好叙旧。"
	elif bool(st["is_caravan"]):
		weather_comment = "商队正穿行于城外冷杉荒野与集市之间。"

	var rep_prefix: String = "朋友，" if standing >= 20 else ("冒险者，" if standing >= 0 else "外乡人，")
	var player_sub: String = str(player_ctx.get("sub_profession", ""))
	var sub_hint: String = ""
	if not player_sub.is_empty():
		sub_hint = "听说你兼修了 %s 副职，城里正缺这行好手。" % player_sub

	var full_line: String = "%s%s %s %s" % [rep_prefix, str(st["greeting_zh"]), weather_comment, sub_hint]
	if _subsystem_hub != null and _subsystem_hub.has_method("interact_resident"):
		_subsystem_hub.call("interact_resident", npc_id, "talk")

	var dialogue: Dictionary = {
		"ok": true,
		"npc_id": npc_id,
		"speaker_zh": str(st["name_zh"]),
		"role": str(st["role"]),
		"district": str(st["current_district"]),
		"shift": str(st["shift"]),
		"sheltered": bool(st["sheltered"]),
		"faction_id": faction_id,
		"faction_standing": standing,
		"line_zh": full_line.strip_edges(),
		"rumor_zh": rumor_line,
		"trade_item": trade_item,
		"trade_price": price,
		"choices": [
			{"id": "talk_news", "label_zh": "打听近期传闻"},
			{"id": "trade_item", "label_zh": "交易 %s (%d 铜)" % [str(_commodities.get(trade_item, {}).get("name_zh", trade_item)), price]},
			{"id": "faction_aid", "label_zh": "协助所属势力委托"},
			{"id": "leave", "label_zh": "告辞"},
		],
	}
	npc_interacted.emit(npc_id, dialogue)
	return dialogue


func get_npc_count() -> int:
	return _npc_states.size()


func is_regional_world_active() -> bool:
	return _regional_world_active


func get_regional_resident_count() -> int:
	return _regional_residents.size()


func get_total_named_npc_count() -> int:
	return _npc_states.size() + _regional_residents.size()


func get_all_regional_npc_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _regional_residents.keys():
		out.append(str(k))
	out.sort()
	return out


func get_settlement_region_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in _settlement_meta.keys():
		out.append(str(k))
	out.sort()
	return out


func get_district_population_counts() -> Dictionary:
	var counts: Dictionary = {}
	for d in DISTRICTS:
		counts[d] = 0
	for st in _npc_states.values():
		var d: String = str(st["district"])
		counts[d] = int(counts.get(d, 0)) + 1
	if _regional_world_active:
		for st_r: Variant in _regional_residents.values():
			if st_r is Dictionary:
				var dr: String = str((st_r as Dictionary)["district"])
				counts[dr] = int(counts.get(dr, 0)) + 1
	return counts


func get_npc_snapshot(npc_id: String) -> Dictionary:
	var st: Dictionary = _find_resident_record(npc_id)
	if st.is_empty():
		return {}
	return st.duplicate(true)


func get_all_npc_ids() -> Array[String]:
	var out: Array[String] = []
	for k in _npc_states.keys():
		out.append(str(k))
	out.sort()
	return out


func get_rumor_knowledge_count(npc_id: String) -> int:
	return (_npc_known_rumors.get(npc_id, {}) as Dictionary).size()


func export_state() -> Dictionary:
	var npcs_ser: Dictionary = {}
	for npc_id in _npc_states.keys():
		var st: Dictionary = _npc_states[npc_id]
		var p: Vector3 = st["pos"]
		var tp: Vector3 = st["target_pos"]
		npcs_ser[npc_id] = {
			"current_district": str(st["current_district"]),
			"shift": str(st["shift"]),
			"sheltered": bool(st["sheltered"]),
			"affinity": int(st["affinity"]),
			"pos": [p.x, p.y, p.z],
			"target_pos": [tp.x, tp.y, tp.z],
		}
	return {
		"schema_version": SCHEMA_VERSION,
		"time_of_day_hours": _time_of_day_hours,
		"weather_id": _weather_id,
		"caravan_progress_01": _caravan_progress_01,
		"caravan_direction": _caravan_direction,
		"caravan_trip_count": _caravan_trip_count,
		"sim_time_s": _sim_time_s,
		"factions": _factions.duplicate(true),
		"commodities": _commodities.duplicate(true),
		"rumors": _rumors.duplicate(true),
		"npc_known_rumors": _npc_known_rumors.duplicate(true),
		"npcs": npcs_ser,
		"living_society": capture_society_state(),
	}


func import_state(data: Dictionary) -> bool:
	if not _initialized:
		initialize(_subsystem_hub, _hydrator)
	if int(data.get("schema_version", 0)) != SCHEMA_VERSION:
		return false
	if data.has("living_society") and not restore_society_state(data.living_society):
		return false
	_time_of_day_hours = float(data.get("time_of_day_hours", 8.5))
	_weather_id = str(data.get("weather_id", "clear"))
	if not data.has("living_society"):
		_minute = int(_time_of_day_hours * 60.0)
		for region: Dictionary in _regions.values():
			region.weather = _weather_id
		_refresh_schedule(false)
	_caravan_progress_01 = float(data.get("caravan_progress_01", 0.0))
	_caravan_direction = int(data.get("caravan_direction", 1))
	_caravan_trip_count = int(data.get("caravan_trip_count", 0))
	_sim_time_s = float(data.get("sim_time_s", 0.0))
	if data.has("factions") and data["factions"] is Dictionary:
		_factions = (data["factions"] as Dictionary).duplicate(true)
	if data.has("commodities") and data["commodities"] is Dictionary:
		_commodities = (data["commodities"] as Dictionary).duplicate(true)
	if data.has("rumors") and data["rumors"] is Dictionary:
		_rumors = (data["rumors"] as Dictionary).duplicate(true)
	if data.has("npc_known_rumors") and data["npc_known_rumors"] is Dictionary:
		_npc_known_rumors = (data["npc_known_rumors"] as Dictionary).duplicate(true)
	var npcs_ser: Dictionary = data.get("npcs", {}) as Dictionary
	for npc_id in npcs_ser.keys():
		if not _npc_states.has(npc_id):
			continue
		var s: Dictionary = npcs_ser[npc_id]
		var st: Dictionary = _npc_states[npc_id]
		st["current_district"] = str(s.get("current_district", st["district"]))
		st["shift"] = str(s.get("shift", "morning_work"))
		st["sheltered"] = bool(s.get("sheltered", false))
		st["affinity"] = int(s.get("affinity", 10))
		var p_arr: Array = s.get("pos", [])
		if p_arr.size() == 3:
			st["pos"] = Vector3(float(p_arr[0]), float(p_arr[1]), float(p_arr[2]))
		var tp_arr: Array = s.get("target_pos", [])
		if tp_arr.size() == 3:
			st["target_pos"] = Vector3(float(tp_arr[0]), float(tp_arr[1]), float(tp_arr[2]))
		if _npc_nodes.has(npc_id) and is_instance_valid(_npc_nodes[npc_id]):
			(_npc_nodes[npc_id] as Node3D).position = st["pos"]
	return true


func cleanup() -> void:
	if is_instance_valid(_owned_population):
		_owned_population.free()
	_owned_population = null
	_population = null
	_navigation = null
	_settlement_node_ref = null
	_waypoints.clear()
	_clear_nav_path_cache()
	_active_disturbances.clear()
	_disturbance_overrides.clear()
	for npc_id in _npc_nodes.keys():
		var n: Variant = _npc_nodes[npc_id]
		if n is Node and is_instance_valid(n):
			var node_ref: Node = n as Node
			if node_ref.get_parent() != null:
				node_ref.get_parent().remove_child(node_ref)
			node_ref.free()
	_npc_nodes.clear()
	for r_id: Variant in _regional_npc_nodes.keys():
		var rn: Variant = _regional_npc_nodes[r_id]
		if rn is Node and is_instance_valid(rn):
			var rnode_ref: Node = rn as Node
			if rnode_ref.get_parent() != null:
				rnode_ref.get_parent().remove_child(rnode_ref)
			rnode_ref.free()
	_regional_npc_nodes.clear()
	_regional_residents.clear()
	_world_trade_caravans.clear()
	_settlement_meta.clear()
	_settlement_terrace_plans.clear()
	_regional_world_active = false
	_subsystem_hub = null
	_hydrator = null
	_initialized = false


# Society updates use the world clock. Nodes, navigation paths and population
# fidelity are process-local projections and never drive economic outcomes.
var _sheltered_count: int = 0


func register_society_region(id: String, sites: Dictionary, neighbors: Array[String] = []) -> bool:
	if id.is_empty() or _regions.has(id):
		return false
	var market: Vector3 = sites.get("market", Vector3.ZERO)
	var goods: Dictionary = {}
	for item: String in BASE_COMMODITIES:
		var base: Dictionary = BASE_COMMODITIES[item]
		goods[item] = {"supply": int(base.supply), "demand": int(base.demand),
			"base_price": int(base.base_price), "price_bps": 0, "daily_supply": 6}
	for item: String in ["ore", "grain", "healing_draught"]:
		goods[item] = {"supply": 24, "demand": 12, "base_price": 40, "price_bps": 0, "daily_supply": 4}
	var links := neighbors.duplicate()
	links.sort()
	_regions[id] = {
		"market": market, "shelter": sites.get("shelter", market),
		"tavern": sites.get("tavern", market), "muster": sites.get("muster", market),
		"weather": _weather_id, "alert": "peace", "neighbors": links, "staple": "flour_sacks",
		"goods": goods, "counts": {}, "recent": [],
	}
	_region_tiers[id] = "near"
	return true


## Accept the layout and supply payload returned by SeedSettlementNode.
func register_settlement_region(settlement: Dictionary, neighbors: Array[String] = []) -> bool:
	if not settlement.has_all(["id", "x", "z", "elevation_m", "population", "layout", "supply"]):
		return false
	var id: String = settlement.id
	var center := Vector3(float(settlement.x), float(settlement.elevation_m), float(settlement.z))
	var sites: Dictionary = {"market": center, "tavern": center, "shelter": center, "muster": center}
	var uses := {"market": "market", "inn": "tavern", "shelter": "shelter", "guard_post": "muster"}
	for landmark: Dictionary in settlement.layout.get("landmarks", []):
		if uses.has(landmark.kind):
			sites[uses[landmark.kind]] = _settlement_position(landmark.position, center.y)
	if not register_society_region(id, sites, neighbors):
		return false
	var supply: Dictionary = settlement.supply
	var goods: Dictionary = _regions[id].goods
	for item: String in supply.get("produces", []):
		goods[item] = {"supply": int(supply.get("storage_capacity", 0)),
			"demand": int(supply.get("food_demand_per_day", 0)), "price_bps": 0, "base_price": 10,
			"daily_supply": ceili(float(settlement.population) / 20.0)}
	if goods.has("grain"):
		_regions[id].staple = "grain"
	return true


func bind_resident_settlement_plots(id: String, dwelling: Dictionary, workplace: Dictionary, floor_height_m: float) -> bool:
	for plot: Dictionary in [dwelling, workplace]:
		if not plot.get("id") is String or not plot.get("position") is Array or plot.position.size() != 2:
			return false
	return bind_resident_places(id, dwelling.id, _settlement_position(dwelling.position, floor_height_m),
		workplace.id, _settlement_position(workplace.position, floor_height_m))


static func _settlement_position(point: Array, floor_height_m: float) -> Vector3:
	return Vector3(float(point[0]), floor_height_m, float(point[1]))


func set_society_region_tier(id: String, tier: String) -> bool:
	if not _regions.has(id) or not tier in ["near", "mid", "dormant"]:
		return false
	var returning: bool = _region_tiers.get(id) == "dormant" and tier != "dormant"
	_region_tiers[id] = tier
	if returning:
		for resident: Dictionary in _npc_states.values():
			if resident.current_district == id:
				resident.pos = resident.target_pos
	_sync_resident_nodes()
	if is_instance_valid(_owned_population):
		_owned_population.refresh_region_fidelity()
	return true


func bind_society_navigation(navigation: Object) -> void:
	_navigation = weakref(navigation) if is_instance_valid(navigation) else null
	_waypoints.clear()
	_clear_nav_path_cache()


## Imports M3-05's canonical registry rows. Explicit bindings can use M2-05
## lot/station IDs and positions. Population presentation stays with M3-05.
func bind_population(population: Node, assignments: Dictionary = {}) -> bool:
	if not is_instance_valid(population) or not population.has_method("get_identity") or not population.is_ready():
		return false
	var registry: RefCounted = population.registry
	if not _population_digest.is_empty() and _population_digest != registry.digest:
		return false
	for id: String in registry.ids:
		var binding: Dictionary = assignments.get(id, {})
		if not binding.is_empty() and not _regions.has(str(binding.get("region", ""))):
			return false
		if _npc_states.has(id):
			var identity: Dictionary = population.get_identity(id)
			var saved: Dictionary = _npc_states[id]
			if saved.wardrobe_seed != str(identity.outfit_seed) or saved.appearance.loadout != identity.loadout:
				return false
	_population = weakref(population)
	_population_digest = registry.digest
	for id: String in registry.ids:
		if _npc_states.has(id):
			continue
		var identity: Dictionary = population.get_identity(id)
		var binding: Dictionary = assignments.get(id, {})
		var home: Vector3 = binding.get("home", identity.home)
		var work: Vector3 = binding.get("work", identity.work)
		var district: String = str(binding.get("region", _nearest_society_region(home)))
		var role: String = str(identity.occupation)
		var st := {
			"npc_id": id, "name_zh": id, "name_en": id, "district": district,
			"current_district": district, "role": role, "archetype": role, "faction_id": identity.faction_id,
			"trade_item": str(binding.get("trade_item", "flour_sacks")), "greeting_zh": "",
			"entry_id": "", "wearable_id": "", "wearable_slot": "", "is_guard": role == "guard",
			"is_caravan": false, "affinity": 10, "population": true,
			"appearance": {"race_id": identity.race_id, "loadout": identity.loadout,
				"dye_palette_id": identity.dye_palette_id, "height_permille": identity.height_permille},
			"schedule_offset_minutes": roundi(float(identity.schedule_offset_h) * 60.0),
		}
		_configure_resident(st, home, work, str(binding.get("home_lot_id", "home/" + id)),
			str(binding.get("workplace_id", "work/" + id)), str(identity.outfit_seed))
		_npc_states[id] = st
		_npc_known_rumors[id] = {}
	_refresh_schedule(false)
	return true


func _nearest_society_region(point: Vector3) -> String:
	var ids := _regions.keys()
	ids.sort()
	var best: String = ids[0]
	var distance := INF
	for id: String in ids:
		var site: Vector3 = _regions[id].market
		var candidate := site.distance_squared_to(point)
		if candidate < distance:
			best = id
			distance = candidate
	return best


func _configure_resident(st: Dictionary, home: Vector3, work: Vector3, lot: String, workplace: String, seed_value: String) -> void:
	var occupation := "townsfolk"
	var role: String = st.role
	if st.is_guard:
		occupation = "guard"
	elif st.is_caravan or role in ["scout", "ranger", "wilds_ranger"]:
		occupation = "traveler"
	elif role in ["merchant", "market_merchant", "harbor_merchant", "harbor"]:
		occupation = "merchant"
	elif st.archetype in ["artisan", "apprentice"] or role in ["smith", "alchemist", "mill_overseer"]:
		occupation = "artisan"
	st.merge({
		"home_pos": home, "work_pos": work, "home_lot_id": lot, "workplace_id": workplace,
		"wardrobe_seed": seed_value, "occupation": occupation, "profession": role,
		"relationships": {}, "inventory": {}, "quest_duties": {}, "activity": "sleep",
		"shift": "night_rest", "sheltered": false, "pos": home, "target_pos": home,
		"opens": 8, "closes": 17, "cadence": 3,
	}, true)
	if occupation == "merchant" or role == "caravan_merchant":
		st["shop"] = {"item": st.trade_item, "capacity": 12, "max_price": int(BASE_COMMODITIES.get(st.trade_item, {}).get("base_price", 100)) * 3}
	elif occupation == "artisan":
		if role.begins_with("baker"):
			st["craft"] = {"input": "flour_sacks", "output": "hearth_bread"}
		elif role.begins_with("alchemist"):
			st["craft"] = {"input": "wild_herbs", "output": "healing_draught"}
		elif role == "mill_overseer":
			st["craft"] = {"input": "grain", "output": "flour_sacks"}
		else:
			st["craft"] = {"input": "ore", "output": "iron_ingots"}


func bind_resident_places(id: String, lot_id: String, home: Vector3, station_id: String, work: Vector3) -> bool:
	var st: Dictionary = _find_resident_record(id)
	if st.is_empty() or lot_id.is_empty() or station_id.is_empty() or not home.is_finite() or not work.is_finite():
		return false
	st.home_lot_id = lot_id
	st.home_pos = home
	st.workplace_id = station_id
	st.work_pos = work
	_waypoints.erase(id)
	_refresh_schedule(false)
	return true


func bind_resident_quest_duty(id: String, flag: String, destination: Vector3) -> bool:
	var st: Dictionary = _find_resident_record(id)
	if st.is_empty() or flag.is_empty() or not destination.is_finite():
		return false
	st.quest_duties[flag] = destination
	return true


func set_resident_relationship(id: String, other_id: String, standing: int) -> bool:
	var st: Dictionary = _find_resident_record(id)
	var other: Dictionary = _find_resident_record(other_id)
	if id == other_id or st.is_empty() or other.is_empty():
		return false
	st.relationships[other_id] = clampi(standing, -100, 100)
	return true


func on_weather_changed(weather_id: String, region_id: String = "", at_minute: int = -1, event_id: String = "") -> bool:
	return _submit_world_input(region_id, at_minute, event_id,
		{"kind": "weather", "value": weather_id, "subject": "weather"})


func on_warfront_changed(region_id: String, alert: String, at_minute: int = -1, event_id: String = "") -> bool:
	return alert in ["peace", "alert", "raid"] and _submit_world_input(region_id, at_minute, event_id,
		{"kind": "warfront", "value": alert, "subject": "warfront"})


func on_price_shock(region_id: String, item_id: String, supply: int, demand: int, price_bps: int = 0, at_minute: int = -1, event_id: String = "") -> bool:
	if not _regions.has(region_id) or not _regions[region_id].goods.has(item_id) or supply < 0 or demand < 0:
		return false
	return _submit_world_input(region_id, at_minute, event_id, {"kind": "price", "subject": item_id,
		"supply": mini(supply, REGIONAL_STOCK_LIMIT), "demand": mini(demand, REGIONAL_STOCK_LIMIT),
		"value": clampi(price_bps, -30000, 30000)})


func on_quest_flag_changed(flag: String, enabled: bool, at_minute: int = -1, event_id: String = "") -> bool:
	return not flag.is_empty() and _submit_world_input("", at_minute, event_id,
		{"kind": "quest", "subject": flag, "value": enabled})


func _submit_world_input(region: String, minute: int, id: String, event: Dictionary) -> bool:
	if (not region.is_empty() and not _regions.has(region)) or (minute != -1 and minute <= _minute):
		return false
	event["region"] = region
	if minute == -1:
		_apply_world_input(event)
		_refresh_schedule(false)
		_sync_resident_nodes()
		return true
	var key := str(minute)
	var batch: Dictionary = _world_inputs.get_or_add(key, {})
	var event_id := id if not id.is_empty() else "%s/%s/%s" % [region, event.kind, event.subject]
	if batch.has(event_id):
		return batch[event_id] == event
	batch[event_id] = event
	return true


func _apply_world_input(event: Dictionary) -> void:
	var region_id: String = event.region
	if event.kind == "quest":
		if event.value:
			_quest_flags[event.subject] = true
		else:
			_quest_flags.erase(event.subject)
	elif event.kind == "weather" and region_id.is_empty():
		_weather_id = str(event.value)
		for region: Dictionary in _regions.values():
			region.weather = event.value
		_recompute_market_prices()
		var pop_w: Object = _population.get_ref() if _population != null else null
		if is_instance_valid(pop_w) and pop_w.has_method("set_weather"):
			pop_w.call("set_weather", _weather_id)
		if is_instance_valid(_owned_population) and _owned_population != pop_w:
			_owned_population.set_weather(_weather_id)
	elif not region_id.is_empty():
		var region: Dictionary = _regions[region_id]
		match str(event.kind):
			"weather": region.weather = event.value
			"warfront": region.alert = event.value
			"price":
				var good: Dictionary = region.goods[event.subject]
				good.supply = event.supply
				good.demand = event.demand
				good.price_bps = event.value
	if region_id.is_empty():
		for id: String in _regions:
			_record_region_event(id, "world_input", event.subject, 1)
	else:
		_record_region_event(region_id, "world_input", event.subject, 1)


## All regions share one causal clock because migration and trade cross
## boundaries. A region ID selects the returned journal. Retry the same
## target when a request exceeds the per-call seven-day budget.
func catch_up_region(region_id: String, target_minute: int) -> Dictionary:
	if not region_id.is_empty() and not _regions.has(region_id):
		return {"ok": false, "reason": "unknown_region"}
	var target := mini(target_minute, _minute + CATCH_UP_LIMIT)
	var event_minutes: Array[int] = []
	for key: String in _world_inputs:
		var minute := int(key)
		if minute <= target:
			event_minutes.append(minute)
	event_minutes.sort()
	var next_event := 0
	while _minute < target:
		@warning_ignore("integer_division")
		var next := mini(target, (_minute / 60 + 1) * 60)
		if next_event < event_minutes.size():
			next = mini(next, event_minutes[next_event])
		_minute = next
		_time_of_day_hours = float(_minute % MINUTES_PER_DAY) / 60.0
		var has_input := next_event < event_minutes.size() and next == event_minutes[next_event]
		if has_input:
			var batch: Dictionary = _world_inputs[str(next)]
			var ids := batch.keys()
			ids.sort()
			_world_inputs.erase(str(next))
			next_event += 1
			for id: String in ids:
				_apply_world_input(batch[id])
		if _minute % MINUTES_PER_DAY == 0:
			_advance_society_day()
		if _minute % 60 == 0 or has_input:
			_refresh_schedule(_minute % 60 == 0)
		_update_caravan_projection()
	_sync_resident_nodes()
	_sync_population_clock()
	return {"ok": true, "minute": _minute, "complete": _minute >= target_minute,
		"summary": get_society_region_summary(region_id)}


func get_society_region_summary(id: String) -> Dictionary:
	if not _regions.has(id):
		return {}
	var region: Dictionary = _regions[id]
	return {"counts": region.counts.duplicate(true), "recent": region.recent.duplicate(true),
		"weather": region.weather, "alert": region.alert}


func _record_region_event(id: String, kind: String, subject: String, quantity: int) -> void:
	var region: Dictionary = _regions[id]
	region.counts[kind] = int(region.counts.get(kind, 0)) + quantity
	var recent: Array = region.recent
	if recent.size() >= 128:
		recent.pop_front()
	recent.append({"minute": _minute, "kind": kind, "subject": subject, "quantity": quantity})


func _advance_society_day() -> void:
	for id: String in _regions:
		var region: Dictionary = _regions[id]
		for good: Dictionary in region.goods.values():
			var delivered := int(good.daily_supply)
			if region.alert == "raid":
				delivered = 0
			elif region.weather in ["storm", "ash_storm", "snow"]:
				@warning_ignore("integer_division")
				delivered /= 2
			good.supply = mini(REGIONAL_STOCK_LIMIT, int(good.supply) + delivered)
	var faction_ids := _factions.keys()
	faction_ids.sort()
	for id: String in faction_ids:
		var standing := get_faction_standing(id)
		_factions[id].standing = standing - signi(standing)
		if standing != 0:
			_record_region_event("market_plaza", "faction_drift", id, 1)
	_recompute_market_prices()
	for id: String in get_all_npc_ids():
		var st: Dictionary = _npc_states[id]
		if st.is_guard:
			continue
		var current: String = st.current_district
		var region: Dictionary = _regions[current]
		var home: String = st.district
		var destination := _safe_return_hop(current, home) if current != home else ""
		if destination.is_empty() and not _safe_region(current):
			for neighbor: String in region.neighbors:
				if _safe_region(neighbor):
					destination = neighbor
					break
		if not destination.is_empty():
			st.current_district = destination
			_record_region_event(current, "departure", id, 1)
			_record_region_event(destination, "arrival", id, 1)


func _safe_return_hop(current: String, home: String) -> String:
	if not _safe_region(home):
		return ""
	var queue: Array[String] = []
	var visited: Dictionary = {current: ""}
	for neighbor: String in _regions[current].neighbors:
		if not visited.has(neighbor) and _safe_region(neighbor):
			queue.append(neighbor)
			visited[neighbor] = neighbor
	var index := 0
	while index < queue.size():
		var id := queue[index]
		index += 1
		if id == home:
			return visited[id]
		for neighbor: String in _regions[id].neighbors:
			if not visited.has(neighbor) and _safe_region(neighbor):
				queue.append(neighbor)
				visited[neighbor] = visited[id]
	return ""


func _safe_region(id: String) -> bool:
	return _regions.has(id) and _regions[id].alert != "raid" and not _regions[id].weather in ["storm", "ash_storm"]


func _refresh_schedule(hourly: bool) -> void:
	_sheltered_count = 0
	for id: String in get_all_npc_ids():
		var st: Dictionary = _npc_states[id]
		var region: Dictionary = _regions[st.current_district]
		@warning_ignore("integer_division")
		var hour := posmod(_minute + int(st.get("schedule_offset_minutes", 0)), MINUTES_PER_DAY) / 60
		var task := _resident_activity(st, region, hour)
		var target: Vector3 = st.work_pos
		var shift := _compute_shift(_time_of_day_hours)
		var sheltered := false
		match task:
			"sleep", "commute_home":
				target = st.home_pos
			"market", "seek_supplies":
				target = region.market
			"social":
				target = region.tavern
			"shelter", "evacuate":
				sheltered = true
				target = region.shelter
				shift = "rain_shelter" if task == "shelter" else "evacuate"
			"respond_to_alert":
				target = region.muster
			"patrol":
				target = [st.work_pos, region.muster, region.market][hour % 3]
				if shift == "night_rest":
					shift = "night_torch_patrol"
			"quest_duty":
				target = st.quest_duties[_active_resident_quest(st)]
			"travel":
				if st.is_caravan:
					shift = "caravan_transit"
				else:
					target = region.market if hour % 2 == 0 else st.work_pos
		var work_due := hourly and (hour - int(st.opens)) % int(st.cadence) == 0
		if task == "shop":
			if not _update_shop(st, region, work_due):
				task = "seek_supplies"
				target = region.market
		elif task == "craft" and not _update_craft(st, region, work_due):
			task = "seek_supplies"
			target = region.market
		st.activity = task
		st.shift = shift
		st.target_pos = target
		st.sheltered = sheltered
		_sheltered_count += int(sheltered)
	if _regional_world_active:
		_refresh_regional_schedules(hourly)
	if hourly and _minute % MINUTES_PER_DAY >= 20 * 60 and _minute % MINUTES_PER_DAY < 22 * 60:
		_tick_gossip_propagation()


func _active_resident_quest(st: Dictionary) -> String:
	var flags: Array = st.quest_duties.keys()
	flags.sort()
	for flag: String in flags:
		if _quest_flags.has(flag):
			return flag
	return ""


func _resident_activity(st: Dictionary, region: Dictionary, hour: int) -> String:
	if st.is_guard and region.alert != "peace":
		return "respond_to_alert"
	if st.current_district != st.district or region.alert == "raid":
		return "evacuate"
	if hour < 5 or hour >= 22:
		return "sleep"
	if region.weather in ["snow", "ash_storm", "storm"] or (region.weather == "rain" and not st.is_guard):
		return "shelter"
	if not _active_resident_quest(st).is_empty():
		return "quest_duty"
	if hour < int(st.opens):
		return "commute_out"
	if hour == int(st.closes):
		return "commute_home"
	if hour > int(st.closes):
		return "social"
	if st.occupation in ["townsfolk", "traveler"]:
		var staple: Dictionary = region.goods.get(region.get("staple", ""), {})
		if not staple.is_empty() and (int(staple.supply) == 0 or _regional_price(staple) > 2 * int(staple.base_price)):
			return "seek_supplies"
	match str(st.occupation):
		"merchant": return "shop"
		"artisan": return "craft"
		"guard": return "patrol"
		"traveler": return "travel"
	return "market" if hour == 12 else "work"


func _regional_price(good: Dictionary) -> int:
	@warning_ignore("integer_division")
	var scarcity := mini(25000, int(good.demand) * 5000 / maxi(1, int(good.supply)))
	@warning_ignore("integer_division")
	return maxi(1, int(good.base_price) * clampi(7500 + scarcity + int(good.price_bps), 1000, 60000) / 10000)


func _update_shop(st: Dictionary, region: Dictionary, due: bool) -> bool:
	var shop: Dictionary = st.shop
	var item: String = shop.item
	var good: Dictionary = region.goods.get(item, {})
	var quantity := int(st.inventory.get(item, 0))
	if due and not good.is_empty() and _regional_price(good) <= int(shop.max_price):
		var delivered := mini(maxi(0, int(shop.capacity) - quantity), int(good.supply))
		if delivered > 0:
			good.supply -= delivered
			quantity += delivered
			st.inventory[item] = quantity
			_record_region_event(st.current_district, "restock", item, delivered)
	return quantity > 0


func _update_craft(st: Dictionary, region: Dictionary, due: bool) -> bool:
	var recipe: Dictionary = st.craft
	var material: Dictionary = region.goods.get(recipe.input, {})
	if material.is_empty() or int(material.supply) < 2:
		return false
	if due:
		material.supply -= 2
		st.inventory[recipe.output] = int(st.inventory.get(recipe.output, 0)) + 3
		_record_region_event(st.current_district, "production", recipe.output, 3)
	return true


func deliver_craft_output(id: String, quantity: int) -> bool:
	var st: Dictionary = _find_resident_record(id)
	if not st.has("craft") or quantity <= 0:
		return false
	var item: String = st.craft.output
	var available := int(st.inventory.get(item, 0))
	var good: Dictionary = _regions[st.current_district].goods.get(item, {})
	if quantity > available or good.is_empty() or quantity > REGIONAL_STOCK_LIMIT - int(good.supply):
		return false
	st.inventory[item] = available - quantity
	good.supply += quantity
	return true


func get_resident_shop(id: String) -> Dictionary:
	var st: Dictionary = _find_resident_record(id)
	if not st.has("shop"):
		return {}
	var item: String = st.shop.item
	var good: Dictionary = _regions[st.current_district].goods.get(item, {})
	return {"stall_id": st.workplace_id, "opens": st.opens, "closes": st.closes, "item_id": item,
		"open": st.activity == "shop", "stock": int(st.inventory.get(item, 0)),
		"unit_price": _regional_price(good) if not good.is_empty() else 0}


func execute_resident_shop_purchase(id: String, quantity: int) -> Dictionary:
	var offer := get_resident_shop(id)
	if offer.is_empty() or not offer.open or quantity <= 0 or quantity > int(offer.stock):
		return {"ok": false, "reason": "shop_unavailable"}
	var st: Dictionary = _find_resident_record(id)
	st.inventory[offer.item_id] -= quantity
	_refresh_schedule(false)
	return {"ok": true, "item_id": offer.item_id, "qty": quantity, "total_price": quantity * int(offer.unit_price)}


func _update_caravan_projection() -> void:
	var hour := _time_of_day_hours
	_caravan_progress_01 = clampf((hour - 8.0) / 2.0, 0.0, 1.0) if hour < 15.0 else clampf((17.0 - hour) / 2.0, 0.0, 1.0)
	_caravan_direction = 1 if hour < 15.0 or hour >= 17.0 else -1
	if _minute % MINUTES_PER_DAY in [600, 1020] and _safe_region("wilds_camp") and _safe_region("market_plaza"):
		_caravan_trip_count += 1
		_on_caravan_arrival("market_plaza" if hour < 15.0 else "wilds_camp")
		_dispatch_rust_hub_caravan_sync("caravan_wilds_market", _weather_id in ["rain", "storm", "ash_storm"])
	if _regional_world_active:
		_step_regional_trade_caravans()


func _sync_resident_nodes() -> void:
	for id: String in _npc_nodes.keys():
		var st: Dictionary = _npc_states.get(id, {})
		if st.is_empty() or _region_tiers.get(st.current_district) == "dormant":
			var node: Node = _npc_nodes[id]
			_npc_nodes.erase(id)
			_waypoints.erase(id)
			if is_instance_valid(node):
				node.free()
	_spawn_resident_nodes()
	if _regional_world_active:
		_sync_regional_resident_nodes()


func _sync_population_clock() -> void:
	var population: Object = _population.get_ref() if _population != null else null
	if is_instance_valid(population):
		population.world_hours = float(_minute) / 60.0


static func _nav_path_cache_key(origin_global: Vector3, target_global: Vector3) -> String:
	return "%d,%d,%d>%d,%d,%d" % [
		floori(origin_global.x / PATH_CACHE_CELL_M),
		floori(origin_global.y / PATH_CACHE_CELL_M),
		floori(origin_global.z / PATH_CACHE_CELL_M),
		floori(target_global.x / PATH_CACHE_CELL_M),
		floori(target_global.y / PATH_CACHE_CELL_M),
		floori(target_global.z / PATH_CACHE_CELL_M),
	]


func _clear_nav_path_cache() -> void:
	_nav_path_cache.clear()
	_nav_path_sync_calls_last_frame = 0


func _get_cached_nav_path(cache_key: String) -> Variant:
	if not _nav_path_cache.has(cache_key):
		return null
	var pts: PackedVector3Array = _nav_path_cache[cache_key] as PackedVector3Array
	# Godot 4 Dictionary preserves insertion order: erase+reinsert promotes key to MRU tail in O(1).
	_nav_path_cache.erase(cache_key)
	_nav_path_cache[cache_key] = pts
	_nav_path_cache_hits += 1
	return pts


func _put_cached_nav_path(cache_key: String, points: PackedVector3Array) -> void:
	if _nav_path_cache.has(cache_key):
		_nav_path_cache.erase(cache_key)
	while _nav_path_cache.size() >= PATH_CACHE_MAX_ENTRIES:
		for oldest_key: Variant in _nav_path_cache:
			_nav_path_cache.erase(oldest_key)
			_nav_path_evictions_total += 1
			break
	_nav_path_cache[cache_key] = points


func get_navigation_path_cache_stats() -> Dictionary:
	return {
		"cache_size": _nav_path_cache.size(),
		"cache_cap": PATH_CACHE_MAX_ENTRIES,
		"cell_size_m": PATH_CACHE_CELL_M,
		"max_sync_paths_per_frame": MAX_SYNC_PATHS_PER_FRAME,
		"hits": _nav_path_cache_hits,
		"misses": _nav_path_cache_misses,
		"sync_calls_total": _nav_path_sync_calls_total,
		"sync_calls_last_frame": _nav_path_sync_calls_last_frame,
		"deferred_total": _nav_path_deferred_total,
		"evictions_total": _nav_path_evictions_total,
	}


func _step_resident_views(delta: float) -> void:
	var nav: Object = _navigation.get_ref() if _navigation != null else null
	var has_navigation: bool = _navigation_ready(nav)
	_mid_view_accum += delta
	var mid_delta := 0.0
	if _mid_view_accum >= 0.25:
		mid_delta = _mid_view_accum
		_mid_view_accum = 0.0
	var sync_paths_this_frame: int = 0
	_prune_society_disturbances()
	var wet_now: bool = _weather_id in ["rain", "storm", "heavy_rain", "ash_storm", "snow", "blizzard"]
	for id: String in _npc_nodes:
		var st: Dictionary = _npc_states[id]
		var here: Vector3 = st.pos
		var target: Vector3 = st.target_pos
		var speed_mul: float = 1.0
		var dist_ov: Dictionary = _disturbance_overrides.get(id, {}) as Dictionary
		if not dist_ov.is_empty():
			target = dist_ov.target_pos
			speed_mul = 1.75 if str(dist_ov.state) == "civilian_flee" else 1.65
		elif st.activity == "travel" and st.is_caravan:
			target = _sample_caravan_corridor(_caravan_progress_01)
		elif wet_now and st.activity == "shelter" and not bool(st.get("is_guard", false)):
			speed_mul = 1.55
		var view_delta := mid_delta if _region_tiers.get(st.current_district) == "mid" else delta
		if view_delta == 0.0:
			continue
		if has_navigation and here.distance_to(target) > 0.25:
			var route: Dictionary = _waypoints.get(id, {})
			if route.get("target") != target:
				var g_here: Vector3 = to_global(here)
				var g_target: Vector3 = to_global(target)
				var cache_key: String = _nav_path_cache_key(g_here, g_target)
				var cached_pts: Variant = _get_cached_nav_path(cache_key)
				if cached_pts is PackedVector3Array:
					route = {"target": target, "points": cached_pts as PackedVector3Array, "index": 0}
					_waypoints[id] = route
				elif sync_paths_this_frame < MAX_SYNC_PATHS_PER_FRAME:
					var computed_pts: PackedVector3Array = nav.find_path_m2_07(g_here, g_target)
					sync_paths_this_frame += 1
					_nav_path_sync_calls_total += 1
					_nav_path_cache_misses += 1
					_put_cached_nav_path(cache_key, computed_pts)
					route = {"target": target, "points": computed_pts, "index": 0}
					_waypoints[id] = route
				else:
					_nav_path_deferred_total += 1
			if not route.is_empty():
				var points: PackedVector3Array = route.get("points", PackedVector3Array()) as PackedVector3Array
				var index: int = int(route.get("index", 0))
				if index < points.size():
					var waypoint := to_local(points[index])
					here = here.move_toward(waypoint, 3.0 * speed_mul * view_delta)
					if here.distance_to(waypoint) < 0.1:
						route["index"] = index + 1
		else:
			here = here.lerp(target, clampf(view_delta * 1.8 * speed_mul, 0.0, 1.0))
		st.pos = here
		(_npc_nodes[id] as Node3D).position = here
	_nav_path_sync_calls_last_frame = sync_paths_this_frame
	for rid_v: Variant in _regional_npc_nodes.keys():
		var rid: String = str(rid_v)
		if not _regional_residents.has(rid):
			continue
		var rst: Dictionary = _regional_residents[rid] as Dictionary
		var r_delta: float = mid_delta if str(_region_tiers.get(rst.get("current_district", ""), "dormant")) == "mid" else delta
		if r_delta <= 0.0:
			continue
		var r_here: Vector3 = rst["pos"] as Vector3
		var r_target: Vector3 = rst["target_pos"] as Vector3
		r_here = r_here.lerp(r_target, clampf(r_delta * 1.8, 0.0, 1.0))
		rst["pos"] = r_here
		var rnode: Variant = _regional_npc_nodes[rid]
		if rnode is Node3D and is_instance_valid(rnode):
			(rnode as Node3D).position = r_here


func create_population(world_seed: int, count: int = 1000, options: Dictionary = {}, assignments: Dictionary = {}) -> Node:
	if is_instance_valid(_owned_population):
		return null
	var view := SocietyPopulation.new()
	view.name = "SocietyPopulation"
	view.society = weakref(self)
	add_child(view)
	var setup_options := options.merged({"world_hours": float(_minute) / 60.0, "hours_per_second": 0.0}, true)
	if not view.setup(world_seed, count, setup_options) or not bind_population(view, assignments):
		view.free()
		return null
	_owned_population = view
	return view


func step_population_view(delta: float, player_position: Vector3, wind: Vector3 = Vector3.ZERO) -> void:
	if is_instance_valid(_owned_population):
		_sync_population_clock()
		_owned_population.step(delta, player_position, wind)


## Notifies both named living-society residents and any bound 1,000-resident
## crowd runtime of a local combat, fire, or danger disturbance.
## Nearby civilians flee/cower away while guards alert and converge.
func notify_world_disturbance(
	world_pos: Vector3,
	kind: String = "combat",
	radius_m: float = 35.0,
	duration_s: float = 20.0
) -> Dictionary:
	var clean_kind: String = kind.strip_edges().to_lower()
	if clean_kind.is_empty():
		clean_kind = "combat"
	var safe_r: float = clampf(radius_m, 4.0, 250.0)
	var safe_dur: float = clampf(duration_s, 1.0, 180.0)
	var expires_at: float = _sim_time_s + safe_dur
	_active_disturbances.append({
		"pos": world_pos,
		"kind": clean_kind,
		"radius_m": safe_r,
		"expires_at_s": expires_at,
	})
	if _active_disturbances.size() > 8:
		_active_disturbances.pop_front()

	var r_sq: float = safe_r * safe_r
	var named_fleeing: int = 0
	var named_converging: int = 0
	for id: String in get_all_npc_ids():
		var st: Dictionary = _npc_states[id]
		if bool(st.get("population", false)):
			continue
		if not bool(st.get("is_guard", false)) and str(st.get("activity", "")) == "sleep":
			continue
		var pos: Vector3 = st.pos
		if pos.distance_squared_to(world_pos) > r_sq:
			continue
		var delta := pos - world_pos
		delta.y = 0.0
		var dir := delta.normalized() if delta.length_squared() > 1e-4 else Vector3(1.0, 0.0, 0.0)
		if bool(st.get("is_guard", false)):
			_disturbance_overrides[id] = {
				"state": "guard_converge",
				"target_pos": world_pos + dir * 3.5,
				"expires_at_s": expires_at,
			}
			named_converging += 1
		else:
			var shelter_pt: Vector3 = (_regions.get(st.current_district, {}) as Dictionary).get("shelter", st.home_pos)
			var escape_pt := (world_pos + dir * (safe_r + 12.0)).lerp(shelter_pt, 0.25)
			_disturbance_overrides[id] = {
				"state": "civilian_flee",
				"target_pos": escape_pt,
				"expires_at_s": expires_at,
			}
			named_fleeing += 1

	var pop_res: Dictionary = {}
	var pop_ref: Object = _population.get_ref() if _population != null else null
	if is_instance_valid(pop_ref) and pop_ref.has_method("notify_world_disturbance"):
		pop_res = pop_ref.call("notify_world_disturbance", world_pos, clean_kind, safe_r, safe_dur) as Dictionary
	elif is_instance_valid(_owned_population):
		pop_res = _owned_population.notify_world_disturbance(world_pos, clean_kind, safe_r, safe_dur)

	return {
		"ok": true,
		"kind": clean_kind,
		"world_pos": world_pos,
		"radius_m": safe_r,
		"named_civilians_fleeing": named_fleeing,
		"named_guards_converging": named_converging,
		"population_affected": int(pop_res.get("affected_count", 0)),
		"civilians_fleeing": named_fleeing + int(pop_res.get("civilians_fleeing", 0)) + int(pop_res.get("civilians_cowering", 0)),
		"guards_converging": named_converging + int(pop_res.get("guards_converging", 0)) + int(pop_res.get("guards_engaging", 0)),
	}


func clear_world_disturbances() -> void:
	_active_disturbances.clear()
	_disturbance_overrides.clear()
	var pop_ref: Object = _population.get_ref() if _population != null else null
	if is_instance_valid(pop_ref) and pop_ref.has_method("clear_world_disturbances"):
		pop_ref.call("clear_world_disturbances")
	elif is_instance_valid(_owned_population):
		_owned_population.clear_world_disturbances()


func get_active_disturbances() -> Array[Dictionary]:
	_prune_society_disturbances()
	return _active_disturbances.duplicate(true)


func get_resident_disturbance_state(npc_id: String) -> String:
	_prune_society_disturbances()
	if _disturbance_overrides.has(npc_id):
		return str((_disturbance_overrides[npc_id] as Dictionary).get("state", ""))
	return ""


func _prune_society_disturbances() -> void:
	for k: int in range(_active_disturbances.size() - 1, -1, -1):
		if _sim_time_s >= float((_active_disturbances[k] as Dictionary).get("expires_at_s", 0.0)):
			_active_disturbances.remove_at(k)
	for id: String in _disturbance_overrides.keys():
		if _sim_time_s >= float((_disturbance_overrides[id] as Dictionary).get("expires_at_s", 0.0)):
			_disturbance_overrides.erase(id)


func get_day_period_state(hour: float = -1.0) -> Dictionary:
	var h: float = fposmod(hour if hour >= 0.0 else _time_of_day_hours, 24.0)
	var period := "night"
	if h >= 5.5 and h < 8.0:
		period = "dawn"
	elif h >= 8.0 and h < 17.5:
		period = "daytime"
	elif h >= 17.5 and h < 20.5:
		period = "dusk"
	var outdoor := 0
	var indoor := 0
	var sheltering := 0
	var lantern_guards := 0
	for id: String in get_all_npc_ids():
		var st: Dictionary = _npc_states[id]
		if bool(st.get("population", false)):
			continue
		var act := str(st.get("activity", "sleep"))
		if act == "sleep":
			indoor += 1
		else:
			outdoor += 1
		if bool(st.get("sheltered", false)):
			sheltering += 1
		if bool(st.get("is_guard", false)) and act == "patrol" and (period == "dusk" or period == "night"):
			lantern_guards += 1
	return {
		"hour": h,
		"day_period": period,
		"weather_id": _weather_id,
		"named_outdoor": outdoor,
		"named_indoor": indoor,
		"named_sheltering": sheltering,
		"named_lantern_guards": lantern_guards,
		"active_disturbances": _active_disturbances.size(),
	}


func _population_region_tier(id: String) -> String:
	var st: Dictionary = _npc_states.get(id, {})
	return str(_region_tiers.get(st.get("current_district", ""), "near"))


func _population_position(id: String) -> Vector3:
	var st: Dictionary = _npc_states[id]
	var target: Vector3 = st.target_pos
	if not st.activity in ["commute_out", "commute_home"]:
		return target
	var outward: bool = st.activity == "commute_out"
	var start: Vector3 = st.home_pos if outward else st.work_pos
	var local_hour := float(posmod(_minute + int(st.get("schedule_offset_minutes", 0)), MINUTES_PER_DAY)) / 60.0
	var progress := inverse_lerp(5.0, float(st.opens), local_hour) if outward else local_hour - float(st.closes)
	progress = clampf(progress, 0.0, 1.0)
	var nav: Object = _navigation.get_ref() if _navigation != null else null
	if not _navigation_ready(nav):
		return start.lerp(target, progress)
	var route: Dictionary = _waypoints.get(id, {})
	if route.get("target") != target:
		var g_start: Vector3 = to_global(start)
		var g_target: Vector3 = to_global(target)
		var cache_key: String = _nav_path_cache_key(g_start, g_target)
		var cached_pts: Variant = _get_cached_nav_path(cache_key)
		var pts: PackedVector3Array
		if cached_pts is PackedVector3Array:
			pts = cached_pts as PackedVector3Array
		else:
			pts = nav.find_path_m2_07(g_start, g_target)
			_nav_path_sync_calls_total += 1
			_nav_path_cache_misses += 1
			_put_cached_nav_path(cache_key, pts)
		route = {"target": target, "points": pts}
		_waypoints[id] = route
	var points: PackedVector3Array = route.points
	if points.is_empty():
		return start
	var scaled := progress * float(points.size() - 1)
	var index := floori(scaled)
	return to_local(points[index].lerp(points[mini(index + 1, points.size() - 1)], scaled - float(index)))


static func _encode_point(point: Vector3) -> Array:
	return [point.x, point.y, point.z]


static func _valid_point(value: Variant) -> bool:
	if not value is Array or value.size() != 3:
		return false
	for coordinate: Variant in value:
		if not (coordinate is int or coordinate is float) or not is_finite(float(coordinate)):
			return false
	return true


static func _decode_point(point: Array) -> Vector3:
	return Vector3(float(point[0]), float(point[1]), float(point[2]))


## JSON.parse_string represents every number as a float. Encode exact whole
## values consistently before hashing or writing the same snapshot again.
static func _canonical_numbers(value: Variant) -> Variant:
	if value is Dictionary:
		var out: Dictionary = {}
		for key: Variant in value:
			out[key] = _canonical_numbers(value[key])
		return out
	if value is Array:
		var out: Array = []
		out.resize(value.size())
		for index: int in value.size():
			out[index] = _canonical_numbers(value[index])
		return out
	if value is float and absf(value) <= 9007199254740991.0 and value == floor(value):
		return int(value)
	return value


## JSON-safe canonical state. Export_state also keeps the original per-frame
## positions so older hub saves and consumers can retain their view continuity.
func capture_society_state() -> Dictionary:
	var residents: Dictionary = _npc_states.duplicate(true)
	for st: Dictionary in residents.values():
		for field: String in ["home_pos", "work_pos", "target_pos"]:
			st[field] = _encode_point(st[field])
		for flag: String in st.quest_duties:
			st.quest_duties[flag] = _encode_point(st.quest_duties[flag])
		st.erase("pos")
		st.erase("patrol_phase")
	var regions: Dictionary = _regions.duplicate(true)
	for region: Dictionary in regions.values():
		for field: String in ["market", "shelter", "tavern", "muster"]:
			region[field] = _encode_point(region[field])
	var snapshot: Dictionary = {
		"version": 1, "minute": _minute, "minute_fraction": _minute_fraction, "weather": _weather_id,
		"caravan_trip_count": _caravan_trip_count, "regions": regions,
		"residents": residents, "quest_flags": _quest_flags.duplicate(true),
		"world_inputs": _world_inputs.duplicate(true), "population_digest": _population_digest,
		"factions": _factions.duplicate(true), "commodities": _commodities.duplicate(true),
		"rumors": _rumors.duplicate(true), "knowledge": _npc_known_rumors.duplicate(true),
	}
	if _regional_world_active:
		var reg_residents: Dictionary = _regional_residents.duplicate(true)
		for rst: Dictionary in reg_residents.values():
			for field: String in ["home_pos", "work_pos", "target_pos"]:
				rst[field] = _encode_point(rst[field])
			for flag: String in rst.quest_duties:
				rst.quest_duties[flag] = _encode_point(rst.quest_duties[flag])
			rst.erase("pos")
			rst.erase("patrol_phase")
		var caravans_ser: Dictionary = {}
		var cids: Array = _world_trade_caravans.keys()
		cids.sort()
		for cid_v: Variant in cids:
			var cid_s: String = str(cid_v)
			var cv: Dictionary = (_world_trade_caravans[cid_s] as Dictionary).duplicate(true)
			var wps_enc: Array = []
			for wp_v: Variant in (cv.get("waypoints", []) as Array):
				if wp_v is Vector3:
					wps_enc.append(_encode_point(wp_v as Vector3))
			cv["waypoints"] = wps_enc
			if cv.get("pos", null) is Vector3:
				cv["pos"] = _encode_point(cv["pos"] as Vector3)
			caravans_ser[cid_s] = cv
		var meta_ser: Dictionary = {}
		var mids: Array = _settlement_meta.keys()
		mids.sort()
		for mid_v: Variant in mids:
			var mid_s: String = str(mid_v)
			var md: Dictionary = (_settlement_meta[mid_s] as Dictionary).duplicate(true)
			if md.get("pos", null) is Vector3:
				md["pos"] = _encode_point(md["pos"] as Vector3)
			meta_ser[mid_s] = md
		snapshot["regional_world_active"] = true
		snapshot["regional_residents"] = reg_residents
		snapshot["world_trade_caravans"] = caravans_ser
		snapshot["settlement_meta"] = meta_ser
	return _canonical_numbers(snapshot)


func restore_society_state(data: Dictionary) -> bool:
	if data.get("version") != 1 or not data.get("minute") is int and not data.get("minute") is float:
		return false
	var minute := int(data.minute)
	if minute < 0 or float(data.minute) != float(minute):
		return false
	for field: String in ["regions", "residents", "quest_flags", "world_inputs", "factions", "commodities", "rumors", "knowledge"]:
		if not data.get(field) is Dictionary:
			return false
	var fraction := float(data.get("minute_fraction", 0.0))
	if not is_finite(fraction) or fraction < 0.0 or fraction >= 1.0:
		return false
	if not _population_digest.is_empty() and str(data.get("population_digest", "")) != _population_digest:
		return false
	var regions: Dictionary = data.regions.duplicate(true)
	for id: String in DISTRICTS:
		if not regions.has(id):
			return false
	for id: Variant in regions:
		if not id is String or not regions[id] is Dictionary:
			return false
		var region: Dictionary = regions[id]
		for field: String in ["market", "shelter", "tavern", "muster"]:
			if not _valid_point(region.get(field)):
				return false
			region[field] = _decode_point(region[field])
		if not region.get("goods") is Dictionary or not region.get("neighbors") is Array 				or not region.get("counts") is Dictionary or not region.get("recent") is Array 				or not region.get("weather") is String or not region.get("alert") in ["peace", "alert", "raid"]:
			return false
		for good: Variant in region.goods.values():
			if not good is Dictionary or not good.has_all(["supply", "demand", "daily_supply", "base_price", "price_bps"]):
				return false
	var residents: Dictionary = data.residents.duplicate(true)
	for spec: Dictionary in NPC_ROSTER_SPECS:
		if not residents.has(spec.npc_id):
			return false
	for id: Variant in residents:
		if not id is String or not residents[id] is Dictionary:
			return false
		var st: Dictionary = residents[id]
		if st.get("npc_id") != id or not regions.has(st.get("district")) or not regions.has(st.get("current_district")) 				or not st.get("inventory") is Dictionary or not st.get("relationships") is Dictionary 				or not st.get("quest_duties") is Dictionary or int(st.get("cadence", 0)) < 1 				or not data.knowledge.get(id) is Dictionary 				or not st.has_all(["home_lot_id", "workplace_id", "wardrobe_seed", "occupation", "activity",
					"shift", "sheltered", "opens", "closes", "entry_id", "wearable_id", "role", "is_guard", "is_caravan"]):
			return false
		for field: String in ["home_pos", "work_pos", "target_pos"]:
			if not _valid_point(st.get(field)):
				return false
			st[field] = _decode_point(st[field])
		for flag: String in st.quest_duties:
			if not _valid_point(st.quest_duties[flag]):
				return false
			st.quest_duties[flag] = _decode_point(st.quest_duties[flag])
		st["pos"] = st.target_pos
	for key: Variant in data.world_inputs:
		if not key is String or not key.is_valid_int() or int(key) <= minute or not data.world_inputs[key] is Dictionary:
			return false
		for event: Variant in data.world_inputs[key].values():
			if not event is Dictionary or not event.has_all(["kind", "region", "subject", "value"]):
				return false
			if event.region != "" and not regions.has(event.region):
				return false
			if event.kind == "price" and (event.region == "" or not regions[event.region].goods.has(event.subject)
					or not event.has_all(["supply", "demand"])):
				return false
	if is_instance_valid(_owned_population) and _owned_population.registry.digest != data.get("population_digest"):
		return false

	var restored_regional_active: bool = bool(data.get("regional_world_active", false))
	var restored_regional_residents: Dictionary = {}
	var restored_trade_caravans: Dictionary = {}
	var restored_settlement_meta: Dictionary = {}
	if restored_regional_active:
		if not (data.get("regional_residents", null) is Dictionary):
			return false
		var r_in: Dictionary = (data["regional_residents"] as Dictionary).duplicate(true)
		for rid_v: Variant in r_in:
			if not (rid_v is String) or not (r_in[rid_v] is Dictionary):
				return false
			var rst: Dictionary = r_in[rid_v] as Dictionary
			if not regions.has(rst.get("district")) or not regions.has(rst.get("current_district")):
				return false
			for field: String in ["home_pos", "work_pos", "target_pos"]:
				if not _valid_point(rst.get(field)):
					return false
				rst[field] = _decode_point(rst[field])
			for flag: String in (rst.get("quest_duties", {}) as Dictionary):
				if not _valid_point(rst.quest_duties[flag]):
					return false
				rst.quest_duties[flag] = _decode_point(rst.quest_duties[flag])
			rst["pos"] = rst["target_pos"]
			restored_regional_residents[str(rid_v)] = rst
		if data.get("world_trade_caravans", null) is Dictionary:
			var c_in: Dictionary = (data["world_trade_caravans"] as Dictionary).duplicate(true)
			for cid_v: Variant in c_in:
				if c_in[cid_v] is Dictionary:
					var cv: Dictionary = c_in[cid_v] as Dictionary
					var wps_dec: Array[Vector3] = []
					for wp_raw: Variant in (cv.get("waypoints", []) as Array):
						if _valid_point(wp_raw):
							wps_dec.append(_decode_point(wp_raw))
					cv["waypoints"] = wps_dec
					if _valid_point(cv.get("pos")):
						cv["pos"] = _decode_point(cv["pos"])
					restored_trade_caravans[str(cid_v)] = cv
		if data.get("settlement_meta", null) is Dictionary:
			var m_in: Dictionary = (data["settlement_meta"] as Dictionary).duplicate(true)
			for mid_v: Variant in m_in:
				if m_in[mid_v] is Dictionary:
					var md: Dictionary = m_in[mid_v] as Dictionary
					if _valid_point(md.get("pos")):
						md["pos"] = _decode_point(md["pos"])
					restored_settlement_meta[str(mid_v)] = md

	_minute = minute
	_minute_fraction = fraction
	_time_of_day_hours = float(_minute % MINUTES_PER_DAY) / 60.0
	_weather_id = str(data.get("weather", "clear"))
	_caravan_trip_count = int(data.get("caravan_trip_count", 0))
	_regions = regions
	_npc_states = residents
	_factions = data.factions.duplicate(true)
	_commodities = data.commodities.duplicate(true)
	_rumors = data.rumors.duplicate(true)
	_npc_known_rumors = data.knowledge.duplicate(true)
	_world_inputs = data.world_inputs.duplicate(true)
	_quest_flags = data.quest_flags.duplicate(true)
	_population_digest = str(data.get("population_digest", ""))
	_regional_world_active = restored_regional_active
	_regional_residents = restored_regional_residents
	_world_trade_caravans = restored_trade_caravans
	_settlement_meta = restored_settlement_meta
	_sheltered_count = 0
	for st: Dictionary in _npc_states.values():
		_sheltered_count += int(st.sheltered)
	for id: String in _npc_nodes:
		var node: Node = _npc_nodes[id]
		if is_instance_valid(node):
			node.free()
	_npc_nodes.clear()
	for rid_n: Variant in _regional_npc_nodes:
		var rnode: Node = _regional_npc_nodes[rid_n]
		if is_instance_valid(rnode):
			rnode.free()
	_regional_npc_nodes.clear()
	_waypoints.clear()
	_clear_nav_path_cache()
	_sync_resident_nodes()
	_sync_population_clock()
	return true


static func _navigation_ready(nav: Object) -> bool:
	return is_instance_valid(nav) and nav.has_method("find_path_m2_07") \
		and nav.has_method("is_bearing_navigation_ready_m2_07") and nav.is_bearing_navigation_ready_m2_07()


# ==============================================================================
# Continental 5-Capital + 9-Town Regional Society & Inter-Settlement Caravans
# ==============================================================================

func register_world_settlement_hierarchy(
	settlement_node: Object = null,
	world_seed: int = 20261221,
	quality_code: int = 2
) -> Dictionary:
	if not _initialized:
		initialize(_subsystem_hub, _hydrator)

	var native_resolved: bool = false
	var native_routes: Array = []
	if settlement_node != null and is_instance_valid(settlement_node):
		_settlement_node_ref = weakref(settlement_node)
		if settlement_node.has_method("resolve_world_settlements"):
			var raw_res: String = str(settlement_node.call("resolve_world_settlements", world_seed, quality_code))
			var parsed_res: Variant = JSON.parse_string(raw_res)
			if parsed_res is Dictionary and not (parsed_res as Dictionary).is_empty():
				native_resolved = true
				if settlement_node.has_method("get_settlement_terrace_json"):
					var all_settlements: Variant = (parsed_res as Dictionary).get("settlements", [])
					if all_settlements is Array:
						for s_v: Variant in (all_settlements as Array):
							if not (s_v is Dictionary):
								continue
							var rsid: String = str((s_v as Dictionary).get("id", ""))
							if rsid.is_empty():
								continue
							var raw_t: String = str(settlement_node.call("get_settlement_terrace_json", rsid))
							var t_bands: Array[Dictionary] = TerracePlan.bands_from_settlement(raw_t)
							if not t_bands.is_empty():
								_settlement_terrace_plans[rsid] = {
									"bands": t_bands,
									"terrace_json": raw_t,
								}
		if native_resolved and settlement_node.has_method("get_trade_routes"):
			var raw_tr: String = str(settlement_node.call("get_trade_routes"))
			var parsed_tr: Variant = JSON.parse_string(raw_tr)
			if parsed_tr is Dictionary and bool((parsed_tr as Dictionary).get("ok", false)):
				var r_arr: Variant = (parsed_tr as Dictionary).get("routes", [])
				if r_arr is Array:
					native_routes = r_arr as Array

	var capital_count: int = 0
	var town_count: int = 0
	for spec: Dictionary in WORLD_SETTLEMENT_SPECS:
		var sid: String = str(spec["id"])
		var kind: String = str(spec["kind"])
		if kind == "capital":
			capital_count += 1
		else:
			town_count += 1
		var center: Vector3 = spec["pos"] as Vector3
		var neighbors_typed: Array[String] = []
		for nb_v: Variant in (spec.get("neighbors", []) as Array):
			neighbors_typed.append(str(nb_v))

		_settlement_meta[sid] = {
			"id": sid,
			"name_zh": str(spec["name_zh"]),
			"kind": kind,
			"pos": center,
			"radius_m": float(spec["radius_m"]),
			"biome_id": str(spec["biome_id"]),
			"culture_id": str(spec["culture_id"]),
			"faction_id": str(spec["faction_id"]),
			"staple": str(spec.get("staple", "flour_sacks")),
			"produces": (spec.get("produces", []) as Array).duplicate(true),
			"neighbors": neighbors_typed.duplicate(),
			"native_settlement_synced": false,
		}

		if sid == "pilot_port_hydro_megacity":
			# Connect Grand Freeport districts into the continental neighbor graph.
			for freeport_d: String in ["market_plaza", "wilds_camp"]:
				if _regions.has(freeport_d):
					var f_nb: Array = (_regions[freeport_d] as Dictionary).get("neighbors", []) as Array
					for nb_id: String in neighbors_typed:
						if not f_nb.has(nb_id):
							f_nb.append(nb_id)
					f_nb.sort()
			continue

		var registered_from_native: bool = false
		if native_resolved and settlement_node != null and settlement_node.has_method("get_settlement_json"):
			var raw_s: String = str(settlement_node.call("get_settlement_json", sid))
			var parsed_s: Variant = JSON.parse_string(raw_s)
			if parsed_s is Dictionary and bool((parsed_s as Dictionary).get("ok", false)):
				var s_payload: Variant = (parsed_s as Dictionary).get("settlement", null)
				if s_payload is Dictionary:
					if _regions.has(sid) or register_settlement_region(s_payload as Dictionary, neighbors_typed):
						registered_from_native = true
						(_settlement_meta[sid] as Dictionary)["native_settlement_synced"] = true
			if settlement_node.has_method("get_settlement_terrace_json"):
				var raw_terrace: String = str(settlement_node.call("get_settlement_terrace_json", sid))
				var terrace_bands: Array[Dictionary] = TerracePlan.bands_from_settlement(raw_terrace)
				if not terrace_bands.is_empty():
					_settlement_terrace_plans[sid] = {
						"bands": terrace_bands,
						"terrace_json": raw_terrace,
					}

		if not registered_from_native and not _regions.has(sid):
			register_society_region(sid, {
				"market": center,
				"shelter": center + Vector3(8.0, 0.0, -6.0),
				"tavern": center + Vector3(-8.0, 0.0, 6.0),
				"muster": center + Vector3(0.0, 0.0, 12.0),
			}, neighbors_typed)
		if _regions.has(sid):
			var rdict: Dictionary = _regions[sid] as Dictionary
			rdict["staple"] = str(spec.get("staple", rdict.get("staple", "flour_sacks")))
			var rgoods: Dictionary = rdict.get("goods", {}) as Dictionary
			for prod_v: Variant in (spec.get("produces", []) as Array):
				var prod_id: String = str(prod_v)
				if rgoods.has(prod_id):
					var g: Dictionary = rgoods[prod_id] as Dictionary
					g["daily_supply"] = maxi(int(g.get("daily_supply", 6)), 10)
			_region_tiers[sid] = "dormant"

	# Populate 26 regional named NPCs across the 4 outer capitals and 9 anchored towns.
	for idx: int in range(REGIONAL_SETTLEMENT_NPCS.size()):
		var nspec: Dictionary = REGIONAL_SETTLEMENT_NPCS[idx]
		var npc_id: String = str(nspec["npc_id"])
		if _regional_residents.has(npc_id):
			continue
		var district: String = str(nspec["district"])
		var home: Vector3 = nspec["home_pos"] as Vector3
		var region_center: Vector3 = (_regions[district] as Dictionary).get("market", home) as Vector3 if _regions.has(district) else home
		var station: Vector3 = region_center + Vector3(float(idx % 5) * 2.2 - 4.4, 0.0, float(idx % 3) * 2.2 - 2.2)
		var st: Dictionary = {
			"npc_id": npc_id,
			"name_zh": str(nspec["name_zh"]),
			"name_en": str(nspec["name_en"]),
			"role": str(nspec["role"]),
			"archetype": str(nspec["archetype"]),
			"district": district,
			"current_district": district,
			"faction_id": str(nspec["faction_id"]),
			"entry_id": str(nspec["entry_id"]),
			"wearable_id": str(nspec["wearable_id"]),
			"wearable_slot": str(nspec["wearable_slot"]),
			"home_pos": home,
			"pos": home,
			"target_pos": home,
			"is_guard": bool(nspec["is_guard"]),
			"is_caravan": bool(nspec["is_caravan"]),
			"trade_item": str(nspec["trade_item"]),
			"greeting_zh": str(nspec["greeting_zh"]),
			"shift": "morning_work",
			"sheltered": false,
			"patrol_phase": float(idx) * 0.55,
			"affinity": 10,
			"regional": true,
		}
		_configure_resident(st, home, station, "home/%s" % npc_id, "work/%s" % npc_id, (npc_id + "|wardrobe").sha256_text())
		_regional_residents[npc_id] = st
		if not _npc_known_rumors.has(npc_id):
			_npc_known_rumors[npc_id] = {}

	# Initialize all 7 inter-settlement continental trade caravans.
	for c_idx: int in range(WORLD_TRADE_CORRIDORS.size()):
		var cspec: Dictionary = WORLD_TRADE_CORRIDORS[c_idx]
		var cor_id: String = str(cspec["corridor_id"])
		if _world_trade_caravans.has(cor_id):
			continue
		var wps_typed: Array[Vector3] = []
		for wp_v: Variant in (cspec["waypoints"] as Array):
			wps_typed.append(wp_v as Vector3)
		var start_pos: Vector3 = wps_typed[0] if not wps_typed.is_empty() else Vector3.ZERO
		_world_trade_caravans[cor_id] = {
			"corridor_id": cor_id,
			"caravan_id": "caravan_" + cor_id,
			"name_zh": str(cspec["name_zh"]),
			"origin_settlement": str(cspec["origin_settlement"]),
			"destination_settlement": str(cspec["destination_settlement"]),
			"cargo_item": str(cspec["cargo_item"]),
			"secondary_item": str(cspec["secondary_item"]),
			"cargo_qty": int(cspec["cargo_qty"]),
			"transit_minutes": int(cspec["transit_minutes"]),
			"faction_id": str(cspec["faction_id"]),
			"waypoints": wps_typed,
			"progress_01": 0.0,
			"direction": 1,
			"pos": start_pos,
			"trip_count": 0,
			"delayed_by_weather": false,
			"disrupted_by_raid": false,
			"last_arrival_minute": -1,
			"last_disruption_minute": -1,
		}

	seed_rumor(
		"npc_ironvein_factor_helda",
		"copperanvil_ore_convoy",
		"铁脉城新开铜脉矿坑，铜砧商道的精铁商队本周加发两趟车次。",
		0.92
	)
	seed_rumor(
		"npc_frostgate_quartermaster_yara",
		"frostgate_pass_blizzard",
		"断戟山道近日寒风骤起，霜关城与白角哨镇正紧急囤积木材与铁锭。",
		0.88
	)

	_regional_world_active = true
	_refresh_regional_schedules(false)
	_sync_regional_resident_nodes()

	return {
		"ok": true,
		"native_settlement_node": native_resolved,
		"native_trade_route_count": native_routes.size(),
		"settlement_count": _settlement_meta.size(),
		"capital_count": capital_count,
		"town_count": town_count,
		"regional_npc_count": _regional_residents.size(),
		"total_named_npc_count": get_total_named_npc_count(),
		"caravan_corridor_count": _world_trade_caravans.size(),
	}


func _refresh_regional_schedules(hourly: bool) -> void:
	var rids: Array[String] = get_all_regional_npc_ids()
	for id: String in rids:
		var st: Dictionary = _regional_residents[id] as Dictionary
		var dist_id: String = str(st["current_district"])
		if not _regions.has(dist_id):
			continue
		var region: Dictionary = _regions[dist_id] as Dictionary
		@warning_ignore("integer_division")
		var hour := posmod(_minute + int(st.get("schedule_offset_minutes", 0)), MINUTES_PER_DAY) / 60
		var task := _resident_activity(st, region, hour)
		var target: Vector3 = st.work_pos
		var shift := _compute_shift(_time_of_day_hours)
		var sheltered := false
		match task:
			"sleep", "commute_home":
				target = st.home_pos
			"market", "seek_supplies":
				target = region.market
			"social":
				target = region.tavern
			"shelter", "evacuate":
				sheltered = true
				target = region.shelter
				shift = "rain_shelter" if task == "shelter" else "evacuate"
			"respond_to_alert":
				target = region.muster
			"patrol":
				target = [st.work_pos, region.muster, region.market][hour % 3]
				if shift == "night_rest":
					shift = "night_torch_patrol"
			"quest_duty":
				target = st.quest_duties[_active_resident_quest(st)]
			"travel":
				target = region.market if hour % 2 == 0 else st.work_pos
		var work_due := hourly and (hour - int(st.opens)) % int(st.cadence) == 0
		if task == "shop":
			if not _update_shop(st, region, work_due):
				task = "seek_supplies"
				target = region.market
		elif task == "craft" and not _update_craft(st, region, work_due):
			task = "seek_supplies"
			target = region.market
		st.activity = task
		st.shift = shift
		st.target_pos = target
		st.sheltered = sheltered


func _sample_polyline(waypoints: Array, t01: float) -> Vector3:
	if waypoints.is_empty():
		return Vector3.ZERO
	if waypoints.size() == 1:
		return waypoints[0] as Vector3
	var clamped: float = clampf(t01, 0.0, 1.0)
	var seg_count: int = waypoints.size() - 1
	var scaled: float = clamped * float(seg_count)
	var idx: int = clampi(int(floor(scaled)), 0, seg_count - 1)
	var local_t: float = scaled - float(idx)
	return (waypoints[idx] as Vector3).lerp(waypoints[idx + 1] as Vector3, local_t)


func _step_regional_trade_caravans() -> void:
	var cids: Array = _world_trade_caravans.keys()
	cids.sort()
	for cid_v: Variant in cids:
		var cor_id: String = str(cid_v)
		var cv: Dictionary = _world_trade_caravans[cor_id] as Dictionary
		var orig: String = str(cv["origin_settlement"])
		var dest: String = str(cv["destination_settlement"])
		var orig_r: Dictionary = _regions.get(orig, {}) as Dictionary
		var dest_r: Dictionary = _regions.get(dest, {}) as Dictionary
		var orig_alert: String = str(orig_r.get("alert", "peace"))
		var dest_alert: String = str(dest_r.get("alert", "peace"))
		var stormy: bool = (
			str(orig_r.get("weather", _weather_id)) in ["rain", "storm", "ash_storm", "snow"]
			or str(dest_r.get("weather", _weather_id)) in ["rain", "storm", "ash_storm", "snow"]
		)
		var raided: bool = (orig_alert == "raid" or dest_alert == "raid")
		cv["delayed_by_weather"] = stormy
		cv["disrupted_by_raid"] = raided

		var transit: int = maxi(60, int(cv.get("transit_minutes", 360)))
		var effective_period: int = transit * 2 if stormy else transit
		var cycle: int = effective_period * 2
		var phase_min: int = posmod(_minute, cycle)
		if phase_min < effective_period:
			cv["direction"] = 1
			cv["progress_01"] = clampf(float(phase_min) / float(effective_period), 0.0, 1.0)
		else:
			cv["direction"] = -1
			cv["progress_01"] = clampf(1.0 - float(phase_min - effective_period) / float(effective_period), 0.0, 1.0)
		cv["pos"] = _sample_polyline(cv.get("waypoints", []) as Array, float(cv["progress_01"]))

		var at_boundary: bool = (phase_min == 0 or phase_min == effective_period)
		if at_boundary:
			var arrival_region: String = dest if phase_min == effective_period else orig
			if raided:
				if int(cv.get("last_disruption_minute", -1)) != _minute:
					cv["last_disruption_minute"] = _minute
					var blocked_region: String = dest if dest_alert == "raid" else orig
					_apply_caravan_disruption_effect(cor_id, cv, blocked_region, "warfront_raid")
			elif int(cv.get("last_arrival_minute", -1)) != _minute:
				cv["last_arrival_minute"] = _minute
				_settle_regional_caravan_arrival(cor_id, cv, arrival_region, stormy)


func _apply_caravan_disruption_effect(cor_id: String, cv: Dictionary, region_id: String, reason: String) -> void:
	var cargo: String = str(cv["cargo_item"])
	if _regions.has(region_id):
		var goods: Dictionary = (_regions[region_id] as Dictionary).get("goods", {}) as Dictionary
		if goods.has(cargo):
			var g: Dictionary = goods[cargo] as Dictionary
			g["demand"] = mini(REGIONAL_STOCK_LIMIT, int(g["demand"]) + 8)
			g["price_bps"] = clampi(int(g.get("price_bps", 0)) + 2500, -30000, 30000)
		_record_region_event(region_id, "caravan_disrupted", cor_id, 1)
	seed_rumor(
		"npc_caravan_master_orrin",
		"caravan_disrupted_%s" % cor_id,
		"%s因沿线战事受阻，%s补给紧缺导致物价走高。" % [str(cv["name_zh"]), cargo],
		0.90
	)
	regional_caravan_disrupted.emit(cor_id, reason, region_id)


func _settle_regional_caravan_arrival(cor_id: String, cv: Dictionary, dest_region: String, stormy: bool) -> Dictionary:
	var qty: int = int(cv.get("cargo_qty", 12))
	if stormy:
		@warning_ignore("integer_division")
		qty = maxi(4, qty * 3 / 4)
	var cargo: String = str(cv["cargo_item"])
	var secondary: String = str(cv["secondary_item"])
	if _regions.has(dest_region):
		var goods: Dictionary = (_regions[dest_region] as Dictionary).get("goods", {}) as Dictionary
		if goods.has(cargo):
			var g: Dictionary = goods[cargo] as Dictionary
			g["supply"] = mini(REGIONAL_STOCK_LIMIT, int(g["supply"]) + qty)
			g["price_bps"] = clampi(int(g.get("price_bps", 0)) - 1000, -30000, 30000)
		if goods.has(secondary):
			var g2: Dictionary = goods[secondary] as Dictionary
			@warning_ignore("integer_division")
			g2["supply"] = mini(REGIONAL_STOCK_LIMIT, int(g2["supply"]) + maxi(2, qty / 2))
		_record_region_event(dest_region, "caravan_delivery", cargo, qty)
	@warning_ignore("integer_division")
	_adjust_commodity_supply(cargo, maxi(2, qty / 2), 0)
	_recompute_market_prices()
	cv["trip_count"] = int(cv.get("trip_count", 0)) + 1
	var rust_receipt: Dictionary = _dispatch_rust_hub_caravan_sync(str(cv["caravan_id"]), stormy)
	caravan_arrived.emit(str(cv["caravan_id"]), dest_region, int(cv["trip_count"]))
	return {
		"ok": true,
		"corridor_id": cor_id,
		"caravan_id": str(cv["caravan_id"]),
		"destination": dest_region,
		"delivered_item": cargo,
		"delivered_qty": qty,
		"stormy": stormy,
		"trip_count": int(cv["trip_count"]),
		"rust_receipt": rust_receipt,
	}


func dispatch_trade_caravan_now(corridor_id: String, stormy: bool = false) -> Dictionary:
	if not _world_trade_caravans.has(corridor_id):
		return {"ok": false, "reason": "unknown_corridor", "corridor_id": corridor_id}
	var cv: Dictionary = _world_trade_caravans[corridor_id] as Dictionary
	var orig: String = str(cv["origin_settlement"])
	var dest: String = str(cv["destination_settlement"])
	if (_regions.has(orig) and str((_regions[orig] as Dictionary).get("alert", "peace")) == "raid") or (_regions.has(dest) and str((_regions[dest] as Dictionary).get("alert", "peace")) == "raid"):
		cv["disrupted_by_raid"] = true
		_apply_caravan_disruption_effect(corridor_id, cv, dest, "warfront_raid")
		return {"ok": false, "reason": "corridor_raided", "corridor_id": corridor_id, "destination": dest}
	cv["delayed_by_weather"] = stormy
	cv["disrupted_by_raid"] = false
	var target_region: String = dest if int(cv.get("direction", 1)) >= 0 else orig
	cv["direction"] = -int(cv.get("direction", 1))
	cv["progress_01"] = 1.0 if target_region == dest else 0.0
	cv["pos"] = _sample_polyline(cv.get("waypoints", []) as Array, float(cv["progress_01"]))
	return _settle_regional_caravan_arrival(corridor_id, cv, target_region, stormy)


func _dispatch_rust_hub_caravan_sync(caravan_id: String, stormy: bool) -> Dictionary:
	var out: Dictionary = {"caravan_id": caravan_id, "synced": false}
	if _subsystem_hub == null or not is_instance_valid(_subsystem_hub):
		return out
	if _subsystem_hub.has_method("dispatch_caravan_voyage"):
		var v_res: Variant = _subsystem_hub.call("dispatch_caravan_voyage", stormy)
		if v_res is Dictionary:
			out["voyage"] = v_res
			out["synced"] = bool((v_res as Dictionary).get("ok", false))
	if _subsystem_hub.has_method("transfer_caravan_across_regions"):
		var x_res: Variant = _subsystem_hub.call("transfer_caravan_across_regions")
		if x_res is Dictionary:
			out["transfer"] = x_res
	return out


func update_region_proximity_tiers(
	player_pos: Vector3,
	near_radius_m: float = 480.0,
	mid_radius_m: float = 1150.0
) -> Dictionary:
	if not _regional_world_active or not player_pos.is_finite():
		return {}
	var tiers: Dictionary = {}
	var p2 := Vector2(player_pos.x, player_pos.z)
	for sid_v: Variant in _settlement_meta.keys():
		var sid: String = str(sid_v)
		if sid == "pilot_port_hydro_megacity" or not _regions.has(sid):
			continue
		var center: Vector3 = (_settlement_meta[sid] as Dictionary).get("pos", Vector3.ZERO) as Vector3
		var dist: float = p2.distance_to(Vector2(center.x, center.z))
		var desired: String = "near" if dist <= near_radius_m else ("mid" if dist <= mid_radius_m else "dormant")
		if str(_region_tiers.get(sid, "dormant")) != desired:
			set_society_region_tier(sid, desired)
		tiers[sid] = desired
	return tiers


func _sync_regional_resident_nodes() -> void:
	for rid_v: Variant in _regional_npc_nodes.keys():
		var rid: String = str(rid_v)
		var st: Dictionary = _regional_residents.get(rid, {}) as Dictionary
		if st.is_empty() or str(_region_tiers.get(st.get("current_district", ""), "dormant")) == "dormant":
			var rnode: Node = _regional_npc_nodes[rid] as Node
			_regional_npc_nodes.erase(rid)
			if is_instance_valid(rnode):
				if rnode.get_parent() != null:
					rnode.get_parent().remove_child(rnode)
				rnode.free()
	for rid_s: String in get_all_regional_npc_ids():
		if _regional_npc_nodes.has(rid_s) and is_instance_valid(_regional_npc_nodes[rid_s]):
			continue
		var st: Dictionary = _regional_residents[rid_s] as Dictionary
		if str(_region_tiers.get(st.get("current_district", ""), "dormant")) == "dormant":
			continue
		var anchor := Node3D.new()
		anchor.name = "RegionalNpc_%s" % rid_s
		anchor.position = st["pos"] as Vector3
		anchor.set_meta("npc_id", rid_s)
		anchor.set_meta("district", str(st["district"]))
		anchor.set_meta("role", str(st["role"]))
		anchor.set_meta("entry_id", str(st["entry_id"]))
		anchor.set_meta("wearable_id", str(st["wearable_id"]))
		anchor.set_meta("wardrobe_seed", str(st["wardrobe_seed"]))
		add_child(anchor)
		_regional_npc_nodes[rid_s] = anchor


func get_trade_caravan_statuses() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var cids: Array = _world_trade_caravans.keys()
	cids.sort()
	for cid_v: Variant in cids:
		var cv: Dictionary = _world_trade_caravans[cid_v] as Dictionary
		out.append({
			"corridor_id": str(cv["corridor_id"]),
			"caravan_id": str(cv["caravan_id"]),
			"name_zh": str(cv["name_zh"]),
			"origin_settlement": str(cv["origin_settlement"]),
			"destination_settlement": str(cv["destination_settlement"]),
			"cargo_item": str(cv["cargo_item"]),
			"progress_01": float(cv["progress_01"]),
			"direction": int(cv["direction"]),
			"pos": cv["pos"] as Vector3,
			"trip_count": int(cv["trip_count"]),
			"delayed_by_weather": bool(cv["delayed_by_weather"]),
			"disrupted_by_raid": bool(cv["disrupted_by_raid"]),
		})
	return out


func get_world_settlement_summary() -> Dictionary:
	var capitals: Array[String] = []
	var towns: Array[String] = []
	var tiers: Dictionary = {}
	var sids: Array[String] = get_settlement_region_ids()
	for sid: String in sids:
		var md: Dictionary = _settlement_meta[sid] as Dictionary
		if str(md.get("kind", "")) == "capital":
			capitals.append(sid)
		else:
			towns.append(sid)
		tiers[sid] = str(_region_tiers.get(sid, "near" if sid == "pilot_port_hydro_megacity" else "dormant"))
	return {
		"regional_world_active": _regional_world_active,
		"capital_count": capitals.size(),
		"town_count": towns.size(),
		"capitals": capitals,
		"towns": towns,
		"region_tiers": tiers,
		"freeport_named_npcs": _npc_states.size(),
		"regional_named_npcs": _regional_residents.size(),
		"total_named_npcs": get_total_named_npc_count(),
		"caravan_count": _world_trade_caravans.size(),
		"caravans": get_trade_caravan_statuses(),
	}


func get_settlement_terrace_bands(sid: String) -> Array[Dictionary]:
	if not _settlement_terrace_plans.has(sid):
		return []
	var rec: Dictionary = _settlement_terrace_plans[sid] as Dictionary
	var raw_bands: Variant = rec.get("bands", [])
	var out: Array[Dictionary] = []
	if raw_bands is Array:
		for item: Variant in (raw_bands as Array):
			if item is Dictionary:
				out.append((item as Dictionary).duplicate(true))
	return out


func get_settlement_terrace_plan_count() -> int:
	return _settlement_terrace_plans.size()


func sample_settlement_terraced_elevation(x: float, z: float, natural_height_m: float) -> float:
	if _settlement_node_ref == null:
		return natural_height_m
	var snode: Object = _settlement_node_ref.get_ref()
	if snode == null or not is_instance_valid(snode) or not snode.has_method("sample_terraced_elevation"):
		return natural_height_m
	return float(snode.call("sample_terraced_elevation", x, z, natural_height_m))


func sample_settlement_terraced_elevation_grid(
	ox: float,
	oz: float,
	step: float,
	nx: int,
	nz: int,
	natural_heights: PackedFloat32Array
) -> PackedFloat32Array:
	if _settlement_node_ref != null:
		var snode: Object = _settlement_node_ref.get_ref()
		if snode != null and is_instance_valid(snode) and snode.has_method("sample_terraced_elevation_grid"):
			return snode.call("sample_terraced_elevation_grid", ox, oz, step, nx, nz, natural_heights) as PackedFloat32Array
	return natural_heights.duplicate()

