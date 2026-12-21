class_name SeedWorldPackSdk
extends Node

## The Seed World-Pack & Modding SDK v0.1 (WP-V02-D / seed_ui_and_sdk).
## Declarative manifest loader (`world_pack.json`) enabling external/user-authored
## world packs (custom rules, biomes, recipes, NPCs, quests, .glb + .meta.json assets)
## to validate under strict schema + sandbox boundaries and mount hot-pluggably
## into SeedWorldMain without mutating tracked core files.

signal world_pack_registered(pack_id: String, metadata: Dictionary)
signal world_pack_mounted(pack_id: String, receipt: Dictionary)
signal world_pack_unmounted(pack_id: String)
signal world_pack_validation_failed(pack_id: String, errors: Array)

const SDK_VERSION: String = "0.1.0"
const SCHEMA_VERSION: String = "0.1"
const SUPPORTED_SCHEMA_VERSIONS: Array[String] = ["0.1", "seed.world_pack/0.1"]
const VALID_ENTRY_TYPES: Array[String] = ["world_extension", "full_world", "asset_pack", "rule_pack"]
const VALID_RULE_DOMAINS: Array[String] = ["physics", "chemistry", "combat", "economy", "weather", "progression"]
const VALID_STATIONS: Array[String] = ["forge_anvil", "alchemy_bench", "cooking_hearth", "market_ledger"]

const SANDBOX_MAX_ENTITIES: int = 512
const SANDBOX_MAX_ASSETS: int = 1024
const SANDBOX_MAX_RULES: int = 256
const FORBIDDEN_SANDBOX_FLAGS: Array[String] = [
	"allow_network",
	"allow_shell",
	"allow_filesystem_write",
	"allow_native_code",
	"allow_absolute_paths",
]

var _registered_packs: Dictionary = {}
var _mounted_packs: Dictionary = {}
var _mounted_hosts: Dictionary = {}

# Merged live registries populated strictly by mounted world packs
var _merged_rules: Array[Dictionary] = []
var _merged_biomes: Dictionary = {}
var _merged_recipes: Array[Dictionary] = []
var _merged_npcs: Array[Dictionary] = []
var _merged_quests: Array[Dictionary] = []
var _merged_assets: Dictionary = {}


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	var mounted_ids: Array = _mounted_packs.keys()
	for pid_raw: Variant in mounted_ids:
		unmount_world_pack(str(pid_raw))
	_registered_packs.clear()
	_mounted_packs.clear()
	_mounted_hosts.clear()
	_merged_rules.clear()
	_merged_biomes.clear()
	_merged_recipes.clear()
	_merged_npcs.clear()
	_merged_quests.clear()
	_merged_assets.clear()


