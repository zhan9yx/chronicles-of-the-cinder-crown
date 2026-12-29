class_name CharacterReplicationController
extends RefCounted

## WP-AC29: Authoritative Multiplayer Character Identity & Equipment Delta Replicator.
##
## Non-blocking, cleanly decoupled protocol controller enforcing Astra §19.3 invariants:
## - Public-only wire packets (`PublicAppearanceState`):
##   `stable_id`, `appearance_recipe`, `visible_slots`, `dye_parameters`,
##   `appearance_revision`, `loadout_revision`, `protocol_version`, `rig_version`,
##   `catalog_version`.
## - STRICTLY ZERO private inventory items, gold, bag contents, auth credentials,
##   internal RNG seeds, or private command receipts ever serialized onto the wire
##   (`private_inventory_leaks == 0`), enforced by BOTH allowlist projection and
##   recursive deep packet auditing.
## - Late-join full snapshot sync and disconnect/reconnect minimal delta catch-up
##   with ZERO duplicate NPC generation (`stable_id` deduplicated & bound in-place).
## - Fail-closed validation rejecting mismatched protocol/schema versions
##   (`version_mismatch`), tampered packets, stale/out-of-order revision rollbacks
##   (`stale_revision_rollback`), and illegal cross-actor / unauthorized client
##   mutations (`unauthorized_character_mutation`) with zero state corruption.

const PROTOCOL_VERSION: int = 2
const CHARACTER_SCHEMA_VERSION: int = 2
const CANONICAL_RIG_VERSION_V2: String = "avatar20_face5_v2"
const CANONICAL_STYLE_ID: String = "teardown_v7_option3"
const CANONICAL_FACE_STYLE: String = "v7_option3"
const V7_STYLE_VERSION: String = "v7_hybrid_final_v1"
const DEFAULT_CATALOG_VERSION: String = "2026.12.22-v2"

const PACKET_FULL_SNAPSHOT: String = "character_public_snapshot"
const PACKET_DELTA_SYNC: String = "character_public_delta"
const PACKET_APPEARANCE_MUTATION: String = "character_appearance_mutation_request"
const PACKET_EQUIPMENT_MUTATION: String = "character_equipment_mutation_request"

const ALLOWED_RECIPE_PUBLIC_KEYS: Array[String] = [
	"schemaVersion",
	"styleId",
	"v7StyleVersion",
	"actorId",
	"raceId",
	"subraceId",
	"sex",
	"ageCohort",
	"rigVersion",
	"rigProfileId",
	"buildId",
	"originId",
	"bodyProfile",
	"heightScale",
	"heightCm",
	"facePresetId",
	"faceStyle",
	"eyeShapeId",
	"noseStyleId",
	"mouthStyleId",
	"lipColorId",
	"lipColorHex",
	"lipPaletteId",
	"faceAccessoryId",
	"hairstyleId",
	"hairColorId",
	"irisColorId",
	"eyebrowId",
	"beardId",
	"earHornAttachmentId",
	"speciesAttachments",
	"skinToneHex",
	"hairColorHex",
	"eyeIrisHex",
	"eyePupilStyle",
	"eyebrowColorHex",
	"beardColorHex",
	"tattooScarId",
	"marks",
	"expressionId",
	"blinkStage",
	"option3Presets",
	"paletteIds",
	"paletteChannels",
	"voiceId",
	"generatorVersion",
	"revision",
]

const ALLOWED_BODY_PROFILE_KEYS: Array[String] = [
	"profileId",
	"archetype",
	"heightPermille",
	"shoulderPermille",
	"waistPermille",
	"hipPermille",
	"musclePermille",
]

const FORBIDDEN_PRIVATE_WIRE_KEYS: Array[String] = [
	"inventory",
	"inventories",
	"private_inventory",
	"privateinventory",
	"inventory_slots",
	"inventoryslots",
	"inventory_items",
	"inventoryitems",
	"inventory_total_count",
	"inventorytotalcount",
	"bag",
	"bags",
	"bag_contents",
	"bagcontents",
	"backpack",
	"stash",
	"unequipped_items",
	"unequippeditems",
	"gold",
	"silver",
	"copper",
	"coins",
	"currency",
	"wallet",
	"money",
	"balance",
	"command_receipts",
	"commandreceipts",
	"recent_command_receipts",
	"recentcommandreceipts",
	"applied_cmd_ids",
	"appliedcmdids",
	"receipts",
	"tx_receipts",
	"txreceipts",
	"tx_id",
	"txid",
	"cmd_id",
	"cmdid",
	"payload_hash",
	"payloadhash",
	"item_instance_id",
	"iteminstanceid",
	"owner_actor_id",
	"owneractorid",
	"consumed_item_ids",
	"consumeditemids",
	"returned_item_ids",
	"returneditemids",
	"auth_token",
	"authtoken",
	"session_token",
	"sessiontoken",
	"credentials",
	"private_key",
	"privatekey",
	"secret",
	"password",
	"steam_ticket",
	"steamticket",
	"world_seed",
	"worldseed",
	"rng_state",
	"rngstate",
	"internal_rng",
	"internalrng",
	"cultural_wardrobe_seed",
	"culturalwardrobeseed",
	"hub_state_snapshot",
	"rust_hub_json",
	"missing_asset_gaps",
	"missingassetgaps",
]

const ALLOWED_PATCH_FIELDS: Array[String] = [
	"facePresetId",
	"faceStyle",
	"sex",
	"ageCohort",
	"eyeShapeId",
	"noseStyleId",
	"mouthStyleId",
	"lipColorId",
	"lipColorHex",
	"lipPaletteId",
	"faceAccessoryId",
	"hairstyleId",
	"hairColorId",
	"irisColorId",
	"eyebrowId",
	"beardId",
	"earHornAttachmentId",
	"bodyProfile",
	"skinToneHex",
	"hairColorHex",
	"eyeIrisHex",
	"eyePupilStyle",
	"eyebrowColorHex",
	"beardColorHex",
	"tattooScarId",
	"expressionId",
	"blinkStage",
	"option3Presets",
	"paletteIds",
	"paletteChannels",
]

var _is_authority: bool = true
var _local_peer_id: int = 1
var _catalog_version: String = DEFAULT_CATALOG_VERSION
var _seq: int = 0
var _resync_epoch: int = 1

# Authoritative host state (strictly public projection, keyed by unique stable_id)
var _authoritative_states: Dictionary = {} # stable_id -> PublicAppearanceState
var _actor_owners: Dictionary = {} # stable_id -> owner_peer_id (1 for host/NPCs)
var _peer_connected: Dictionary = {} # peer_id -> bool
var _peer_synced_revisions: Dictionary = {} # peer_id -> {stable_id: {appearance_revision, loadout_revision}}
var _removed_actor_ids: Array[String] = []

