extends RefCounted

## Deterministic resident roster for the crowd runtime. The world seed alone
## decides identity, race, culture, occupation, homes, schedule offsets and the
## 7-slot loadout. Presentation quality never reaches this file.
## Storage is struct-of-arrays so 1,000+ residents stay cheap at SIM_ABSTRACT.
const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const VERSION := 1
const DEFAULT_COUNT := 1000
const MAX_COUNT := 4096
const DIASPORA_PERMILLE := 60
const WARDROBE_PATH := "res://../data/characters/cultural_wardrobes.json"
const PALETTE_PATH := "res://../data/characters/palette_sets.json"
## Population share per culture, in permille. Freeport is the capital.
const CULTURE_SHARE := {
	"freeport": 460, "steppe_nomad": 140, "morningstar": 120, "copperanvil": 80,
	"emerald_bough": 70, "ironthorn": 70, "mistfen": 60,
}
## Default district anchors on the capital plan. Callers may override them.
const DISTRICT_ANCHORS := {
	"freeport": Vector3(0, 0, 0), "steppe_nomad": Vector3(-260, 0, 120),
	"morningstar": Vector3(150, 0, -180), "copperanvil": Vector3(220, 0, 140),
	"emerald_bough": Vector3(-180, 0, -220), "ironthorn": Vector3(320, 0, -40),
	"mistfen": Vector3(-320, 0, -60),
}
const HOME_RADIUS_M := 70.0
const WORK_RADIUS_M := 45.0

var world_seed := 0
var count := 0
var digest := ""
var races := PackedStringArray()
var pools: Array[Dictionary] = []
var dyes: Array[Dictionary] = []

var ids := PackedStringArray()
var race_index := PackedInt32Array()
var pool_index := PackedInt32Array()
var dye_index := PackedInt32Array()
var height_permille := PackedInt32Array()
var schedule_offset_h := PackedFloat32Array()
var outfit_seed := PackedInt64Array()
var home := PackedVector3Array()
var work := PackedVector3Array()
var primary_color := PackedColorArray()
var secondary_color := PackedColorArray()
## One packed column per slot in Outfit.LOADOUT_ORDER. "" means unworn.
var loadout_columns: Array[PackedStringArray] = []

var _index_by_id: Dictionary = {}


static func _roll(key: String, modulo: int) -> int:
	return ("npcpop.%d|%s" % [VERSION, key]).sha256_text().left(12).hex_to_int() % maxi(modulo, 1)


static func _unit(key: String) -> float:
	return float(_roll(key, 1000003)) / 1000003.0


static func _read_json(path: String) -> Dictionary:
	for candidate: String in [ProjectSettings.globalize_path(path), path.replace("res://../", "res://")]:
		if FileAccess.file_exists(candidate):
			var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(candidate))
			if parsed is Dictionary:
				return parsed
	return {}


