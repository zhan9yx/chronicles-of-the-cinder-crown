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
signal rumor_propagated(from_npc: String, to_npc: String, event_id: String, confidence: float)
signal market_prices_updated(quotes: Dictionary)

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
var _gossip_accum_s: float = 0.0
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
	_recompute_market_prices()


func _spawn_resident_nodes() -> void:
	for npc_id in _npc_states.keys():
		if _npc_nodes.has(npc_id) and is_instance_valid(_npc_nodes[npc_id]):
			continue
		var st: Dictionary = _npc_states[npc_id]
		var anchor: Node3D = Node3D.new()
		anchor.name = "LivingNpc_%s" % npc_id
		anchor.position = st["pos"]
		anchor.set_meta("npc_id", npc_id)
		anchor.set_meta("district", st["district"])
		anchor.set_meta("role", st["role"])
		anchor.set_meta("entry_id", st["entry_id"])
		anchor.set_meta("wearable_id", st["wearable_id"])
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
	var safe_dt: float = clampf(dt_s, 0.0, 10.0)
	_sim_time_s += safe_dt
	if time_of_day_hours >= 0.0:
		_time_of_day_hours = fposmod(time_of_day_hours, 24.0)
	else:
		_time_of_day_hours = fposmod(_time_of_day_hours + safe_dt * (1.0 / 60.0), 24.0)
	if not weather_id.is_empty():
		_weather_id = weather_id

	var is_inclement: bool = (_weather_id == "rain" or _weather_id == "ash_storm")
	var shift: String = _compute_shift(_time_of_day_hours)

	# 1. Advance traveling merchant caravan between Outer Wilds and Market Plaza
	var caravan_speed: float = 0.032 if not is_inclement else 0.018
	_caravan_progress_01 += float(_caravan_direction) * safe_dt * caravan_speed
	if _caravan_progress_01 >= 1.0:
		_caravan_progress_01 = 1.0
		_caravan_direction = -1
		_caravan_trip_count += 1
		_on_caravan_arrival("market_plaza")
	elif _caravan_progress_01 <= 0.0:
		_caravan_progress_01 = 0.0
		_caravan_direction = 1
		_caravan_trip_count += 1
		_on_caravan_arrival("wilds_camp")

	var caravan_pos: Vector3 = _sample_caravan_corridor(_caravan_progress_01)
	var caravan_district: String = _caravan_district_for_progress(_caravan_progress_01)

	# 2. Update all 26 NPC positions, shifts, and rain-shelter seeking
	var sheltered_count: int = 0
	for npc_id in _npc_states.keys():
		var st: Dictionary = _npc_states[npc_id]
		var is_guard: bool = bool(st["is_guard"])
		var is_caravan: bool = bool(st["is_caravan"])
		var district: String = str(st["district"])
		var home_pos: Vector3 = st["home_pos"]
		var target_pos: Vector3 = home_pos
		var npc_shift: String = shift
		var sheltered: bool = false

		if is_caravan:
			var offset: Vector3 = Vector3.ZERO if npc_id == "npc_caravan_master_orrin" else Vector3(-2.6, 0.0, -2.2)
			target_pos = caravan_pos + offset
			st["current_district"] = caravan_district
			npc_shift = "caravan_transit"
			if is_inclement and (_caravan_progress_01 <= 0.05 or _caravan_progress_01 >= 0.95):
				sheltered = true
		elif is_inclement and not is_guard:
			var shelter_base: Vector3 = SHELTER_ANCHORS.get(district, home_pos)
			var phase: float = float(st["patrol_phase"])
			target_pos = shelter_base + Vector3(cos(phase) * 2.2, 0.0, sin(phase) * 2.2)
			npc_shift = "rain_shelter"
			sheltered = true
			st["current_district"] = district
		else:
			if is_guard and shift == "night_rest":
				npc_shift = "night_torch_patrol"
			st["current_district"] = district
			var phase: float = float(st["patrol_phase"]) + _sim_time_s * (0.45 if is_guard else 0.18)
			match npc_shift:
				"morning_work":
					target_pos = home_pos + Vector3(cos(phase) * 1.4, 0.0, sin(phase) * 1.4)
				"midday_market_meal":
					var anchor: Vector3 = DISTRICT_ANCHORS.get(district, home_pos)
					target_pos = anchor.lerp(home_pos, 0.35) + Vector3(cos(phase) * 2.4, 0.0, sin(phase) * 2.4)
				"afternoon_trade":
					target_pos = home_pos + Vector3(sin(phase) * 2.6, 0.0, cos(phase) * 2.2)
				"evening_tavern":
					var tav: Vector3 = TAVERN_ANCHORS.get(district, home_pos)
					target_pos = tav + Vector3(cos(phase) * 3.0, 0.0, sin(phase) * 3.0)
				"night_torch_patrol":
					target_pos = home_pos + Vector3(cos(phase) * 8.5, 0.0, sin(phase) * 6.5)
				_:
					target_pos = SHELTER_ANCHORS.get(district, home_pos)
					sheltered = true

		if sheltered:
			sheltered_count += 1

		var cur_pos: Vector3 = st["pos"]
		var move_alpha: float = clampf(safe_dt * 1.8, 0.0, 1.0)
		var next_pos: Vector3 = cur_pos.lerp(target_pos, move_alpha)
		st["shift"] = npc_shift
		st["sheltered"] = sheltered
		st["target_pos"] = target_pos
		st["pos"] = next_pos
		if _npc_nodes.has(npc_id) and is_instance_valid(_npc_nodes[npc_id]):
			var node3d: Node3D = _npc_nodes[npc_id]
			node3d.position = next_pos

	# 3. Periodic rumor gossip propagation during social shifts
	_gossip_accum_s += safe_dt
	if _gossip_accum_s >= 2.0:
		_gossip_accum_s = 0.0
		_tick_gossip_propagation()

	return {
		"npc_count": _npc_states.size(),
		"time_of_day_hours": _time_of_day_hours,
		"weather_id": _weather_id,
		"shift": shift,
		"sheltered_count": sheltered_count,
		"caravan_progress_01": _caravan_progress_01,
		"caravan_district": caravan_district,
		"caravan_pos": caravan_pos,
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
		propagate_rumor("npc_caravan_master_orrin", "npc_market_broker_mira", "npc_caravan_master_orrin", "wilds_wolf_pack_sighting")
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
	var ids: Array = _npc_states.keys()
	for i in range(ids.size()):
		var a_id: String = str(ids[i])
		var a_known: Dictionary = _npc_known_rumors.get(a_id, {})
		if a_known.is_empty():
			continue
		var a_st: Dictionary = _npc_states[a_id]
		var a_dist: String = str(a_st["current_district"])
		for j in range(ids.size()):
			if i == j:
				continue
			var b_id: String = str(ids[j])
			var b_st: Dictionary = _npc_states[b_id]
			if str(b_st["current_district"]) != a_dist:
				continue
			for rkey in a_known.keys():
				if not _npc_known_rumors[b_id].has(rkey):
					var rec: Dictionary = _rumors[rkey]
					propagate_rumor(a_id, b_id, str(rec["origin"]), str(rec["event_id"]))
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


func _recompute_market_prices() -> void:
	var weather_mult: float = 1.15 if (_weather_id == "rain" or _weather_id == "ash_storm") else 1.0
	var merchant_standing: int = get_faction_standing("harbor_merchants")
	var rep_discount: float = clampf(1.0 - float(merchant_standing) * 0.0025, 0.78, 1.25)
	for cid in _commodities.keys():
		var c: Dictionary = _commodities[cid]
		var ratio: float = float(int(c["demand"])) / float(maxi(1, int(c["supply"])))
		var scarcity_mult: float = clampf(0.70 + ratio * 0.65, 0.65, 2.20)
		c["current_price"] = maxi(5, int(round(float(int(c["base_price"])) * scarcity_mult * weather_mult * rep_discount)))
	market_prices_updated.emit(get_market_quotes())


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


func get_context_dialogue(npc_id: String, player_ctx: Dictionary = {}) -> Dictionary:
	if not _npc_states.has(npc_id):
		return {"ok": false, "reason": "unknown_npc"}
	var st: Dictionary = _npc_states[npc_id]
	var faction_id: String = str(st["faction_id"])
	var standing: int = get_faction_standing(faction_id)
	var trade_item: String = str(st["trade_item"])
	var price: int = int(_commodities.get(trade_item, {}).get("current_price", 50))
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


func get_district_population_counts() -> Dictionary:
	var counts: Dictionary = {}
	for d in DISTRICTS:
		counts[d] = 0
	for st in _npc_states.values():
		var d: String = str(st["district"])
		counts[d] = int(counts.get(d, 0)) + 1
	return counts


func get_npc_snapshot(npc_id: String) -> Dictionary:
	if not _npc_states.has(npc_id):
		return {}
	return _npc_states[npc_id].duplicate(true)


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
	}


func import_state(data: Dictionary) -> bool:
	if not _initialized:
		initialize(_subsystem_hub, _hydrator)
	if int(data.get("schema_version", 0)) != SCHEMA_VERSION:
		return false
	_time_of_day_hours = float(data.get("time_of_day_hours", 8.5))
	_weather_id = str(data.get("weather_id", "clear"))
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
	for npc_id in _npc_nodes.keys():
		var n: Variant = _npc_nodes[npc_id]
		if n is Node and is_instance_valid(n):
			var node_ref: Node = n as Node
			if node_ref.get_parent() != null:
				node_ref.get_parent().remove_child(node_ref)
			node_ref.free()
	_npc_nodes.clear()
	_subsystem_hub = null
	_hydrator = null
	_initialized = false