# Client replicated state (strictly bound 1:1 by stable_id, 0 duplicate NPC spawns)
var _client_states: Dictionary = {} # stable_id -> PublicAppearanceState
var _client_bound_entities: Dictionary = {} # stable_id -> {bind_count, instance_token, is_npc, first_seen_seq, last_updated_seq}
var _client_resync_epoch: int = 0
var _client_last_seq: int = 0
var _duplicate_npc_spawn_count: int = 0
var _private_inventory_leak_count: int = 0
var _rejected_request_count: int = 0
var _last_error: Dictionary = {}


# =============================================================================
# Authority & Lifecycle Configuration
# =============================================================================

func set_authority(is_authority: bool, local_peer_id: int = 1) -> void:
	_is_authority = is_authority
	_local_peer_id = local_peer_id


func is_authority() -> bool:
	return _is_authority


func get_local_peer_id() -> int:
	return _local_peer_id


func set_catalog_version(version: String) -> void:
	var clean: String = version.strip_edges()
	if not clean.is_empty():
		_catalog_version = clean


func bump_resync_epoch() -> int:
	_resync_epoch += 1
	return _resync_epoch


func reset() -> void:
	_seq = 0
	_resync_epoch = 1
	_authoritative_states.clear()
	_actor_owners.clear()
	_peer_connected.clear()
	_peer_synced_revisions.clear()
	_removed_actor_ids.clear()
	_client_states.clear()
	_client_bound_entities.clear()
	_client_resync_epoch = 0
	_client_last_seq = 0
	_duplicate_npc_spawn_count = 0
	_private_inventory_leak_count = 0
	_rejected_request_count = 0
	_last_error.clear()


func get_diagnostics() -> Dictionary:
	return {
		"protocol_version": PROTOCOL_VERSION,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"is_authority": _is_authority,
		"local_peer_id": _local_peer_id,
		"seq": _seq,
		"resync_epoch": _resync_epoch,
		"authoritative_actor_count": _authoritative_states.size(),
		"client_replicated_actor_count": _client_states.size(),
		"client_bound_entity_count": _client_bound_entities.size(),
		"duplicate_npc_spawns": _duplicate_npc_spawn_count,
		"private_inventory_leaks": _private_inventory_leak_count,
		"rejected_request_count": _rejected_request_count,
		"last_error": _last_error.duplicate(true),
	}


# =============================================================================
# Strict Public Projection & Deep Privacy Leak Audit
# =============================================================================

static func audit_packet_for_private_leaks(packet: Variant, path: String = "$") -> Dictionary:
	var leaks: Array[String] = []
	_walk_for_private_leaks(packet, path, leaks)
	return {
		"ok": leaks.is_empty(),
		"leak_count": leaks.size(),
		"leaks": leaks,
	}


static func _walk_for_private_leaks(node: Variant, path: String, leaks: Array[String]) -> void:
	if node is Dictionary:
		var d: Dictionary = node as Dictionary
		for k_v: Variant in d.keys():
			var ks: String = str(k_v)
			var norm_k: String = ks.strip_edges().to_lower()
			var child_path: String = "%s.%s" % [path, ks]
			if FORBIDDEN_PRIVATE_WIRE_KEYS.has(norm_k):
				leaks.append("%s (forbidden key '%s')" % [child_path, ks])
			_walk_for_private_leaks(d[k_v], child_path, leaks)
	elif node is Array:
		var arr: Array = node as Array
		for idx: int in range(arr.size()):
			_walk_for_private_leaks(arr[idx], "%s[%d]" % [path, idx], leaks)
	elif node is String:
		var s: String = (node as String).strip_edges()
		if (s.begins_with("{") and s.ends_with("}")) or (s.begins_with("[") and s.ends_with("]")):
			var nested: Variant = JSON.parse_string(s)
			if nested is Dictionary or nested is Array:
				_walk_for_private_leaks(nested, path + "(json)", leaks)


static func _sanitize_public_recipe(raw_recipe: Dictionary, stable_id: String) -> Dictionary:
	var out: Dictionary = {}
	for key: String in ALLOWED_RECIPE_PUBLIC_KEYS:
		if not raw_recipe.has(key):
			continue
		if key == "bodyProfile" and raw_recipe[key] is Dictionary:
			var bp_in: Dictionary = raw_recipe[key] as Dictionary
			var bp_out: Dictionary = {}
			for bpk: String in ALLOWED_BODY_PROFILE_KEYS:
				if bp_in.has(bpk):
					bp_out[bpk] = CharacterSaveAdapter.canonicalize_json(bp_in[bpk])
			out["bodyProfile"] = bp_out
		elif key != "voiceId" or AppearanceDraftController.VOICES.has(raw_recipe[key]):
			out[key] = CharacterSaveAdapter.canonicalize_json(raw_recipe[key])
	out["schemaVersion"] = CHARACTER_SCHEMA_VERSION
	out["actorId"] = stable_id
	out["rigVersion"] = CANONICAL_RIG_VERSION_V2
	out["styleId"] = CANONICAL_STYLE_ID
	out["v7StyleVersion"] = V7_STYLE_VERSION
	out["faceStyle"] = CANONICAL_FACE_STYLE
	if out.has("sex"):
		var sx: String = str(out["sex"]).strip_edges().to_lower()
		out["sex"] = sx if CharacterSaveAdapter.VALID_SEXES.has(sx) else "male"
	else:
		out["sex"] = "male"
	if out.has("ageCohort"):
		var ac: String = str(out["ageCohort"]).strip_edges().to_lower()
		out["ageCohort"] = ac if CharacterSaveAdapter.VALID_AGE_COHORTS.has(ac) else "adult"
	else:
		out["ageCohort"] = "adult"
	var race_s: String = str(out.get("raceId", ""))
	if out["ageCohort"] == "child" or (out["sex"] == "female" and not race_s.contains("dwarf")):
		out["beardId"] = null
		if out.get("option3Presets") is Dictionary:
			(out["option3Presets"] as Dictionary)["beardId"] = "none"
	return CharacterSaveAdapter.canonicalize_json(out) as Dictionary