## Validate a declarative `world_pack.json` dictionary against SDK v0.1 schema and sandbox rules.
func validate_manifest(
	manifest: Dictionary,
	pack_root_dir: String = "",
	require_files_exist: bool = false
) -> Dictionary:
	var errors: Array[String] = []
	var warnings: Array[String] = []

	var schema_ver: String = str(manifest.get("schema_version", "")).strip_edges()
	if not SUPPORTED_SCHEMA_VERSIONS.has(schema_ver):
		errors.append("unsupported_schema_version:%s" % schema_ver)

	var pack_id: String = str(manifest.get("pack_id", "")).strip_edges()
	if not _is_valid_slug(pack_id):
		errors.append("invalid_pack_id:%s" % pack_id)

	var name_zh: String = str(manifest.get("name_zh", manifest.get("name", ""))).strip_edges()
	if name_zh.is_empty():
		errors.append("missing_pack_name")

	var version_str: String = str(manifest.get("version", "")).strip_edges()
	if not _is_valid_semver(version_str):
		errors.append("invalid_semver:%s" % version_str)

	var author_str: String = str(manifest.get("author", "")).strip_edges()
	if author_str.is_empty():
		errors.append("missing_author")

	var entry_type: String = str(manifest.get("entry_type", "world_extension")).strip_edges()
	if not VALID_ENTRY_TYPES.has(entry_type):
		errors.append("invalid_entry_type:%s" % entry_type)

	# Sandbox verification
	var raw_sb: Variant = manifest.get("sandbox", {})
	var sb: Dictionary = raw_sb as Dictionary if (raw_sb is Dictionary) else {}
	var sb_violations: Array[String] = []
	for flag: String in FORBIDDEN_SANDBOX_FLAGS:
		if bool(sb.get(flag, false)):
			sb_violations.append("sandbox_forbidden_capability:%s" % flag)
			errors.append("sandbox_forbidden_capability:%s" % flag)

	var max_entities: int = mini(int(sb.get("max_entities", 256)), SANDBOX_MAX_ENTITIES)
	var max_assets: int = mini(int(sb.get("max_assets", 512)), SANDBOX_MAX_ASSETS)
	var max_rules: int = mini(int(sb.get("max_rules", 128)), SANDBOX_MAX_RULES)
	if max_entities <= 0 or max_assets <= 0 or max_rules <= 0:
		errors.append("invalid_sandbox_limits")

	# Validate sections
	var rules: Array[Dictionary] = _validate_rules(manifest.get("rules", []), max_rules, errors)
	var biomes: Array[Dictionary] = _validate_biomes(manifest.get("biomes", []), errors)
	var recipes: Array[Dictionary] = _validate_recipes(manifest.get("recipes", []), errors)
	var npcs: Array[Dictionary] = _validate_npcs(manifest.get("npcs", []), max_entities, errors)
	var quests: Array[Dictionary] = _validate_quests(manifest.get("quests", []), errors)
	var assets: Array[Dictionary] = _validate_assets(
		manifest.get("assets", []),
		max_assets,
		pack_root_dir,
		require_files_exist,
		errors,
		warnings
	)

	var ok: bool = errors.is_empty()
	var normalized: Dictionary = {}
	if ok:
		normalized = {
			"schema_version": SCHEMA_VERSION,
			"pack_id": pack_id,
			"name_zh": name_zh,
			"name": str(manifest.get("name", name_zh)),
			"version": version_str,
			"author": author_str,
			"description_zh": str(manifest.get("description_zh", manifest.get("description", ""))),
			"entry_type": entry_type,
			"pack_root_dir": pack_root_dir,
			"sandbox": {
				"allow_network": false,
				"allow_shell": false,
				"allow_filesystem_write": false,
				"allow_native_code": false,
				"max_entities": max_entities,
				"max_assets": max_assets,
				"max_rules": max_rules,
			},
			"rules": rules,
			"biomes": biomes,
			"recipes": recipes,
			"npcs": npcs,
			"quests": quests,
			"assets": assets,
		}
	else:
		world_pack_validation_failed.emit(pack_id, errors.duplicate())

	return {
		"ok": ok,
		"pack_id": pack_id,
		"errors": errors,
		"warnings": warnings,
		"normalized": normalized,
		"sandbox_report": {
			"enforced": true,
			"violations": sb_violations,
			"max_entities": max_entities,
			"max_assets": max_assets,
			"max_rules": max_rules,
		},
	}


## Load and register a `world_pack.json` manifest from disk (res://, user://, or absolute path).
func load_world_pack_from_file(manifest_path: String, require_files_exist: bool = true) -> Dictionary:
	var clean_path: String = manifest_path.strip_edges()
	if clean_path.is_empty() or not FileAccess.file_exists(clean_path):
		return {"ok": false, "errors": ["manifest_not_found:" + clean_path]}
	var raw_text: String = FileAccess.get_file_as_string(clean_path)
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {"ok": false, "errors": ["manifest_invalid_json:" + clean_path]}
	var root_dir: String = clean_path.get_base_dir()
	return register_world_pack_dict(parsed as Dictionary, root_dir, require_files_exist)


## Validate and register a manifest dictionary into the SDK catalog.
func register_world_pack_dict(
	manifest: Dictionary,
	pack_root_dir: String = "",
	require_files_exist: bool = false
) -> Dictionary:
	var val: Dictionary = validate_manifest(manifest, pack_root_dir, require_files_exist)
	if not bool(val.get("ok", false)):
		return val
	var norm: Dictionary = val["normalized"] as Dictionary
	var pid: String = str(norm["pack_id"])
	_registered_packs[pid] = norm.duplicate(true)
	world_pack_registered.emit(pid, {
		"pack_id": pid,
		"name_zh": str(norm["name_zh"]),
		"version": str(norm["version"]),
		"author": str(norm["author"]),
		"entry_type": str(norm["entry_type"]),
	})
	return {
		"ok": true,
		"pack_id": pid,
		"warnings": val["warnings"],
		"sandbox_report": val["sandbox_report"],
		"counts": _count_pack_sections(norm),
	}


