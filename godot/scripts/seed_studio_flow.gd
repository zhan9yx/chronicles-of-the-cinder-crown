class_name SeedStudioFlow
extends RefCounted
## Commit boundaries shared by the title studio and in-world magic mirrors.

const Outfit = preload("res://scripts/seed_npc_outfit.gd")

const MIRROR_SITES: Array[String] = ["residence", "inn", "camp"]
const MIRROR_PALETTE_CHANNELS: Array[String] = [
	"skin_base", "skin_warm", "skin_shadow", "hair_base", "hair_highlight",
	"iris_dark", "iris_bright", "brow", "beard", "tattoo", "scar",
]
const ORIGIN_CULTURES: Dictionary = {
	"harbor": "freeport",
	"pilgrim": "morningstar",
	"caravan": "steppe_nomad",
}

var _mirror_site: String = ""
var _mirror_recipe: Dictionary = {}
var _apply_appearance: Callable


static func prepare_embark(draft: AppearanceDraftController) -> Dictionary:
	if draft == null or draft.mirror_mode:
		return {"ok": false, "code": "missing_appearance_draft", "error": "角色档案尚未载入。"}
	var recipe: Dictionary = draft.get_commit_recipe()
	# Wardrobe trials cannot become owned items or public character appearance.
	recipe.erase("wardrobe")
	if str(recipe.get("actorId", "")) != "player_hero":
		return {"ok": false, "code": "invalid_player_actor", "error": "角色档案无效。"}
	if not ORIGIN_CULTURES.has(recipe.get("originId")) or not AppearanceDraftController.VOICES.has(recipe.get("voiceId")):
		return {"ok": false, "code": "invalid_character_background", "error": "请选择角色出身和声线。"}
	var validated: Dictionary = draft.validate_recipe(recipe)
	if not bool(validated.get("ok", false)):
		return validated
	return {
		"ok": true,
		"recipe": recipe,
		"committed_revision": int(recipe.get("revision", 1)),
		"granted_unowned_items": 0,
	}


static func starter_gear_for(recipe: Dictionary) -> Array[Dictionary]:
	var origin: String = str(recipe.get("originId", "harbor"))
	var culture: String = str(ORIGIN_CULTURES.get(origin, ""))
	var race: String = str(recipe.get("raceId", ""))
	if culture.is_empty() or race.is_empty():
		return []
	return Outfit.get_starter_outfit(culture, race)


func begin_mirror(site_kind: String, recipe: Dictionary, apply_callback: Callable) -> Dictionary:
	if not MIRROR_SITES.has(site_kind):
		return {"ok": false, "code": "mirror_site_required", "error": "需要在住所、旅店或营地使用魔镜。"}
	if not _mirror_site.is_empty():
		return {"ok": false, "code": "mirror_already_open", "error": "魔镜已打开。"}
	var check: Dictionary = CharacterSaveAdapter.new().validate_appearance_recipe(recipe)
	if not bool(check.get("ok", false)):
		return check
	if str(recipe.get("actorId", "")) != "player_hero" or not apply_callback.is_valid():
		return {"ok": false, "code": "mirror_actor_unavailable", "error": "找不到可编辑的角色档案。"}
	_mirror_site = site_kind
	_mirror_recipe = recipe.duplicate(true)
	_apply_appearance = apply_callback
	return {"ok": true, "mode": "mirror", "site_kind": _mirror_site}


func commit_mirror(draft: AppearanceDraftController, _cmd_id: String = "") -> Dictionary:
	if _mirror_site.is_empty() or draft == null or not _apply_appearance.is_valid():
		return {"ok": false, "code": "mirror_closed", "error": "魔镜已关闭。"}
	if not draft.mirror_mode or not draft.mirror_identity_intact():
		return {"ok": false, "code": "mirror_locked", "error": "魔镜只可改变外貌。"}
	var edited: Dictionary = draft.get_commit_recipe()
	var original_draft: Dictionary = draft.get_committed_recipe()
	var expected_revision: int = int(_mirror_recipe["revision"])
	if (
		edited.get("actorId") != _mirror_recipe["actorId"]
		or edited.get("raceId") != _mirror_recipe["raceId"]
		or int(original_draft.get("revision", -1)) != expected_revision
	):
		return {"ok": false, "code": "mirror_revision_conflict", "error": "角色档案已变更，请重新打开魔镜。"}

	var candidate: Dictionary = _mirror_recipe.duplicate(true)
	for field: String in AppearanceDraftController.MIRROR_FIELDS:
		if field in ["paletteIds", "paletteChannels"]:
			continue
		if edited.has(field) and edited[field] != original_draft.get(field):
			candidate[field] = edited[field]
		elif original_draft.has(field) and not edited.has(field):
			candidate.erase(field)
	_copy_palette_edits(candidate, edited, original_draft, "paletteIds", ["skin", "hair", "iris", "brow"])
	_copy_palette_edits(candidate, edited, original_draft, "paletteChannels", MIRROR_PALETTE_CHANNELS)

	var receipt: Dictionary = {
		"ok": true,
		"recipe": candidate,
		"committed_revision": expected_revision,
		"granted_unowned_items": 0,
		"live_applied": true,
	}
	if candidate != _mirror_recipe:
		var check: Dictionary = draft.validate_recipe(candidate)
		if not bool(check.get("ok", false)):
			return check
		var applied: Dictionary = _apply_appearance.call(candidate, {
			"source": "magic_mirror",
			"expected_revision": expected_revision,
			"allow_rehydrate": false,
			"replace_recipe": true,
		})
		if not bool(applied.get("ok", false)):
			return applied
		var applied_recipe: Dictionary = applied.get("recipe", candidate)
		receipt["recipe"] = applied_recipe
		receipt["committed_revision"] = int(applied_recipe.get("revision", expected_revision))
	cancel_mirror()
	return receipt


func cancel_mirror() -> void:
	_mirror_site = ""
	_mirror_recipe = {}
	_apply_appearance = Callable()


static func _copy_palette_edits(
	candidate: Dictionary, edited: Dictionary, original: Dictionary, field: String, editable: Array
) -> void:
	var edited_palette: Dictionary = edited.get(field, {}) if edited.get(field) is Dictionary else {}
	var original_palette: Dictionary = original.get(field, {}) if original.get(field) is Dictionary else {}
	if edited_palette == original_palette:
		return
	var result: Dictionary = candidate.get(field, {}) if candidate.get(field) is Dictionary else {}
	for channel: String in editable:
		if edited_palette.has(channel) and edited_palette[channel] != original_palette.get(channel):
			result[channel] = edited_palette[channel]
		elif original_palette.has(channel) and not edited_palette.has(channel):
			result.erase(channel)
	if not result.is_empty():
		candidate[field] = result
	elif candidate.has(field):
		candidate.erase(field)