static func _extract_public_visible_slots_and_dyes(raw_record: Dictionary) -> Dictionary:
	var visible_slots: Dictionary = {}
	var dye_params: Dictionary = {}
	var hair_variant: String = "hair.default"

	# Path 1: already-projected public_state (e.g. from Rust get_character_appearance)
	if raw_record.has("public_state") and raw_record["public_state"] is Dictionary:
		var ps: Dictionary = raw_record["public_state"] as Dictionary
		var ve_v: Variant = ps.get("visibleEquipmentIds", ps.get("visible_slots", {}))
		if ve_v is Dictionary:
			for slot_v: Variant in (ve_v as Dictionary).keys():
				var gid: String = str((ve_v as Dictionary)[slot_v]).strip_edges()
				if not gid.is_empty():
					visible_slots[str(slot_v)] = gid
		var dp_v: Variant = ps.get("dyeParameters", ps.get("dye_parameters", {}))
		if dp_v is Dictionary:
			for dk_v: Variant in (dp_v as Dictionary).keys():
				dye_params[str(dk_v)] = str((dp_v as Dictionary)[dk_v])

	# Path 2: explicit visible_slots on already-public state
	if visible_slots.is_empty() and raw_record.has("visible_slots") and raw_record["visible_slots"] is Dictionary:
		var vs: Dictionary = raw_record["visible_slots"] as Dictionary
		for slot_v: Variant in vs.keys():
			var gid: String = str(vs[slot_v]).strip_edges()
			if not gid.is_empty():
				visible_slots[str(slot_v)] = gid
	if dye_params.is_empty() and raw_record.has("dye_parameters") and raw_record["dye_parameters"] is Dictionary:
		var dp2: Dictionary = raw_record["dye_parameters"] as Dictionary
		for dk_v: Variant in dp2.keys():
			dye_params[str(dk_v)] = str(dp2[dk_v])

	# Path 3: authoritative CharacterRecord / loadoutState / loadout -> wornLayers
	var loadout_obj: Dictionary = {}
	if raw_record.has("loadoutState") and raw_record["loadoutState"] is Dictionary:
		var ls: Dictionary = raw_record["loadoutState"] as Dictionary
		if ls.has("loadout") and ls["loadout"] is Dictionary:
			loadout_obj = ls["loadout"] as Dictionary
	elif raw_record.has("loadout") and raw_record["loadout"] is Dictionary:
		loadout_obj = raw_record["loadout"] as Dictionary

	if not loadout_obj.is_empty():
		var hs_v: Variant = loadout_obj.get("hairState", null)
		if hs_v is Dictionary:
			hair_variant = str((hs_v as Dictionary).get("renderVariant", "hair.default"))
		if visible_slots.is_empty():
			var wl_v: Variant = loadout_obj.get("wornLayers", null)
			if wl_v is Dictionary:
				var wl: Dictionary = wl_v as Dictionary
				for l_key: String in ["L1", "L2", "L3", "L4"]:
					if not (wl.get(l_key, null) is Dictionary):
						continue
					var bucket: Dictionary = wl[l_key] as Dictionary
					for slot_v: Variant in bucket.keys():
						var item_v: Variant = bucket[slot_v]
						if not (item_v is Dictionary):
							continue
						var item_d: Dictionary = item_v as Dictionary
						if bool(item_d.get("hiddenByOverride", false)):
							continue
						var gid: String = str(item_d.get("garmentId", "")).strip_edges()
						if not gid.is_empty():
							visible_slots[str(slot_v)] = gid
						var dc_v: Variant = item_d.get("dyeChannels", {})
						if dc_v is Dictionary:
							for dk_v: Variant in (dc_v as Dictionary).keys():
								dye_params[str(dk_v)] = str((dc_v as Dictionary)[dk_v])

	if raw_record.has("hair_render_variant"):
		hair_variant = str(raw_record["hair_render_variant"])

	return {
		"visible_slots": CharacterSaveAdapter.canonicalize_json(visible_slots),
		"dye_parameters": CharacterSaveAdapter.canonicalize_json(dye_params),
		"hair_render_variant": hair_variant,
	}


func build_public_appearance_state(raw_record: Dictionary) -> Dictionary:
	var stable_id: String = str(
		raw_record.get("stable_id", raw_record.get("stableId", raw_record.get("actor_id", raw_record.get("actor_public_id", ""))))
	).strip_edges()
	if not CharacterSaveAdapter.is_valid_slug(stable_id):
		return {"ok": false, "code": "invalid_stable_id", "error": "Invalid actor stable_id '%s'" % stable_id}

	var raw_recipe: Dictionary = {}
	if raw_record.has("appearance_recipe") and raw_record["appearance_recipe"] is Dictionary:
		raw_recipe = raw_record["appearance_recipe"] as Dictionary
	elif raw_record.has("appearanceRecipe") and raw_record["appearanceRecipe"] is Dictionary:
		raw_recipe = raw_record["appearanceRecipe"] as Dictionary
	elif raw_record.has("recipe") and raw_record["recipe"] is Dictionary:
		raw_recipe = raw_record["recipe"] as Dictionary
	elif raw_record.has("public_state") and raw_record["public_state"] is Dictionary:
		var ps: Dictionary = raw_record["public_state"] as Dictionary
		if ps.has("appearanceRecipe") and ps["appearanceRecipe"] is Dictionary:
			raw_recipe = ps["appearanceRecipe"] as Dictionary

	if raw_recipe.is_empty():
		return {"ok": false, "code": "missing_appearance_recipe", "error": "Missing appearance_recipe for '%s'" % stable_id}

	var public_recipe: Dictionary = _sanitize_public_recipe(raw_recipe, stable_id)
	var app_rev: int = int(
		raw_record.get("appearance_revision", raw_record.get("appearanceRevision", public_recipe.get("revision", 1)))
	)
	public_recipe["revision"] = app_rev

	var loadout_rev: int = int(raw_record.get("loadout_revision", raw_record.get("loadoutRevision", -1)))
	if loadout_rev < 0:
		if raw_record.has("loadout") and raw_record["loadout"] is Dictionary:
			loadout_rev = int((raw_record["loadout"] as Dictionary).get("revision", 0))
		elif raw_record.has("loadoutState") and raw_record["loadoutState"] is Dictionary:
			var lobj: Variant = (raw_record["loadoutState"] as Dictionary).get("loadout", null)
			if lobj is Dictionary:
				loadout_rev = int((lobj as Dictionary).get("revision", 0))
		else:
			loadout_rev = 0

	var vis_info: Dictionary = _extract_public_visible_slots_and_dyes(raw_record)
	var is_player: bool = bool(raw_record.get("is_player", raw_record.get("isPlayer", stable_id.begins_with("player_"))))
	var is_npc: bool = bool(raw_record.get("is_npc", not is_player))

	var public_state: Dictionary = {
		"stable_id": stable_id,
		"actor_public_id": stable_id,
		"is_player": is_player,
		"is_npc": is_npc,
		"appearance_recipe": public_recipe,
		"visible_slots": vis_info["visible_slots"],
		"dye_parameters": vis_info["dye_parameters"],
		"hair_render_variant": str(vis_info["hair_render_variant"]),
		"appearance_revision": app_rev,
		"loadout_revision": loadout_rev,
		"protocol_version": PROTOCOL_VERSION,
		"rig_version": CANONICAL_RIG_VERSION_V2,
		"catalog_version": _catalog_version,
	}

	var leak_check: Dictionary = audit_packet_for_private_leaks(public_state)
	if not bool(leak_check["ok"]):
		_private_inventory_leak_count += int(leak_check["leak_count"])
		return {
			"ok": false,
			"code": "private_data_leak_violation",
			"error": "Blocked outbound public state with private keys: %s" % str(leak_check["leaks"]),
			"leaks": leak_check["leaks"],
		}

	return {
		"ok": true,
		"public_state": CharacterSaveAdapter.canonicalize_json(public_state),
	}


