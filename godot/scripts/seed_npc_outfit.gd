extends RefCounted

## Per-world wardrobe decisions. The index proves a single item against the
## neutral body, so choose one authored accent for the cultural base outfit.
## Do not infer compatibility of two new items from two independent fits.
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const Fitter = preload("res://scripts/wearable_fitter.gd")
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
const V7_EXTENDED_LOADOUT_ORDER: Array[String] = [
	"upper_outfit", "lower_outfit", "footwear_shoes",
	"waist_ornament", "cloak_backpiece", "headwear_hat",
	"face_accessory", "gloves",
]
const V7_EXTENDED_WEAR_PERMILLE := {
	"upper_outfit": 1000, "lower_outfit": 1000, "footwear_shoes": 1000,
	"waist_ornament": 700, "cloak_backpiece": 450, "headwear_hat": 650,
	"face_accessory": 350, "gloves": 600,
}
const V7_DEFAULT_GLOVE_IDS: Array[String] = [
	"glove_fingerless_travel_leather",
	"glove_wool_lined_frost_mitts",
	"glove_silk_ceremonial_dress_gloves",
	"glove_ranger_archery_bracer_gloves",
	"glove_forged_iron_vanguard_gauntlets",
	"glove_gilded_paladin_plate_gauntlets",
	"glove_arcane_runethread_caster_wraps",
	"glove_brass_riveted_smithing_gauntlets",
]

static var _slot_options: Dictionary = {} # "race|slot" -> Array[Dictionary]


static func clear_static_cache() -> void:
	_slot_options.clear()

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


## V7 8-slot deterministic loadout supporting `gloves` when available in the
## baked catalog (or optional `extra_glove_ids` pool), falling back cleanly when
## a slot has no baked entries. Preserves 7-slot behavior for all base slots.
static func v7_eight_slot_loadout(
	race_id: String,
	culture: String,
	faction: String,
	key: String,
	extra_glove_ids: Array = []
) -> Dictionary:
	var loadout := {}
	var chosen: Array[String] = []
	for slot: String in V7_EXTENDED_LOADOUT_ORDER:
		var wear := ("loadout.%d|%s|%s|wear" % [VERSION, key, slot]).sha256_text().left(8).hex_to_int() % 1000
		if wear >= int(V7_EXTENDED_WEAR_PERMILLE.get(slot, 500)):
			continue
		var free: Array = slot_options(race_id, slot).duplicate()
		var glove_pool: Array = extra_glove_ids if not extra_glove_ids.is_empty() else V7_DEFAULT_GLOVE_IDS
		if free.is_empty() and slot == "gloves" and not glove_pool.is_empty():
			for gid_v: Variant in glove_pool:
				var gid: String = str(gid_v).strip_edges()
				if not gid.is_empty():
					free.append({"id": gid, "host_slot": "gloves", "cultures": []})
		var attempt := 0
		while not free.is_empty():
			var pick := _pick(free, culture, faction, "loadout|%s|%s|%d" % [key, slot, attempt], [])
			if pick.is_empty():
				break
			var clear := true
			for prior: String in chosen:
				if not Wardrobe.conflict_reason(prior, str(pick.id)).is_empty():
					clear = false
					break
			if clear:
				loadout[slot] = str(pick.id)
				chosen.append(str(pick.id))
				break
			free.erase(pick)
			attempt += 1
	return loadout


## Computes an NPC's non-destructive V7 presentation summary from an active loadout
## dictionary (`slot -> asset_id` or `slot -> {"asset_id": ...}`) without mutating
## `saved_hairstyle_id`.
static func resolve_npc_v7_presentation(loadout: Dictionary, saved_hairstyle_id: String = "") -> Dictionary:
	var best_tier: String = "OPEN_CROWN"
	var best_prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var source_hw_id: String = ""
	var footwear_l1_active: bool = false
	var split_skirt_active: bool = false
	var gloves_equipped: bool = false
	var active_slots: Array[String] = []
	var pitches_by_slot: Dictionary = {}

	for slot_v: Variant in loadout.keys():
		var slot: String = str(slot_v).strip_edges()
		var pick: Variant = loadout[slot_v]
		var item_id: String = ""
		var plan_ctx: Dictionary = {"host_slot": slot}
		if pick is String:
			item_id = (pick as String).strip_edges()
		elif pick is Dictionary:
			var pd: Dictionary = pick as Dictionary
			item_id = str(pd.get("asset_id", pd.get("item_id", pd.get("garment_id", pd.get("id", ""))))).strip_edges()
			plan_ctx = pd.duplicate(true)
			plan_ctx["host_slot"] = slot
		if item_id.is_empty():
			continue
		plan_ctx["item_id"] = item_id
		active_slots.append(slot)
		var v7a: Dictionary = Fitter.build_v7_adaptation_metadata(plan_ctx, slot)
		pitches_by_slot[slot] = float(v7a.get("target_pitch_m", Fitter.resolve_v7_garment_pitch(slot, plan_ctx)))

		if slot == "headwear_hat":
			var tier: String = Fitter.classify_v7_hair_coexistence_tier(item_id, plan_ctx)
			var prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY.get(tier, 0))
			if prio > best_prio or (prio == best_prio and source_hw_id.is_empty()):
				best_tier = tier
				best_prio = prio
				source_hw_id = item_id
		if slot == "footwear_shoes" or bool(v7a.get("footwear_l1", false)):
			footwear_l1_active = true
		if bool(v7a.get("split_skirt", false)):
			split_skirt_active = true
		if slot == "gloves" or bool(v7a.get("gloves_native", false)):
			gloves_equipped = true

	active_slots.sort()
	return {
		"style_id": Fitter.V7_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"saved_hairstyle_id": saved_hairstyle_id,
		"hairstyle_mutated": false,
		"hair_coexistence_tier": best_tier,
		"hair_render_variant": str(Fitter.V7_HAIR_VARIANT_BY_TIER.get(best_tier, "hair.default")),
		"source_headwear_id": source_hw_id,
		"preserve_beard": true,
		"preserve_bangs": best_tier != "FULL_HELM",
		"footwear_l1_active": footwear_l1_active,
		"split_skirt_active": split_skirt_active,
		"gloves_equipped": gloves_equipped,
		"active_slots": active_slots,
		"pitches_by_slot": pitches_by_slot,
	}


static func validate_loadout(race_id: String, loadout: Dictionary) -> Dictionary:
	var outfit := {}
	for slot: String in loadout:
		if not slot in SLOTS:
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