## Hot-pluggably mount a registered world pack into SeedWorldMain (or a mock world host).
func mount_into_world(pack_id: String, world_host: Node = null) -> Dictionary:
	var pid: String = pack_id.strip_edges()
	if not _registered_packs.has(pid):
		return {"ok": false, "reason": "pack_not_registered", "pack_id": pid}
	if _mounted_packs.has(pid):
		unmount_world_pack(pid)

	var pack: Dictionary = (_registered_packs[pid] as Dictionary).duplicate(true)
	_mounted_packs[pid] = pack
	if world_host != null and is_instance_valid(world_host):
		_mounted_hosts[pid] = world_host

	# Merge into live SDK registries with pack_id provenance
	for r: Dictionary in (pack["rules"] as Array):
		var item: Dictionary = r.duplicate(true)
		item["_pack_id"] = pid
		_merged_rules.append(item)
	_merged_rules.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a.get("priority", 100)) < int(b.get("priority", 100))
	)

	for b: Dictionary in (pack["biomes"] as Array):
		var item: Dictionary = b.duplicate(true)
		item["_pack_id"] = pid
		_merged_biomes[str(item["id"])] = item

	var pack_recipes: Array[Dictionary] = []
	for rec: Dictionary in (pack["recipes"] as Array):
		var item: Dictionary = rec.duplicate(true)
		item["_pack_id"] = pid
		_merged_recipes.append(item)
		pack_recipes.append(item)

	for npc: Dictionary in (pack["npcs"] as Array):
		var item: Dictionary = npc.duplicate(true)
		item["_pack_id"] = pid
		_merged_npcs.append(item)

	var pack_quests: Array[Dictionary] = []
	for q: Dictionary in (pack["quests"] as Array):
		var item: Dictionary = q.duplicate(true)
		item["_pack_id"] = pid
		_merged_quests.append(item)
		pack_quests.append(item)

	for a: Dictionary in (pack["assets"] as Array):
		var item: Dictionary = a.duplicate(true)
		item["_pack_id"] = pid
		_merged_assets[str(item["entry_id"])] = item

	# Hot-wire into SeedWorldMain / SeedHud / SeedGamePanels when present
	var wired_targets: Array[String] = []
	if world_host != null and is_instance_valid(world_host):
		if world_host.has_method("register_world_pack_payload"):
			world_host.call("register_world_pack_payload", pid, pack)
			wired_targets.append("world_host_hook")
		var hud_node: Node = world_host.get_node_or_null("SeedHud")
		if hud_node == null and world_host.get("hud") is Node:
			hud_node = world_host.get("hud") as Node
		if hud_node != null and is_instance_valid(hud_node):
			if hud_node.has_method("register_world_pack_content"):
				hud_node.call("register_world_pack_content", pid, pack_recipes, pack_quests)
				wired_targets.append("seed_hud")
			elif hud_node.has_method("get_game_panels"):
				var panels: Variant = hud_node.call("get_game_panels")
				if panels is Node and is_instance_valid(panels) and (panels as Node).has_method("add_custom_recipes"):
					(panels as Node).call("add_custom_recipes", pid, pack_recipes)
					wired_targets.append("seed_game_panels")

	var receipt: Dictionary = {
		"ok": true,
		"pack_id": pid,
		"name_zh": str(pack["name_zh"]),
		"version": str(pack["version"]),
		"sandbox_enforced": true,
		"counts": _count_pack_sections(pack),
		"wired_targets": wired_targets,
		"mounted_at_unix": int(Time.get_unix_time_from_system()),
	}
	world_pack_mounted.emit(pid, receipt)
	return receipt