# =============================================================================
# Host Authoritative State Registration & Sync
# =============================================================================

func register_authoritative_actor(raw_record: Dictionary, owner_peer_id: int = 1) -> Dictionary:
	if not _is_authority:
		return _reject("unauthorized_character_mutation", "Non-authority peer cannot register authoritative actors")
	var built: Dictionary = build_public_appearance_state(raw_record)
	if not bool(built.get("ok", false)):
		return built
	var pub: Dictionary = built["public_state"] as Dictionary
	var sid: String = str(pub["stable_id"])

	# Deduplicate strictly by stable_id (zero duplicate NPCs)
	var already_existed: bool = _authoritative_states.has(sid)
	_authoritative_states[sid] = pub
	_actor_owners[sid] = 1 if bool(pub["is_npc"]) else maxi(1, owner_peer_id)
	_removed_actor_ids.erase(sid)
	_seq += 1

	return {
		"ok": true,
		"stable_id": sid,
		"updated_existing": already_existed,
		"owner_peer_id": int(_actor_owners[sid]),
		"seq": _seq,
		"public_state": pub.duplicate(true),
	}


func bind_peer_actor(peer_id: int, stable_id: String) -> Dictionary:
	if not _is_authority:
		return _reject("unauthorized_character_mutation", "Only authority can bind peer ownership")
	if peer_id <= 0 or not _authoritative_states.has(stable_id):
		return _reject("unknown_actor", "Cannot bind peer %d to unknown actor '%s'" % [peer_id, stable_id])
	var pub: Dictionary = _authoritative_states[stable_id] as Dictionary
	if bool(pub.get("is_npc", false)) and peer_id != 1:
		return _reject("unauthorized_character_mutation", "NPC actor '%s' is strictly host-authoritative" % stable_id)
	_actor_owners[stable_id] = peer_id
	return {"ok": true, "peer_id": peer_id, "stable_id": stable_id}


func sync_from_adapter(adapter: CharacterSaveAdapter) -> Dictionary:
	if not _is_authority:
		return _reject("unauthorized_character_mutation", "Only authority can sync from CharacterSaveAdapter")
	if adapter == null:
		return _reject("invalid_adapter", "CharacterSaveAdapter is null")
	_catalog_version = adapter.get_catalog_version()
	var records: Dictionary = adapter.get_all_committed_records()
	var synced_ids: Array[String] = []
	var keys: Array = records.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for k_v: Variant in keys:
		var rec: Dictionary = records[k_v] as Dictionary
		var owner_id: int = int(_actor_owners.get(str(k_v), 1))
		var r: Dictionary = register_authoritative_actor(rec, owner_id)
		if not bool(r.get("ok", false)):
			return r
		synced_ids.append(str(k_v))
	return {
		"ok": true,
		"synced_count": synced_ids.size(),
		"actor_ids": synced_ids,
	}


func sync_from_hub(hub: Node, actor_ids: Array = []) -> Dictionary:
	if not _is_authority:
		return _reject("unauthorized_character_mutation", "Only authority can sync from SeedSubsystemHub")
	if hub == null or not is_instance_valid(hub):
		return _reject("invalid_hub", "SeedSubsystemHub is null or freed")

	var synced_ids: Array[String] = []
	if not actor_ids.is_empty() and hub.has_method("get_character_appearance"):
		for aid_v: Variant in actor_ids:
			var aid: String = str(aid_v)
			var view_v: Variant = hub.call("get_character_appearance", aid)
			if view_v is Dictionary and bool((view_v as Dictionary).get("ok", false)):
				var owner_id: int = int(_actor_owners.get(aid, 1))
				var r: Dictionary = register_authoritative_actor(view_v as Dictionary, owner_id)
				if not bool(r.get("ok", false)):
					return r
				synced_ids.append(aid)
		return {"ok": true, "synced_count": synced_ids.size(), "actor_ids": synced_ids}

	# Full hub extraction via save_full_hub_state / save_state (strictly filtered through public allowlist!)
	var hub_state: Dictionary = CharacterSaveAdapter._capture_hub_state_dict(hub)
	var extracted: Dictionary = CharacterSaveAdapter._extract_records_from_hub_state(hub_state)
	var records: Dictionary = extracted.get("records", {}) as Dictionary
	if not str(extracted.get("catalog_version", "")).is_empty():
		_catalog_version = str(extracted["catalog_version"])
	var keys: Array = records.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for k_v: Variant in keys:
		var aid: String = str(k_v)
		var owner_id: int = int(_actor_owners.get(aid, 1))
		var r: Dictionary = register_authoritative_actor(records[k_v] as Dictionary, owner_id)
		if not bool(r.get("ok", false)):
			return r
		synced_ids.append(aid)
	return {"ok": true, "synced_count": synced_ids.size(), "actor_ids": synced_ids}


# =============================================================================
# Host Packet Builders: Full Snapshot (Late-Join) & Incremental Delta (Reconnect)
# =============================================================================

func on_peer_connected(peer_id: int) -> Dictionary:
	if not _is_authority:
		return _reject("not_authority", "Only authority manages peer connections")
	_peer_connected[peer_id] = true
	return build_full_snapshot_packet(peer_id)


func on_peer_disconnected(peer_id: int) -> void:
	# Mark disconnected while preserving revision watermarks so reconnect can delta-catch-up
	# with ZERO duplicate NPC spawns!
	_peer_connected[peer_id] = false