func generate(seed_value: int, resident_count: int = DEFAULT_COUNT, options: Dictionary = {}) -> bool:
	if seed_value <= 0 or resident_count <= 0 or resident_count > MAX_COUNT:
		return false
	_load_catalogs()
	if races.is_empty() or pools.is_empty():
		return false
	world_seed = seed_value
	count = resident_count
	var anchors: Dictionary = DISTRICT_ANCHORS.duplicate()
	if options.get("district_anchors") is Dictionary:
		anchors.merge(options.district_anchors, true)
	_resize(resident_count)
	var pools_by_culture := {}
	for i: int in pools.size():
		var culture: String = pools[i].cultureId
		if not pools_by_culture.has(culture):
			pools_by_culture[culture] = []
		pools_by_culture[culture].append(i)
	var cultures := CULTURE_SHARE.keys()
	cultures.sort()
	var share_total := 0
	for culture: String in cultures:
		share_total += int(CULTURE_SHARE[culture]) if pools_by_culture.has(culture) else 0
	var lines := PackedStringArray()
	lines.resize(resident_count)
	var worn_rows: Array[PackedStringArray] = []
	var diaspora := _roll("%d|diaspora_start" % seed_value, races.size())
	for i: int in resident_count:
		var id := "npcpop_%d_%04d" % [seed_value, i]
		var key := "%d|%s" % [seed_value, id]
		var culture := _weighted_culture(cultures, pools_by_culture, share_total, key)
		var culture_pools: Array = pools_by_culture[culture]
		var p: int = culture_pools[_roll(key + "|role", culture_pools.size())]
		var pool: Dictionary = pools[p]
		var race := _pick_race(pool, key)
		if race.is_empty():
			race = races[diaspora % races.size()]
			diaspora += 1
		var r := races.find(race)
		var d := _pick_dye(pool, key)
		var anchor: Vector3 = anchors.get(culture, Vector3.ZERO)
		ids[i] = id
		race_index[i] = r
		pool_index[i] = p
		dye_index[i] = d
		height_permille[i] = 900 + _roll(key + "|height", 201)
		schedule_offset_h[i] = snappedf(_unit(key + "|sched") * 3.0 - 1.5, 0.01)
		outfit_seed[i] = _roll(key + "|outfit", 1 << 40)
		home[i] = anchor + _disc(key + "|home", HOME_RADIUS_M)
		work[i] = anchor + _disc("%s|%s|work" % [culture, pool.role], WORK_RADIUS_M * 0.35) + _disc(key + "|work", WORK_RADIUS_M * 0.5)
		var dye: Dictionary = dyes[d] if d >= 0 else {}
		primary_color[i] = Color.html(str(dye.get("fabricPrimary", "#6b6b6b")))
		secondary_color[i] = Color.html(str(dye.get("fabricTrim", "#c8b48a")))
		var loadout := Outfit.seven_slot_loadout(race, culture, str(pool.factionId), "%s|%d" % [key, outfit_seed[i]])
		var worn := PackedStringArray()
		for slot: String in Outfit.LOADOUT_ORDER:
			worn.append(loadout.get(slot, ""))
		worn_rows.append(worn)
		_index_by_id[id] = i
		lines[i] = "%s|%s|%s|%s|%s|%d|%.2f|%s" % [id, race, culture, pool.role, str(dye.get("id", "")),
			height_permille[i], schedule_offset_h[i], ",".join(worn)]
	loadout_columns.clear()
	for s: int in Outfit.LOADOUT_ORDER.size():
		var column := PackedStringArray()
		column.resize(resident_count)
		for i: int in resident_count:
			column[i] = worn_rows[i][s]
		loadout_columns.append(column)
	digest = "\n".join(lines).sha256_text()
	return true


func index_of(id: String) -> int:
	return int(_index_by_id.get(id, -1))


func race_of(i: int) -> String:
	return races[race_index[i]]


func culture_of(i: int) -> String:
	return pools[pool_index[i]].cultureId


func occupation_of(i: int) -> String:
	return pools[pool_index[i]].role


func faction_of(i: int) -> String:
	return pools[pool_index[i]].factionId


func dye_of(i: int) -> Dictionary:
	return dyes[dye_index[i]] if dye_index[i] >= 0 else {}


func loadout_of(i: int, slots: Array = Outfit.LOADOUT_ORDER) -> Dictionary:
	var out := {}
	for s: int in Outfit.LOADOUT_ORDER.size():
		var slot: String = Outfit.LOADOUT_ORDER[s]
		if slots.has(slot) and not loadout_columns[s][i].is_empty():
			out[slot] = loadout_columns[s][i]
	return out


## Canonical identity for one resident. Never includes tier or presentation.
func identity_of(i: int) -> Dictionary:
	return {
		"npc_id": ids[i], "race_id": race_of(i), "culture_id": culture_of(i),
		"occupation": occupation_of(i), "faction_id": faction_of(i),
		"dye_palette_id": str(dye_of(i).get("id", "")), "height_permille": height_permille[i],
		"schedule_offset_h": schedule_offset_h[i], "outfit_seed": outfit_seed[i],
		"home": home[i], "work": work[i], "loadout": loadout_of(i),
	}