## Cleanly hot-unmount a mounted world pack and strip its provenance from live registries.
func unmount_world_pack(pack_id: String) -> Dictionary:
	var pid: String = pack_id.strip_edges()
	if not _mounted_packs.has(pid):
		return {"ok": false, "reason": "pack_not_mounted", "pack_id": pid}

	var host_var: Variant = _mounted_hosts.get(pid, null)
	if host_var is Node and is_instance_valid(host_var):
		var world_host: Node = host_var as Node
		if world_host.has_method("unregister_world_pack_payload"):
			world_host.call("unregister_world_pack_payload", pid)
		var hud_node: Node = world_host.get_node_or_null("SeedHud")
		if hud_node != null and is_instance_valid(hud_node):
			if hud_node.has_method("unregister_world_pack_content"):
				hud_node.call("unregister_world_pack_content", pid)
			elif hud_node.has_method("get_game_panels"):
				var panels: Variant = hud_node.call("get_game_panels")
				if panels is Node and is_instance_valid(panels) and (panels as Node).has_method("remove_custom_recipes"):
					(panels as Node).call("remove_custom_recipes", pid)

	_mounted_packs.erase(pid)
	_mounted_hosts.erase(pid)
	_merged_rules = _filter_out_pack(_merged_rules, pid)
	_merged_recipes = _filter_out_pack(_merged_recipes, pid)
	_merged_npcs = _filter_out_pack(_merged_npcs, pid)
	_merged_quests = _filter_out_pack(_merged_quests, pid)

	var biome_drop: Array[String] = []
	for bk: Variant in _merged_biomes.keys():
		if str((_merged_biomes[bk] as Dictionary).get("_pack_id", "")) == pid:
			biome_drop.append(str(bk))
	for bk_d: String in biome_drop:
		_merged_biomes.erase(bk_d)

	var asset_drop: Array[String] = []
	for ak: Variant in _merged_assets.keys():
		if str((_merged_assets[ak] as Dictionary).get("_pack_id", "")) == pid:
			asset_drop.append(str(ak))
	for ak_d: String in asset_drop:
		_merged_assets.erase(ak_d)

	world_pack_unmounted.emit(pid)
	return {"ok": true, "pack_id": pid, "unmounted": true}


func list_registered_packs() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array = _registered_packs.keys()
	keys.sort()
	for k: Variant in keys:
		var p: Dictionary = _registered_packs[k] as Dictionary
		out.append({
			"pack_id": str(p["pack_id"]),
			"name_zh": str(p["name_zh"]),
			"version": str(p["version"]),
			"author": str(p["author"]),
			"entry_type": str(p["entry_type"]),
			"mounted": _mounted_packs.has(str(p["pack_id"])),
			"counts": _count_pack_sections(p),
		})
	return out


func get_pack_info(pack_id: String) -> Dictionary:
	if not _registered_packs.has(pack_id):
		return {}
	var info: Dictionary = (_registered_packs[pack_id] as Dictionary).duplicate(true)
	info["mounted"] = _mounted_packs.has(pack_id)
	return info


func is_pack_mounted(pack_id: String) -> bool:
	return _mounted_packs.has(pack_id)


func get_merged_rules(domain: String = "") -> Array[Dictionary]:
	var dom: String = domain.strip_edges().to_lower()
	if dom.is_empty():
		return _merged_rules.duplicate(true)
	var out: Array[Dictionary] = []
	for r: Dictionary in _merged_rules:
		if str(r.get("domain", "")) == dom:
			out.append(r.duplicate(true))
	return out


func get_merged_biomes() -> Dictionary:
	return _merged_biomes.duplicate(true)


func get_merged_recipes(station: String = "") -> Array[Dictionary]:
	var st: String = station.strip_edges().to_lower()
	if st.is_empty():
		return _merged_recipes.duplicate(true)
	var out: Array[Dictionary] = []
	for rec: Dictionary in _merged_recipes:
		if str(rec.get("station", "")) == st:
			out.append(rec.duplicate(true))
	return out


func get_merged_npcs() -> Array[Dictionary]:
	return _merged_npcs.duplicate(true)


func get_merged_quests() -> Array[Dictionary]:
	return _merged_quests.duplicate(true)


func get_merged_assets() -> Dictionary:
	return _merged_assets.duplicate(true)


func get_sdk_summary() -> Dictionary:
	return {
		"sdk_version": SDK_VERSION,
		"schema_version": SCHEMA_VERSION,
		"registered_count": _registered_packs.size(),
		"mounted_count": _mounted_packs.size(),
		"mounted_pack_ids": _mounted_packs.keys(),
		"merged_counts": {
			"rules": _merged_rules.size(),
			"biomes": _merged_biomes.size(),
			"recipes": _merged_recipes.size(),
			"npcs": _merged_npcs.size(),
			"quests": _merged_quests.size(),
			"assets": _merged_assets.size(),
		},
	}