func on_peer_reconnected(peer_id: int, client_known_revisions: Dictionary = {}) -> Dictionary:
	if not _is_authority:
		return _reject("not_authority", "Only authority handles peer reconnection")
	_peer_connected[peer_id] = true
	if client_known_revisions.is_empty() and not _peer_synced_revisions.has(peer_id):
		return build_full_snapshot_packet(peer_id)
	return build_delta_packet_for_peer(peer_id, client_known_revisions)


func build_full_snapshot_packet(target_peer_id: int = 0) -> Dictionary:
	if not _is_authority:
		return _reject("not_authority", "Non-authority cannot emit authoritative snapshots")
	_seq += 1
	var actors_out: Dictionary = {}
	var keys: Array = _authoritative_states.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	var watermark: Dictionary = {}
	for k_v: Variant in keys:
		var sid: String = str(k_v)
		var pub: Dictionary = (_authoritative_states[sid] as Dictionary).duplicate(true)
		actors_out[sid] = pub
		watermark[sid] = {
			"appearance_revision": int(pub["appearance_revision"]),
			"loadout_revision": int(pub["loadout_revision"]),
		}
	if target_peer_id > 0:
		_peer_synced_revisions[target_peer_id] = watermark

	var packet: Dictionary = {
		"packet_type": PACKET_FULL_SNAPSHOT,
		"protocol_version": PROTOCOL_VERSION,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"catalog_version": _catalog_version,
		"authority_peer_id": 1,
		"target_peer_id": target_peer_id,
		"resync_epoch": _resync_epoch,
		"seq": _seq,
		"is_full_snapshot": true,
		"actor_count": actors_out.size(),
		"actors": actors_out,
		"removed_actor_ids": [],
	}
	return _seal_and_audit_outbound_packet(packet)


func build_delta_packet_for_peer(peer_id: int, client_known_revisions: Dictionary = {}) -> Dictionary:
	if not _is_authority:
		return _reject("not_authority", "Non-authority cannot emit authoritative deltas")
	_seq += 1
	var baseline: Dictionary = client_known_revisions if not client_known_revisions.is_empty() else (_peer_synced_revisions.get(peer_id, {}) as Dictionary)
	var changed_actors: Dictionary = {}
	var next_watermark: Dictionary = baseline.duplicate(true)

	var keys: Array = _authoritative_states.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for k_v: Variant in keys:
		var sid: String = str(k_v)
		var pub: Dictionary = _authoritative_states[sid] as Dictionary
		var cur_app: int = int(pub["appearance_revision"])
		var cur_load: int = int(pub["loadout_revision"])
		var needs_sync: bool = true
		if baseline.has(sid) and baseline[sid] is Dictionary:
			var known: Dictionary = baseline[sid] as Dictionary
			if int(known.get("appearance_revision", -1)) == cur_app and int(known.get("loadout_revision", -1)) == cur_load:
				needs_sync = false
		if needs_sync:
			changed_actors[sid] = pub.duplicate(true)
			next_watermark[sid] = {
				"appearance_revision": cur_app,
				"loadout_revision": cur_load,
			}

	var removed_for_peer: Array[String] = []
	for rem_id: String in _removed_actor_ids:
		if baseline.has(rem_id):
			removed_for_peer.append(rem_id)
			next_watermark.erase(rem_id)

	if peer_id > 0:
		_peer_synced_revisions[peer_id] = next_watermark

	var packet: Dictionary = {
		"packet_type": PACKET_DELTA_SYNC,
		"protocol_version": PROTOCOL_VERSION,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"catalog_version": _catalog_version,
		"authority_peer_id": 1,
		"target_peer_id": peer_id,
		"resync_epoch": _resync_epoch,
		"seq": _seq,
		"is_full_snapshot": false,
		"actor_count": changed_actors.size(),
		"actors": changed_actors,
		"removed_actor_ids": removed_for_peer,
	}
	return _seal_and_audit_outbound_packet(packet)


func _seal_and_audit_outbound_packet(packet: Dictionary) -> Dictionary:
	var canon: Dictionary = CharacterSaveAdapter.canonicalize_json(packet) as Dictionary
	var leak_audit: Dictionary = audit_packet_for_private_leaks(canon)
	if not bool(leak_audit["ok"]):
		_private_inventory_leak_count += int(leak_audit["leak_count"])
		return _reject(
			"private_data_leak_violation",
			"Blocked outbound packet containing private fields: %s" % str(leak_audit["leaks"])
		)
	var digest: String = CharacterSaveAdapter.compute_canonical_digest(canon)
	canon["packet_digest_sha256"] = digest
	return {
		"ok": true,
		"private_inventory_leaks": 0,
		"packet": canon,
		"packet_json": JSON.stringify(canon),
	}


# =============================================================================
# Host Authoritative Mutation Validation (Anti-Tamper, Anti-Cross-Actor, Anti-Version-Mismatch)
# =============================================================================

