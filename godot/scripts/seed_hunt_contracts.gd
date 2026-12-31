extends Node
## One opt-in hunt at a time. The combat snapshot owns HP and death state.
## The trophy ledger owns pickups, even after the target model is retired.

const TARGET := "hunt_contract_target"
const CAMP_RADIUS := 26.0
const SHORE := "shoreline"
const RIDGE := "ridge"
const FIELD := "wilds"
const MAX_SERIAL := 2147483647
const REGION_NAMES := {SHORE: "港湾浅滩", RIDGE: "边境山脊", FIELD: "营地林地"}
const RANKS := ["Fodder", "Normal", "Elite", "Boss"]
const SMALL_GAME := ["hare", "chicken", "goose", "c8_rnch_white_plume_grey_goose", "brook_fish", "sand_crab", "c7_life_coldspring_taimen"]

var _world: Node
var _combat: Node
var _ecology: Node
var _hydrator: SeedAssetHydrator
var _sources: Dictionary = {}
var _serial := 0
var _species_id := ""


func bind(world: Node) -> void:
	_world = world
	_combat = world.get("_combat_ecology_loop") as Node
	_ecology = world.get("_npc_ecology") as Node
	_ecology.set("hunt_support_height", _support_height)
	_hydrator = world.get("_hydrator") as SeedAssetHydrator
	_sources.clear()
	var catalog: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/trophy_catalog_v1.json"))
	for recipe: Dictionary in catalog.recipes:
		for id: String in recipe.source_species:
			_sources[id] = catalog.species[id]


func _anchor(id: String) -> Vector3:
	return _world.call("_get_district_pos", id, Vector3.INF)


func _region(id: String, profile: Dictionary) -> String:
	if profile.taxonomy in ["fish", "shellfish", "mollusk"] or profile.element == "water" or id in ["sand_crab", "abyssjaw_lanternwhale", "gloomglow_medusa"]:
		return SHORE
	if profile.element in ["frost", "fire"] or profile.taxonomy == "construct" or int(profile.tier) >= 3:
		return RIDGE
	return FIELD


func _support_height(x: float, z: float, base: float, region: String) -> float:
	if region != SHORE:
		return _ground(x, z, base)
	var city := _world.get("_city_composition_runtime") as Node
	if not is_instance_valid(city):
		return INF
	var water: Object = city.call("get_water_domain_renderer")
	if not is_instance_valid(water):
		return INF
	var point: Dictionary = water.call("sample_domain_at_world", x, z)
	if not point.get("ok", false) or not point.get("in_bounds", false):
		return INF
	var depth := float(point.water_depth_m)
	if depth < 0.12 or depth > 1.5 or float(point.wet_mask) <= 0.2:
		return INF
	return maxf(float(point.seabed_y_m), float(point.water_surface_y_m) - 0.18)


func _shore_position(seed_index: int) -> Vector3:
	# Probe the shallows next to the launch steps, not a random ocean cell.
	var plan: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/capital_waterfront_v06.json"))
	var steps: Array = plan.shoreline.boatLaunchSteps
	for index: int in steps.size():
		var toe: Array = steps[(seed_index + index) % steps.size()].toXYZ
		for dz: float in [2.0, 0.0, -2.0, -4.0, 4.0, 6.0]:
			var x := float(toe[0]) + (3.5 if seed_index % 2 == 0 else -3.5)
			var z := float(toe[2]) + dz
			var y := _support_height(x, z, 0.0, SHORE)
			if is_finite(y):
				return Vector3(x, y, z)
	return Vector3.INF


func _ground(x: float, z: float, base: float) -> float:
	if _world.has_method("sample_relief_support_v5"):
		var sky_y: float = maxf(base + 140.0, 720.0)
		var result: Dictionary = _world.call("sample_relief_support_v5", x, sky_y, z, sky_y + 160.0, 2.0)
		if result.get("found", false):
			return float(result.y_m)
		if _world.get("_v5_relief_active"):
			return INF
	var stream := _world.get("_world_stream") as Node
	if is_instance_valid(stream) and stream.has_method("get_ground_height_at"):
		return float(stream.call("get_ground_height_at", Vector2(x, z)))
	return INF


