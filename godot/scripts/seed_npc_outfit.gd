extends RefCounted

## Per-world wardrobe decisions. The index proves a single item against the
## neutral body, so choose one authored accent for the cultural base outfit.
## Do not infer compatibility of two new items from two independent fits.
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const VERSION := 1
const SOURCE := "wardrobe_index"
const HEAD_SLOTS := ["headwear_hat", "face_accessory"]
const SLOTS := ["upper_outfit", "lower_outfit", "footwear_shoes", "waist_ornament",
		"cloak_backpiece", "headwear_hat", "face_accessory", "gloves"]

## Crowd residents (M3-05) wear one fitted item per studio slot. Core layers
## are always filled when the race has a proven fit; accessories are optional.
const LOADOUT_ORDER: Array[String] = ["upper_outfit", "lower_outfit", "footwear_shoes",
		"waist_ornament", "cloak_backpiece", "headwear_hat", "face_accessory"]
const LOADOUT_WEAR_PERMILLE := {
	"upper_outfit": 1000, "lower_outfit": 1000, "footwear_shoes": 1000,
	"waist_ornament": 700, "cloak_backpiece": 450, "headwear_hat": 650, "face_accessory": 350,
}

static var _slot_options: Dictionary = {} # "race|slot" -> Array[Dictionary]

var _choices: Dictionary = {}
var _by_race: Dictionary = {}


static func get_starter_outfit(culture_id: String, race_id: String) -> Array[Dictionary]:
	var affiliations := [culture_id]
	for path: String in ["res://data/characters/cultural_wardrobes.json", ProjectSettings.globalize_path("res://../data/characters/cultural_wardrobes.json")]:
		if not FileAccess.file_exists(path):
			continue
		var wardrobe: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
		if wardrobe is Dictionary:
			for pool: Dictionary in wardrobe.get("culturalPools", []):
				if pool.cultureId == culture_id and pool.role == "civilian":
					affiliations.append(pool.factionId)
			break
	var candidates: Array = []
	for row: Dictionary in _compatible(race_id):
		for tag: String in row.get("cultures", []):
			if affiliations.has(tag):
				candidates.append(row)
				break
	var chosen := _pick(candidates, culture_id, affiliations.back(), "starter|%s|%s" % [culture_id, race_id], [])
	var result: Array[Dictionary] = []
	if not chosen.is_empty():
		result.append(chosen.duplicate(true))
	return result


static func _compatible(race_id: String) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for slot: String in SLOTS:
		for row: Dictionary in Wardrobe.options_for(race_id, slot):
			if row.get("ok", false) and row.get("host_slot") == slot:
				result.append(row)
	result.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.id < b.id)
	return result


static func slot_options(race_id: String, slot: String) -> Array:
	var cache_key := race_id + "|" + slot
	if not _slot_options.has(cache_key):
		var rows: Array[Dictionary] = []
		for row: Dictionary in Wardrobe.options_for(race_id, slot):
			if row.get("ok", false) and row.get("host_slot") == slot:
				rows.append(row)
		rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.id < b.id)
		_slot_options[cache_key] = rows
	return _slot_options[cache_key]


## Returns host slot -> asset id. Each pick is fitted for the race on its own
## slot and never intersects an earlier pick, so validate_outfit always passes.
static func seven_slot_loadout(race_id: String, culture: String, faction: String, key: String) -> Dictionary:
	var loadout := {}
	var chosen: Array[String] = []
	for slot: String in LOADOUT_ORDER:
		var wear := ("loadout.%d|%s|%s|wear" % [VERSION, key, slot]).sha256_text().left(8).hex_to_int() % 1000
		if wear >= int(LOADOUT_WEAR_PERMILLE[slot]):
			continue
		var free: Array = slot_options(race_id, slot).duplicate()
		var attempt := 0
		while not free.is_empty():
			var pick := _pick(free, culture, faction, "loadout|%s|%s|%d" % [key, slot, attempt], [])
			var clear := true
			for prior: String in chosen:
				if not Wardrobe.conflict_reason(prior, pick.id).is_empty():
					clear = false
					break
			if clear:
				loadout[slot] = pick.id
				chosen.append(pick.id)
				break
			free.erase(pick)
			attempt += 1
	return loadout


static func validate_loadout(race_id: String, loadout: Dictionary) -> Dictionary:
	var outfit := {}
	for slot: String in loadout:
		if not slot in LOADOUT_ORDER:
			return {"ok": false, "reason": "wardrobe_host_slot_mismatch", "host_slot": slot}
		outfit[slot] = {"asset_id": loadout[slot]}
	return Wardrobe.validate_outfit({"raceId": race_id, "bodyProfile": {}}, outfit)