func validate_and_apply_client_mutation(
	sender_peer_id: int,
	request: Dictionary,
	hub: Node = null
) -> Dictionary:
	if not _is_authority:
		return _reject("unauthorized_character_mutation", "Non-authority peer cannot commit character mutations")

	# 1. Strict protocol & schema version validation
	var req_proto: int = int(request.get("protocol_version", -1))
	var req_schema: int = int(request.get("character_schema_version", CHARACTER_SCHEMA_VERSION))
	if req_proto != PROTOCOL_VERSION or req_schema != CHARACTER_SCHEMA_VERSION:
		return _reject(
			"version_mismatch",
			"Protocol/schema version mismatch (got proto=%d schema=%d; expected proto=%d schema=%d)"
			% [req_proto, req_schema, PROTOCOL_VERSION, CHARACTER_SCHEMA_VERSION]
		)

	# 2. Validate target actor exists
	var actor_id: String = str(request.get("stable_id", request.get("actor_id", ""))).strip_edges()
	if not CharacterSaveAdapter.is_valid_slug(actor_id) or not _authoritative_states.has(actor_id):
		return _reject("unknown_actor", "Unknown authoritative actor '%s'" % actor_id)

	var current_pub: Dictionary = _authoritative_states[actor_id] as Dictionary
	var owner_peer_id: int = int(_actor_owners.get(actor_id, 1))

	# 3. Strict authority & cross-actor ownership check
	if sender_peer_id != 1:
		if bool(current_pub.get("is_npc", false)):
			return _reject(
				"unauthorized_character_mutation",
				"Peer %d is forbidden from mutating host-authoritative NPC '%s'" % [sender_peer_id, actor_id]
			)
		if owner_peer_id != sender_peer_id:
			return _reject(
				"unauthorized_character_mutation",
				"Peer %d does not own actor '%s' (owner=%d)" % [sender_peer_id, actor_id, owner_peer_id]
			)

	# Also block explicit cross-actor payload smuggling
	var claimed_owner_actor: String = str(request.get("owner_actor_id", request.get("source_actor_id", ""))).strip_edges()
	if not claimed_owner_actor.is_empty() and claimed_owner_actor != actor_id:
		return _reject(
			"unauthorized_character_mutation",
			"Cross-actor payload smuggling detected ('%s' != '%s')" % [claimed_owner_actor, actor_id]
		)

	var kind: String = str(request.get("kind", request.get("packet_type", "appearance_patch"))).strip_edges().to_lower()
	var cur_app_rev: int = int(current_pub["appearance_revision"])
	var cur_load_rev: int = int(current_pub["loadout_revision"])

	if kind == "appearance_patch" or kind == PACKET_APPEARANCE_MUTATION:
		if request.has("expected_appearance_revision"):
			var exp_rev: int = int(request["expected_appearance_revision"])
			if exp_rev < cur_app_rev:
				return _reject("stale_revision_rollback", "Stale appearance revision %d < %d" % [exp_rev, cur_app_rev])
			if exp_rev != cur_app_rev:
				return _reject("revision_mismatch", "Expected appearance revision %d != current %d" % [exp_rev, cur_app_rev])

		var patch_v: Variant = request.get("patch", null)
		if not (patch_v is Dictionary) or (patch_v as Dictionary).is_empty():
			return _reject("invalid_mutation_payload", "Appearance mutation requires non-empty patch Dictionary")
		var patch: Dictionary = patch_v as Dictionary

		# Pre-validate patch fields before mutating anything
		var validated_patch: Dictionary = {}
		for pk_v: Variant in patch.keys():
			var pk: String = str(pk_v)
			if not ALLOWED_PATCH_FIELDS.has(pk):
				return _reject("unauthorized_character_mutation", "Disallowed appearance patch field '%s'" % pk)
			var pv: Variant = patch[pk_v]
			if pk.ends_with("Hex"):
				if not (pv is String) or not CharacterSaveAdapter.is_valid_hex_color(pv as String):
					return _reject("invalid_hex_color", "Invalid hex color for %s: '%s'" % [pk, str(pv)])
			elif pk.ends_with("Id") and pv != null:
				if not (pv is String) or not CharacterSaveAdapter.is_valid_slug(pv as String):
					return _reject("invalid_slug", "Invalid slug for %s: '%s'" % [pk, str(pv)])
			validated_patch[pk] = CharacterSaveAdapter.canonicalize_json(pv)

		# Route through Rust hub if available for single-authoritative parity
		if hub != null and is_instance_valid(hub) and hub.has_method("update_character_appearance"):
			var cmd_id: String = str(request.get("cmd_id", "net_app_%s_%d" % [actor_id, _seq + 1]))
			var hub_edit: Dictionary = validated_patch.duplicate(true)
			if hub_edit.has("faceStyle"):
				hub_edit["faceStyle"] = "sculpted_c3"
			hub_edit["expected_revision"] = cur_app_rev
			var hub_res_v: Variant = hub.call("update_character_appearance", cmd_id, actor_id, hub_edit)
			if hub_res_v is Dictionary:
				var hub_res: Dictionary = hub_res_v as Dictionary
				var hub_code: String = str(hub_res.get("code", ""))
				if bool(hub_res.get("ok", false)):
					var refreshed: Dictionary = sync_from_hub(hub, [actor_id])
					if not bool(refreshed.get("ok", false)):
						return refreshed
					return _emit_single_actor_delta_response(actor_id)
				if hub_code != "bridge_unavailable" and hub_code != "unknown_actor":
					return _reject(hub_code if not hub_code.is_empty() else "hub_mutation_rejected", str(hub_res.get("error", "Hub rejected edit")))

		# Pure GDScript authoritative commit
		var next_pub: Dictionary = current_pub.duplicate(true)
		var next_recipe: Dictionary = (next_pub["appearance_recipe"] as Dictionary).duplicate(true)
		for k_s: String in validated_patch.keys():
			next_recipe[k_s] = validated_patch[k_s]
		next_recipe["styleId"] = CANONICAL_STYLE_ID
		next_recipe["v7StyleVersion"] = V7_STYLE_VERSION
		next_recipe["faceStyle"] = CANONICAL_FACE_STYLE
		var next_rev: int = cur_app_rev + 1
		next_recipe["revision"] = next_rev
		next_pub["appearance_recipe"] = next_recipe
		next_pub["appearance_revision"] = next_rev
		_authoritative_states[actor_id] = CharacterSaveAdapter.canonicalize_json(next_pub)
		return _emit_single_actor_delta_response(actor_id)

	if kind == "visible_equipment_update" or kind == PACKET_EQUIPMENT_MUTATION:
		if request.has("expected_loadout_revision"):
			var exp_lrev: int = int(request["expected_loadout_revision"])
			if exp_lrev < cur_load_rev:
				return _reject("stale_revision_rollback", "Stale loadout revision %d < %d" % [exp_lrev, cur_load_rev])
			if exp_lrev != cur_load_rev:
				return _reject("revision_mismatch", "Expected loadout revision %d != current %d" % [exp_lrev, cur_load_rev])

		var slots_v: Variant = request.get("visible_slots", null)
		if not (slots_v is Dictionary):
			return _reject("invalid_mutation_payload", "Equipment update requires visible_slots Dictionary")
		var next_slots: Dictionary = {}
		for slot_k: Variant in (slots_v as Dictionary).keys():
			var sk: String = str(slot_k).strip_edges()
			var gid: String = str((slots_v as Dictionary)[slot_k]).strip_edges()
			if sk.is_empty():
				return _reject("invalid_slot", "Empty mount slot key")
			if not gid.is_empty() and not CharacterSaveAdapter.is_valid_slug(gid):
				return _reject("invalid_slug", "Invalid garment id '%s'" % gid)
			if not gid.is_empty():
				next_slots[sk] = gid

		var next_pub: Dictionary = current_pub.duplicate(true)
		next_pub["visible_slots"] = CharacterSaveAdapter.canonicalize_json(next_slots)
		if request.has("dye_parameters") and request["dye_parameters"] is Dictionary:
			var next_dyes: Dictionary = {}
			for dk: Variant in (request["dye_parameters"] as Dictionary).keys():
				var dv: String = str((request["dye_parameters"] as Dictionary)[dk])
				if not CharacterSaveAdapter.is_valid_hex_color(dv):
					return _reject("invalid_hex_color", "Invalid dye hex '%s'" % dv)
				next_dyes[str(dk)] = dv
			next_pub["dye_parameters"] = CharacterSaveAdapter.canonicalize_json(next_dyes)
		next_pub["loadout_revision"] = cur_load_rev + 1
		_authoritative_states[actor_id] = CharacterSaveAdapter.canonicalize_json(next_pub)
		return _emit_single_actor_delta_response(actor_id)

	return _reject("unsupported_mutation_kind", "Unsupported mutation kind '%s'" % kind)