func _position(id: String, region: String, serial: int) -> Vector3:
	var key := absi(("%s:%d" % [id, serial]).hash())
	if region == SHORE:
		return _shore_position(key)
	var camp := _anchor("wilds_camp")
	if not camp.is_finite():
		return Vector3.INF
	# The ridge lies northwest of camp. The lowland clearings are east
	# and south, away from the steep western face of the camp terrace.
	var centers := [Vector3(-70, 0, -168), Vector3(-45, 0, -192)] if region == RIDGE else [Vector3(30, 0, 27), Vector3(-10, 0, 47), Vector3(43, 0, -6)]
	for center: Vector3 in centers:
		for i: int in 8:
			var offset := Vector3.RIGHT.rotated(Vector3.UP, TAU * ((key + i) % 8) / 8.0) * 12.0
			var p := ((camp + center + offset) * 1000.0).round() / 1000.0
			p.y = _ground(p.x, p.z, camp.y)
			if not p.is_finite() or absf(p.y - camp.y) > 40.0:
				continue
			var flat := true
			for dir: Vector3 in [Vector3.RIGHT, Vector3.LEFT, Vector3.FORWARD, Vector3.BACK]:
				var y := _ground(p.x + dir.x * 2.0, p.z + dir.z * 2.0, camp.y)
				if not is_finite(y) or absf(y - p.y) > 0.75:
					flat = false
					break
			if flat:
				return p
	return Vector3.INF


func _failure(reason: String, message: String) -> Dictionary:
	return {"ok": false, "reason": reason, "message": message}


func _candidate(id: String, serial: int) -> Dictionary:
	if not _sources.has(id):
		return _failure("unknown_hunt_source", "该生物不在委托清单中。")
	var profile: Dictionary = _sources[id]
	var path := _hydrator.get_formal_asset_glb_path(profile.asset_id) if _hydrator != null else ""
	if not path.begins_with("res://assets/catalog/") or path.get_file().get_basename() != profile.asset_id:
		return _failure("missing_hunt_model", "目标模型尚未入库。")
	var region := _region(id, profile)
	var pos := _position(id, region, serial)
	if not pos.is_finite():
		if region == SHORE:
			return _failure("no_shallows", "港湾水域尚无可涉水的浅滩。")
		return _failure("no_ground", "找不到适合目标活动的平地。")
	var origin := _anchor("harbor_quay" if region == SHORE else "wilds_camp")
	if not origin.is_finite():
		return _failure("no_district", "委托区域尚未载入。")
	var delta := pos - origin
	var hint := "%s向%s%d米、向%s%d米" % [
		"港湾码头" if region == SHORE else "荒野营地",
		"西" if delta.x < 0 else "东", roundi(absf(delta.x)),
		"北" if delta.z < 0 else "南", roundi(absf(delta.z)),
	]
	return {
		"ok": true, "creature_id": TARGET, "species_id": id, "serial": serial, "pos": pos, "region": region,
		"message": "%s出没在%s，从%s。" % [profile.name, REGION_NAMES[region], hint],
	}


func accept(species_id: String) -> Dictionary:
	if not is_instance_valid(_world) or not is_instance_valid(_combat) or not is_instance_valid(_ecology):
		return _failure("not_bound", "狩猎委托暂不可用。")
	var player := _world.get("player") as Node3D
	if not is_instance_valid(player) or not player.global_position.is_finite() or player.global_position.distance_to(_anchor("wilds_camp")) > CAMP_RADIUS:
		return _failure("not_at_camp", "请到城外荒野营地接取委托。")
	var current: Dictionary = _combat.call("get_unit_state", TARGET)
	if current.get("alive", false):
		var existing := _candidate(_species_id, _serial)
		return _failure("hunt_active", "请先完成当前委托。" + str(existing.message))
	if _serial >= MAX_SERIAL:
		return _failure("serial_exhausted", "委托序号已用尽。")
	var candidate := _candidate(species_id, _serial + 1)
	return _replace(candidate) if candidate.ok else candidate


func _retire() -> void:
	_combat.call("retire_hunt_target")
	_ecology.call("retire_hunt_target")
	_species_id = ""