static func _pick(options: Array, culture: String, faction: String, key: String, base: Array) -> Dictionary:
	var pinned := {}
	var preferred := {}
	for piece: Dictionary in base:
		if piece.pinned:
			pinned[piece.host_slot] = true
		preferred[piece.garment_id] = true
	var total := 0
	var weights: Array[int] = []
	for row: Dictionary in options:
		var tags: Array = row.get("cultures", [])
		var weight := 8 if tags.has(culture) or tags.has(faction) else 1
		if preferred.has(row.id):
			weight *= 4
		if pinned.has(row.host_slot) or (row.host_slot in HEAD_SLOTS and (pinned.has("headwear_hat") or pinned.has("face_accessory"))):
			weight = 0
		weights.append(weight)
		total += weight
	if total == 0:
		return {}
	var roll := ("wardrobe.%d|%s" % [VERSION, key]).sha256_text().left(12).hex_to_int() % total
	for i: int in options.size():
		roll -= weights[i]
		if roll < 0:
			return options[i]
	return {}


func dress(race: String, culture: String, faction: String, key: String, base: Array) -> void:
	if not _by_race.has(race):
		_by_race[race] = _compatible(race)
	var choice := _pick(_by_race[race], culture, faction, key, base)
	for i: int in range(base.size() - 1, -1, -1):
		var piece: Dictionary = base[i]
		if piece.pinned:
			continue
		# A rejected catalog accessory must not come back as an automatic
		# procedural proxy. Existing plot pins and foundation garments stay.
		if piece.host_slot in HEAD_SLOTS and (choice.get("host_slot") in HEAD_SLOTS or Wardrobe.has_item(piece.garment_id)):
			base.remove_at(i)
		elif piece.host_slot == choice.get("host_slot"):
			base.remove_at(i)
	if choice.is_empty():
		return
	base.append({
		"garment_id": choice.id, "host_slot": choice.host_slot,
		"mount_slots": choice.mount_slots.duplicate(), "layer": int(choice.layer),
		"pinned": false, "source": SOURCE,
	})


func remember(identity: Dictionary) -> void:
	var entry := {}
	for k: String in ["race_id", "culture_id", "candidate_index", "outfit_id", "dye_palette_id"]:
		entry[k] = identity[k]
	entry.garment_pieces = identity.garment_pieces.duplicate(true)
	_choices[identity.npc_id] = entry


func get_choice(id: String) -> Dictionary:
	return _choices.get(id, {})


func clear() -> void:
	_choices.clear()


func snapshot(world_seed: int) -> Dictionary:
	return {"version": VERSION, "world_seed": str(world_seed), "assignments": _choices.duplicate(true)}


func restore(data: Dictionary, world_seed: int) -> bool:
	if data.is_empty():
		clear()
		return true
	if data.get("version") != VERSION or data.get("world_seed") != str(world_seed) or not data.get("assignments") is Dictionary:
		return false
	var restored := {}
	for key: Variant in data.assignments:
		if not key is String or key.is_empty() or not data.assignments[key] is Dictionary:
			return false
		var entry: Dictionary = data.assignments[key].duplicate(true)
		for field: String in ["race_id", "culture_id", "outfit_id", "dye_palette_id"]:
			if not entry.get(field) is String or entry[field].is_empty():
				return false
		if not _in_range(entry.get("candidate_index"), 0, 31) or not entry.get("garment_pieces") is Array:
			return false
		entry.candidate_index = int(entry.candidate_index)
		var ids := {}
		var authored: Array[String] = []
		for raw: Variant in entry.garment_pieces:
			if not raw is Dictionary:
				return false
			var piece: Dictionary = raw
			if not piece.get("garment_id") is String or piece.garment_id.is_empty() or ids.has(piece.garment_id):
				return false
			if not piece.get("host_slot") in SLOTS or not piece.get("mount_slots") is Array or piece.mount_slots.is_empty():
				return false
			if not _in_range(piece.get("layer"), 1, 4) or not piece.get("pinned") is bool or not piece.get("source") is String:
				return false
			for slot: Variant in piece.mount_slots:
				if not slot is String or slot.is_empty():
					return false
			if piece.source == SOURCE:
				var fit := Wardrobe.inspect_fit(entry.race_id, piece.garment_id, piece.host_slot)
				if not fit.ok or fit.mount_slots != piece.mount_slots or fit.layer != piece.layer:
					return false
				for previous: String in authored:
					if not Wardrobe.conflict_reason(previous, piece.garment_id).is_empty():
						return false
				authored.append(piece.garment_id)
			ids[piece.garment_id] = true
			piece.layer = int(piece.layer)
		restored[key] = entry
	_choices = restored
	return true


static func _in_range(value: Variant, low: int, high: int) -> bool:
	return (value is int or value is float) and value >= low and value <= high and value == int(value)