func _emit_single_actor_delta_response(actor_id: String) -> Dictionary:
	_seq += 1
	var pub: Dictionary = (_authoritative_states[actor_id] as Dictionary).duplicate(true)
	var packet: Dictionary = {
		"packet_type": PACKET_DELTA_SYNC,
		"protocol_version": PROTOCOL_VERSION,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"catalog_version": _catalog_version,
		"authority_peer_id": 1,
		"target_peer_id": 0,
		"resync_epoch": _resync_epoch,
		"seq": _seq,
		"is_full_snapshot": false,
		"actor_count": 1,
		"actors": {actor_id: pub},
		"removed_actor_ids": [],
	}
	var sealed: Dictionary = _seal_and_audit_outbound_packet(packet)
	if not bool(sealed.get("ok", false)):
		return sealed
	sealed["actor_id"] = actor_id
	sealed["appearance_revision"] = int(pub["appearance_revision"])
	sealed["loadout_revision"] = int(pub["loadout_revision"])
	return sealed


# =============================================================================
# Client-Side Packet Ingestion, Fail-Closed Guards & Zero-Duplicate NPC Binding
# =============================================================================

func get_client_known_revisions() -> Dictionary:
	var out: Dictionary = {}
	for sid_v: Variant in _client_states.keys():
		var sid: String = str(sid_v)
		var st: Dictionary = _client_states[sid] as Dictionary
		out[sid] = {
			"appearance_revision": int(st.get("appearance_revision", 0)),
			"loadout_revision": int(st.get("loadout_revision", 0)),
		}
	return out


func get_client_replicated_state(stable_id: String) -> Dictionary:
	if not _client_states.has(stable_id):
		return {}
	return (_client_states[stable_id] as Dictionary).duplicate(true)


func get_all_client_replicated_states() -> Dictionary:
	return _client_states.duplicate(true)


func get_client_bound_entity(stable_id: String) -> Dictionary:
	if not _client_bound_entities.has(stable_id):
		return {}
	return (_client_bound_entities[stable_id] as Dictionary).duplicate(true)


func get_authoritative_state(stable_id: String) -> Dictionary:
	if not _authoritative_states.has(stable_id):
		return {}
	return (_authoritative_states[stable_id] as Dictionary).duplicate(true)