func _replace(candidate: Dictionary) -> Dictionary:
	var id: String = candidate.species_id
	var profile: Dictionary = _sources[id]
	var shore: bool = candidate.region == SHORE
	var tier := int(profile.tier)
	var prey: bool = id in SMALL_GAME or profile.taxonomy == "shellfish"
	var clade := "herbivore" if prey else ("construct" if profile.taxonomy == "construct" else ("apex" if tier >= 3 else "pack_hostile"))
	var spec := {
		"id": TARGET, "hunt_serial": candidate.serial, "species_id": id, "family_id": id,
		"entry_id": profile.asset_id, "name_zh": profile.name, "pos": candidate.pos,
		"zone": candidate.region, "rank": RANKS[tier - 1], "clade": clade,
		"disposition": "hostile", "roam_radius": 1.2 if shore else 9.0,
		"move_speed": 0.4 if shore else 2.5, "base_hp": 20.0 if prey else 72.0,
		"alert_radius": 7.5 if shore else 14.0, "attack_range": 2.2 + 0.35 * tier,
	}
	_retire()
	var result: Dictionary = _combat.call("spawn_emergent_creature", _hydrator, spec)
	if not result.get("ok", false):
		return _failure("hunt_spawn_failed", "目标模型载入失败，未接取委托。")
	_species_id = id
	_serial = int(candidate.serial)
	return candidate


func save_state() -> Dictionary:
	return {"schema_version": 1, "serial": _serial, "species_id": _species_id}


func _integer(value: Variant) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and floorf(float(value)) == float(value)


func validate_state(data: Variant) -> Dictionary:
	if not data is Dictionary:
		return _failure("invalid_hunt_state", "委托存档损坏。")
	if data.is_empty():
		return {"ok": true}
	if data.size() != 3 or data.get("schema_version") != 1 or not data.get("species_id") is String or not _integer(data.get("serial")):
		return _failure("invalid_hunt_state", "委托存档格式错误。")
	if data.serial < 0 or data.serial > MAX_SERIAL or (data.species_id != "" and data.serial == 0):
		return _failure("invalid_hunt_serial", "委托序号错误。")
	if data.species_id == "":
		return {"ok": true}
	return _candidate(data.species_id, int(data.serial))


func validate_combat_snapshot(data: Variant, combat_snapshot: Variant) -> Dictionary:
	var checked := validate_state(data)
	if not checked.ok:
		return checked
	var invalid := _failure("hunt_snapshot_mismatch", "委托目标和战斗存档不一致。")
	if not combat_snapshot is Dictionary or not combat_snapshot.get("units", []) is Array:
		return invalid
	var deaths: Variant = combat_snapshot.get("creature_death_serials", {})
	if not deaths is Dictionary or not _integer(deaths.get(TARGET, 0)):
		return invalid
	var last_death := int(deaths.get(TARGET, 0))
	if last_death < 0 or last_death > data.get("serial", 0):
		return invalid
	var found := false
	for unit: Variant in combat_snapshot.get("units", []):
		if not unit is Dictionary or unit.get("id") != TARGET:
			continue
		if found or not checked.has("pos") or unit.get("species_id") != checked.species_id or unit.get("hunt_serial") != checked.serial:
			return invalid
		found = true
		var mm: Variant = unit.get("pos_mm")
		if not mm is Array or mm.size() != 3 or not _integer(mm[0]) or not _integer(mm[1]) or not _integer(mm[2]):
			return invalid
		var pos := Vector3(mm[0], mm[1], mm[2]) / 1000.0
		var home: Vector3 = checked.pos
		var horizontal := Vector2(pos.x - home.x, pos.z - home.z)
		if not pos.is_finite() or horizontal.length() > (1.3 if checked.region == SHORE else 9.1):
			return invalid
		var height := _support_height(pos.x, pos.z, home.y, checked.region)
		if not is_finite(height) or absf(pos.y - height) > 0.1:
			return invalid
		if not unit.get("alive") is bool or not unit.get("loot_dropped") is bool or unit.alive == unit.loot_dropped:
			return invalid
		if last_death != int(checked.serial) - (1 if unit.alive else 0):
			return invalid
		if not _integer(unit.get("hp_x10")) or unit.hp_x10 < 0 or (unit.hp_x10 > 0) != unit.alive:
			return invalid
	return {"ok": true} if found == checked.has("pos") else invalid


func restore_state(data: Variant) -> Dictionary:
	var checked := validate_state(data)
	if not checked.ok:
		return checked
	if checked.has("pos"):
		return _replace(checked)
	_combat.call("reset_hunt_serial_for_restore")
	_retire()
	_serial = int(data.get("serial", 0))
	return {"ok": true}