func clear() -> void:
	_resize(0)
	_index_by_id.clear()
	count = 0
	digest = ""


func _resize(n: int) -> void:
	# Packed columns are value types, so resize each member in place.
	ids.resize(n)
	race_index.resize(n)
	pool_index.resize(n)
	dye_index.resize(n)
	height_permille.resize(n)
	schedule_offset_h.resize(n)
	outfit_seed.resize(n)
	home.resize(n)
	work.resize(n)
	primary_color.resize(n)
	secondary_color.resize(n)
	loadout_columns.clear()
	for slot: String in Outfit.LOADOUT_ORDER:
		var column := PackedStringArray()
		column.resize(n)
		loadout_columns.append(column)


func _load_catalogs() -> void:
	if not races.is_empty():
		return
	var bake := _read_json(Wardrobe.BAKE_PATH)
	var known: Array = (bake.get("races", {}) as Dictionary).keys()
	known.sort()
	races = PackedStringArray(known)
	var wardrobe := _read_json(WARDROBE_PATH)
	var palette := _read_json(PALETTE_PATH)
	var dye_ids := {}
	for raw: Variant in palette.get("regionalDyePalettes", []):
		if raw is Dictionary and not str(raw.get("id", "")).is_empty():
			dye_ids[raw.id] = dyes.size()
			dyes.append(raw)
	for raw: Variant in wardrobe.get("culturalPools", []):
		# Named-office pools (the chancellor) are never drawn for residents.
		if not raw is Dictionary or raw.get("role") == "chancellor":
			continue
		var pool: Dictionary = raw.duplicate(true)
		var weights: Array = []
		for entry: Dictionary in pool.get("raceWeights", []):
			if races.has(str(entry.get("raceId", ""))):
				weights.append(entry)
		pool.raceWeights = weights
		var palettes: Array[int] = []
		for dye_id: Variant in pool.get("paletteSets", []):
			if dye_ids.has(dye_id):
				palettes.append(dye_ids[dye_id])
		pool["_dyes"] = palettes
		pools.append(pool)
	pools.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return "%s/%s" % [a.cultureId, a.role] < "%s/%s" % [b.cultureId, b.role])


func _weighted_culture(cultures: Array, available: Dictionary, total: int, key: String) -> String:
	var roll := _roll(key + "|culture", total)
	for culture: String in cultures:
		if not available.has(culture):
			continue
		roll -= int(CULTURE_SHARE[culture])
		if roll < 0:
			return culture
	return available.keys()[0]


func _pick_race(pool: Dictionary, key: String) -> String:
	# A small diaspora, assigned round-robin by the caller, keeps every
	# admitted race present in every city.
	if _roll(key + "|diaspora", 1000) < DIASPORA_PERMILLE or pool.raceWeights.is_empty():
		return ""
	var total := 0
	for entry: Dictionary in pool.raceWeights:
		total += int(entry.weight)
	var roll := _roll(key + "|race", total)
	for entry: Dictionary in pool.raceWeights:
		roll -= int(entry.weight)
		if roll < 0:
			return entry.raceId
	return pool.raceWeights[0].raceId


func _pick_dye(pool: Dictionary, key: String) -> int:
	var choices: Array = pool.get("_dyes", [])
	if choices.is_empty():
		return -1 if dyes.is_empty() else _roll(key + "|dye", dyes.size())
	var total := 0
	for d: int in choices:
		total += int(dyes[d].get("weight", 1))
	var roll := _roll(key + "|dye", total)
	for d: int in choices:
		roll -= int(dyes[d].get("weight", 1))
		if roll < 0:
			return d
	return choices[0]


func _disc(key: String, radius: float) -> Vector3:
	var angle := _unit(key + "|a") * TAU
	var dist := sqrt(_unit(key + "|r")) * radius
	return Vector3(snappedf(cos(angle) * dist, 0.01), 0.0, snappedf(sin(angle) * dist, 0.01))