## Build a valid starter `world_pack.json` manifest dictionary for authoring & testing.
func create_sample_pack_manifest(pack_id: String = "cinder_frontier_demo") -> Dictionary:
	return {
		"schema_version": SCHEMA_VERSION,
		"pack_id": pack_id,
		"name_zh": "灰烬边境扩展包",
		"name": "Cinder Frontier Demo Pack",
		"version": "0.1.0",
		"author": "The Seed Worldsmiths",
		"description_zh": "为 The Seed 注入冰霜峡谷生态、定制配方、边境商人与可热插拔资产。",
		"entry_type": "world_extension",
		"sandbox": {
			"allow_network": false,
			"allow_shell": false,
			"allow_filesystem_write": false,
			"max_entities": 64,
			"max_assets": 128,
			"max_rules": 32,
		},
		"rules": [
			{
				"id": "rule_frost_steam_bonus",
				"domain": "chemistry",
				"trigger": "water_hits_ember",
				"effect": "steam_burst_radius_mult",
				"params": {"multiplier": 1.35},
				"priority": 20,
			},
		],
		"biomes": [
			{
				"id": "biome_frost_quarry",
				"name_zh": "霜岩采石峡谷",
				"base_temp_c": 4.5,
				"moisture": 0.62,
				"elevation_range": [28.0, 145.0],
				"weather_weights": {"clear": 0.45, "overcast": 0.35, "rain": 0.20},
			},
		],
		"recipes": [
			{
				"recipe_id": "frost_quenched_pickaxe",
				"station": "forge_anvil",
				"name_zh": "霜晶淬火矿镐",
				"ingredients": {"iron_ingots": 1, "frost_crystals": 1},
				"output_item": "frost_pickaxe",
				"output_qty": 1,
				"coin_fee": 12,
			},
		],
		"npcs": [
			{
				"npc_id": "npc_frontier_cartographer",
				"name_zh": "边境测绘师莱雅",
				"role": "cartographer",
				"district_id": "wilds_camp",
				"pos": [-798.0, 38.0, -792.0],
				"faction_id": "faction_scholars",
				"greeting_zh": "霜岩峡谷的旧水脉图已经测绘完毕, 要看看新标记的矿点吗?",
			},
		],
		"quests": [
			{
				"id": "q_frontier_survey",
				"title": "测绘霜岩采石峡谷",
				"detail": "拜访边境测绘师莱雅并打造一把霜晶淬火矿镐",
				"completed": false,
			},
		],
		"assets": [
			{
				"entry_id": "wp_frontier_survey_beacon",
				"category": "prop",
				"glb_path": "assets/survey_beacon.glb",
				"meta_path": "assets/survey_beacon.meta.json",
				"voxel_size_m": 0.0625,
				"scale": 1.0,
			},
		],
	}