func apply_replication_packet(raw_packet: Variant, sender_peer_id: int = 1) -> Dictionary:
	var packet: Dictionary = {}
	if raw_packet is String:
		var parsed: Variant = JSON.parse_string(raw_packet as String)
		if not (parsed is Dictionary):
			return _reject("corrupt_packet_json", "Replication packet string is not a JSON object")
		packet = parsed as Dictionary
	elif raw_packet is Dictionary:
		packet = (raw_packet as Dictionary).duplicate(true)
	else:
		return _reject("malformed_packet", "Replication packet must be a Dictionary or JSON String")

	# 1. Fail-closed authority sender validation
	if sender_peer_id != 1 or int(packet.get("authority_peer_id", -1)) != 1:
		return _reject(
			"unauthorized_character_mutation",
			"Rejected replication packet from non-authority peer %d" % sender_peer_id
		)

	# 2. Fail-closed protocol & schema version check
	var pkt_proto: int = int(packet.get("protocol_version", -1))
	var pkt_schema: int = int(packet.get("character_schema_version", -1))
	if pkt_proto != PROTOCOL_VERSION or pkt_schema != CHARACTER_SCHEMA_VERSION:
		return _reject(
			"version_mismatch",
			"Replication packet version mismatch (got proto=%d schema=%d; expected proto=%d schema=%d)"
			% [pkt_proto, pkt_schema, PROTOCOL_VERSION, CHARACTER_SCHEMA_VERSION]
		)

	# 3. Fail-closed privacy audit (never accept tainted packets)
	var leak_check: Dictionary = audit_packet_for_private_leaks(packet)
	if not bool(leak_check["ok"]):
		_private_inventory_leak_count += int(leak_check["leak_count"])
		return _reject(
			"private_data_leak_violation",
			"Rejected replication packet containing forbidden private keys: %s" % str(leak_check["leaks"])
		)

	# 4. Fail-closed packet SHA-256 integrity seal verification
	var expected_digest: String = str(packet.get("packet_digest_sha256", "")).strip_edges()
	if expected_digest.is_empty():
		return _reject("missing_packet_digest", "Replication packet missing packet_digest_sha256")
	var body: Dictionary = packet.duplicate(true)
	body.erase("packet_digest_sha256")
	var actual_digest: String = CharacterSaveAdapter.compute_canonical_digest(body)
	if actual_digest != expected_digest:
		return _reject(
			"packet_digest_mismatch",
			"Replication packet digest mismatch (expected=%s actual=%s)" % [expected_digest, actual_digest]
		)

	var pkt_type: String = str(packet.get("packet_type", ""))
	if pkt_type != PACKET_FULL_SNAPSHOT and pkt_type != PACKET_DELTA_SYNC:
		return _reject("unknown_packet_type", "Unsupported replication packet_type '%s'" % pkt_type)

	var actors_v: Variant = packet.get("actors", null)
	if not (actors_v is Dictionary):
		return _reject("malformed_packet", "Replication packet missing actors dictionary")
	var actors: Dictionary = actors_v as Dictionary

	var pkt_epoch: int = int(packet.get("resync_epoch", 1))
	var pkt_seq: int = int(packet.get("seq", 0))
	if pkt_epoch < _client_resync_epoch:
		return _reject(
			"stale_revision_rollback",
			"Rejected stale resync_epoch %d < current %d" % [pkt_epoch, _client_resync_epoch]
		)

	var allow_epoch_reset: bool = (pkt_type == PACKET_FULL_SNAPSHOT and pkt_epoch > _client_resync_epoch)

	# 5. Atomic pre-validation of ALL actors in packet BEFORE mutating ANY client state!
	var validated_actors: Dictionary = {}
	for key_v: Variant in actors.keys():
		var sid: String = str(key_v)
		var entry_v: Variant = actors[key_v]
		if not (entry_v is Dictionary):
			return _reject("malformed_actor_state", "Actor entry '%s' is not a Dictionary" % sid)
		var st: Dictionary = entry_v as Dictionary
		var st_check: Dictionary = _validate_incoming_public_state(st, sid)
		if not bool(st_check.get("ok", false)):
			return st_check

		if not allow_epoch_reset and _client_states.has(sid):
			var cur: Dictionary = _client_states[sid] as Dictionary
			var cur_app: int = int(cur.get("appearance_revision", 0))
			var cur_load: int = int(cur.get("loadout_revision", 0))
			var inc_app: int = int(st.get("appearance_revision", 0))
			var inc_load: int = int(st.get("loadout_revision", 0))
			if inc_app < cur_app or inc_load < cur_load:
				return _reject(
					"stale_revision_rollback",
					"Rejected rollback for '%s' (incoming app=%d/load=%d < current app=%d/load=%d)"
					% [sid, inc_app, inc_load, cur_app, cur_load]
				)
		validated_actors[sid] = CharacterSaveAdapter.canonicalize_json(st)

	# 6. Atomic commit with strict 1:1 stable_id binding (ZERO duplicate NPC spawns!)
	if allow_epoch_reset:
		_client_resync_epoch = pkt_epoch
		# Remove actors no longer present in the new authoritative epoch snapshot
		var to_prune: Array[String] = []
		for existing_id_v: Variant in _client_states.keys():
			var existing_id: String = str(existing_id_v)
			if not validated_actors.has(existing_id):
				to_prune.append(existing_id)
		for pid: String in to_prune:
			_client_states.erase(pid)
			_client_bound_entities.erase(pid)
	elif _client_resync_epoch == 0:
		_client_resync_epoch = pkt_epoch

	var newly_bound: Array[String] = []
	var updated_existing: Array[String] = []

	var sorted_ids: Array = validated_actors.keys()
	sorted_ids.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for sid_v: Variant in sorted_ids:
		var sid: String = str(sid_v)
		var pub: Dictionary = validated_actors[sid] as Dictionary
		_client_states[sid] = pub
		if _client_bound_entities.has(sid):
			var binding: Dictionary = _client_bound_entities[sid] as Dictionary
			binding["last_updated_seq"] = pkt_seq
			binding["appearance_revision"] = int(pub["appearance_revision"])
			binding["loadout_revision"] = int(pub["loadout_revision"])
			_client_bound_entities[sid] = binding
			updated_existing.append(sid)
		else:
			_client_bound_entities[sid] = {
				"stable_id": sid,
				"instance_token": "bound:%s" % sid,
				"bind_count": 1,
				"is_npc": bool(pub.get("is_npc", false)),
				"first_seen_seq": pkt_seq,
				"last_updated_seq": pkt_seq,
				"appearance_revision": int(pub["appearance_revision"]),
				"loadout_revision": int(pub["loadout_revision"]),
			}
			newly_bound.append(sid)

	var removed_v: Variant = packet.get("removed_actor_ids", [])
	if removed_v is Array:
		for rem_v: Variant in removed_v as Array:
			var rem_id: String = str(rem_v)
			_client_states.erase(rem_id)
			_client_bound_entities.erase(rem_id)

	_client_last_seq = maxi(_client_last_seq, pkt_seq)

	return {
		"ok": true,
		"packet_type": pkt_type,
		"seq": pkt_seq,
		"resync_epoch": _client_resync_epoch,
		"applied_count": sorted_ids.size(),
		"newly_bound_count": newly_bound.size(),
		"updated_existing_count": updated_existing.size(),
		"newly_bound_ids": newly_bound,
		"updated_existing_ids": updated_existing,
		"total_tracked_actors": _client_states.size(),
		"duplicate_npc_spawns": _duplicate_npc_spawn_count,
		"private_inventory_leaks": 0,
	}


func _validate_incoming_public_state(st: Dictionary, expected_id: String) -> Dictionary:
	var sid: String = str(st.get("stable_id", ""))
	if sid != expected_id or not CharacterSaveAdapter.is_valid_slug(sid):
		return _reject("invalid_stable_id", "Public state stable_id '%s' != '%s'" % [sid, expected_id])
	if int(st.get("protocol_version", -1)) != PROTOCOL_VERSION:
		return _reject("version_mismatch", "Actor '%s' protocol_version != %d" % [sid, PROTOCOL_VERSION])
	if str(st.get("rig_version", "")) != CANONICAL_RIG_VERSION_V2:
		return _reject("unsupported_rig_version", "Actor '%s' rig_version mismatch" % sid)
	var recipe_v: Variant = st.get("appearance_recipe", null)
	if not (recipe_v is Dictionary):
		return _reject("malformed_actor_state", "Actor '%s' missing appearance_recipe" % sid)
	var recipe: Dictionary = recipe_v as Dictionary
	if int(recipe.get("schemaVersion", -1)) != CHARACTER_SCHEMA_VERSION:
		return _reject("version_mismatch", "Actor '%s' recipe schemaVersion != %d" % [sid, CHARACTER_SCHEMA_VERSION])
	if str(recipe.get("actorId", "")) != sid:
		return _reject("stable_id_mismatch", "Actor '%s' recipe.actorId mismatch" % sid)
	if recipe.has("voiceId") and not AppearanceDraftController.VOICES.has(recipe["voiceId"]):
		return _reject("invalid_voice_id", "Actor '%s' voiceId is unknown" % sid)
	for hex_k: String in ["skinToneHex", "hairColorHex", "eyeIrisHex", "eyebrowColorHex"]:
		if not CharacterSaveAdapter.is_valid_hex_color(str(recipe.get(hex_k, ""))):
			return _reject("invalid_hex_color", "Actor '%s' invalid %s" % [sid, hex_k])
	if not (st.get("visible_slots", null) is Dictionary):
		return _reject("malformed_actor_state", "Actor '%s' missing visible_slots" % sid)
	if int(st.get("appearance_revision", -1)) < 0 or int(st.get("loadout_revision", -1)) < 0:
		return _reject("invalid_revision", "Actor '%s' has negative revision" % sid)
	return {"ok": true}


func _reject(code: String, message: String) -> Dictionary:
	_rejected_request_count += 1
	_last_error = {
		"ok": false,
		"code": code,
		"error": message,
		"state_mutated": false,
	}
	return _last_error.duplicate(true)