func _validate_rules(raw: Variant, max_rules: int, errors: Array[String]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	var arr: Array = raw as Array
	if arr.size() > max_rules:
		errors.append("rules_exceed_sandbox_limit:%d>%d" % [arr.size(), max_rules])
		return out
	for i: int in range(arr.size()):
		if not (arr[i] is Dictionary):
			errors.append("rule_not_dict:%d" % i)
			continue
		var r: Dictionary = arr[i] as Dictionary
		var rid: String = str(r.get("id", "")).strip_edges()
		var dom: String = str(r.get("domain", "")).strip_edges().to_lower()
		var trig: String = str(r.get("trigger", "")).strip_edges()
		var eff: String = str(r.get("effect", "")).strip_edges()
		if not _is_valid_slug(rid):
			errors.append("invalid_rule_id:%s" % rid)
		if not VALID_RULE_DOMAINS.has(dom):
			errors.append("invalid_rule_domain:%s" % dom)
		if trig.is_empty() or eff.is_empty():
			errors.append("incomplete_rule:%s" % rid)
		out.append({
			"id": rid,
			"domain": dom,
			"trigger": trig,
			"effect": eff,
			"params": r.get("params", {}) as Dictionary if (r.get("params", null) is Dictionary) else {},
			"priority": int(r.get("priority", 100)),
		})
	return out


func _validate_biomes(raw: Variant, errors: Array[String]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for i: int in range((raw as Array).size()):
		var item: Variant = (raw as Array)[i]
		if not (item is Dictionary):
			errors.append("biome_not_dict:%d" % i)
			continue
		var b: Dictionary = item as Dictionary
		var bid: String = str(b.get("id", "")).strip_edges()
		var bname: String = str(b.get("name_zh", b.get("name", ""))).strip_edges()
		if not _is_valid_slug(bid):
			errors.append("invalid_biome_id:%s" % bid)
		if bname.is_empty():
			errors.append("missing_biome_name:%s" % bid)
		out.append({
			"id": bid,
			"name_zh": bname,
			"base_temp_c": clampf(float(b.get("base_temp_c", 16.0)), -40.0, 60.0),
			"moisture": clampf(float(b.get("moisture", 0.5)), 0.0, 1.0),
			"elevation_range": b.get("elevation_range", [0.0, 200.0]),
			"weather_weights": b.get("weather_weights", {}) if (b.get("weather_weights", null) is Dictionary) else {},
		})
	return out


func _validate_recipes(raw: Variant, errors: Array[String]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for i: int in range((raw as Array).size()):
		var item: Variant = (raw as Array)[i]
		if not (item is Dictionary):
			errors.append("recipe_not_dict:%d" % i)
			continue
		var r: Dictionary = item as Dictionary
		var rid: String = str(r.get("recipe_id", r.get("id", ""))).strip_edges()
		var st: String = str(r.get("station", "forge_anvil")).strip_edges().to_lower()
		var out_item: String = str(r.get("output_item", "")).strip_edges()
		if not _is_valid_slug(rid):
			errors.append("invalid_recipe_id:%s" % rid)
		if not VALID_STATIONS.has(st):
			errors.append("invalid_recipe_station:%s" % st)
		if out_item.is_empty():
			errors.append("missing_recipe_output:%s" % rid)
		out.append({
			"recipe_id": rid,
			"station": st,
			"name_zh": str(r.get("name_zh", rid)),
			"ingredients": r.get("ingredients", {}) if (r.get("ingredients", null) is Dictionary) else {},
			"output_item": out_item,
			"output_qty": maxi(1, int(r.get("output_qty", 1))),
			"coin_fee": maxi(0, int(r.get("coin_fee", 0))),
		})
	return out


func _validate_npcs(raw: Variant, max_entities: int, errors: Array[String]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	var arr: Array = raw as Array
	if arr.size() > max_entities:
		errors.append("npcs_exceed_sandbox_limit:%d>%d" % [arr.size(), max_entities])
		return out
	for i: int in range(arr.size()):
		if not (arr[i] is Dictionary):
			errors.append("npc_not_dict:%d" % i)
			continue
		var n: Dictionary = arr[i] as Dictionary
		var nid: String = str(n.get("npc_id", n.get("id", ""))).strip_edges()
		var nzh: String = str(n.get("name_zh", "")).strip_edges()
		if not _is_valid_slug(nid):
			errors.append("invalid_npc_id:%s" % nid)
		if nzh.is_empty():
			errors.append("missing_npc_name:%s" % nid)
		out.append({
			"npc_id": nid,
			"name_zh": nzh,
			"role": str(n.get("role", "villager")),
			"district_id": str(n.get("district_id", "market_plaza")),
			"pos": n.get("pos", [0.0, 0.0, 0.0]),
			"faction_id": str(n.get("faction_id", "")),
			"greeting_zh": str(n.get("greeting_zh", "你好, 旅人。")),
		})
	return out


func _validate_quests(raw: Variant, errors: Array[String]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for i: int in range((raw as Array).size()):
		var item: Variant = (raw as Array)[i]
		if not (item is Dictionary):
			errors.append("quest_not_dict:%d" % i)
			continue
		var q: Dictionary = item as Dictionary
		var qid: String = str(q.get("id", "")).strip_edges()
		var title: String = str(q.get("title", "")).strip_edges()
		if not _is_valid_slug(qid):
			errors.append("invalid_quest_id:%s" % qid)
		if title.is_empty():
			errors.append("missing_quest_title:%s" % qid)
		out.append({
			"id": qid,
			"title": title,
			"detail": str(q.get("detail", "")),
			"completed": bool(q.get("completed", false)),
		})
	return out


func _validate_assets(
	raw: Variant,
	max_assets: int,
	pack_root_dir: String,
	require_files_exist: bool,
	errors: Array[String],
	warnings: Array[String]
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	var arr: Array = raw as Array
	if arr.size() > max_assets:
		errors.append("assets_exceed_sandbox_limit:%d>%d" % [arr.size(), max_assets])
		return out
	for i: int in range(arr.size()):
		if not (arr[i] is Dictionary):
			errors.append("asset_not_dict:%d" % i)
			continue
		var a: Dictionary = arr[i] as Dictionary
		var eid: String = str(a.get("entry_id", "")).strip_edges()
		var glb_rel: String = str(a.get("glb_path", "")).strip_edges()
		var meta_rel: String = str(a.get("meta_path", "")).strip_edges()
		if not _is_valid_slug(eid):
			errors.append("invalid_asset_entry_id:%s" % eid)
		if not _is_safe_relative_pack_path(glb_rel) or not glb_rel.to_lower().ends_with(".glb"):
			errors.append("unsafe_or_invalid_glb_path:%s" % glb_rel)
		if not _is_safe_relative_pack_path(meta_rel) or not meta_rel.to_lower().ends_with(".meta.json"):
			errors.append("unsafe_or_invalid_meta_path:%s" % meta_rel)
		var vox_m: float = float(a.get("voxel_size_m", 0.0625))
		if vox_m > 0.0626:
			warnings.append("asset_voxel_coarser_than_standard:%s:%.4f" % [eid, vox_m])
		var resolved_glb: String = pack_root_dir.path_join(glb_rel) if not pack_root_dir.is_empty() else glb_rel
		var resolved_meta: String = pack_root_dir.path_join(meta_rel) if not pack_root_dir.is_empty() else meta_rel
		if require_files_exist and not pack_root_dir.is_empty():
			if not FileAccess.file_exists(resolved_glb):
				errors.append("missing_asset_glb:%s" % resolved_glb)
			if not FileAccess.file_exists(resolved_meta):
				errors.append("missing_asset_meta:%s" % resolved_meta)
		out.append({
			"entry_id": eid,
			"category": str(a.get("category", "prop")),
			"glb_path": glb_rel,
			"meta_path": meta_rel,
			"resolved_glb_path": resolved_glb,
			"resolved_meta_path": resolved_meta,
			"voxel_size_m": vox_m,
			"scale": clampf(float(a.get("scale", 1.0)), 0.05, 50.0),
		})
	return out


func _is_valid_slug(s: String) -> bool:
	if s.length() < 2 or s.length() > 63:
		return false
	for i: int in range(s.length()):
		var c: int = s.unicode_at(i)
		var is_lower: bool = (c >= 97 and c <= 122)
		var is_digit: bool = (c >= 48 and c <= 57)
		var is_sep: bool = (c == 95 or c == 45)
		if i == 0 and not (is_lower or is_digit):
			return false
		if not (is_lower or is_digit or is_sep):
			return false
	return true


func _is_valid_semver(s: String) -> bool:
	var parts: PackedStringArray = s.split(".")
	if parts.size() < 3:
		return false
	for i: int in range(3):
		var seg: String = parts[i]
		if i == 2 and seg.contains("-"):
			seg = seg.split("-")[0]
		if seg.is_empty() or not seg.is_valid_int():
			return false
	return true


func _is_safe_relative_pack_path(rel_path: String) -> bool:
	if rel_path.is_empty():
		return false
	if rel_path.begins_with("/") or rel_path.begins_with("\\") or rel_path.contains("://") or rel_path.contains("\\"):
		return false
	var segments: PackedStringArray = rel_path.split("/")
	for seg: String in segments:
		if seg == ".." or seg == "." or seg.is_empty():
			return false
	return true


func _count_pack_sections(pack: Dictionary) -> Dictionary:
	return {
		"rules": (pack.get("rules", []) as Array).size(),
		"biomes": (pack.get("biomes", []) as Array).size(),
		"recipes": (pack.get("recipes", []) as Array).size(),
		"npcs": (pack.get("npcs", []) as Array).size(),
		"quests": (pack.get("quests", []) as Array).size(),
		"assets": (pack.get("assets", []) as Array).size(),
	}


func _filter_out_pack(items: Array[Dictionary], pack_id: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for item: Dictionary in items:
		if str(item.get("_pack_id", "")) != pack_id:
			out.append(item)
	return out
