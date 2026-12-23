extends SceneTree

## Run with godot --headless --path godot --script res://tests/headless_asset_dropin.gd
## -- --manifest /absolute/asset-dropin.json --out /absolute/asset-dropin-godot.json

const REGISTRY_PATH: String = "res://data/full_catalog_registry.json"
const Wardrobe := preload("res://scripts/hero_wardrobe.gd")
const CATALOG_PATH: String = "res://assets/catalog/catalog_manifest.json"
const RULES_PATH: String = "res://data/full_catalog_biome_rules.json"
const M1_MANIFEST_PATH: String = "res://assets/m1_samples/manifest.json"
const SEED_ATTEMPTS: int = 32
const CHARACTER_DATA := ["body_profiles", "cultural_wardrobes", "palette_sets", "rig_profiles", "steppe_outfits"]
const CONSUMER_SCRIPTS: Array[String] = [
	"tests/headless_asset_dropin.gd",
	"scripts/seed_catalog_spawner_registry.gd",
	"scripts/seed_asset_hydrator.gd",
	"scripts/content_resolver.gd",
	"scripts/hero_wardrobe.gd",
	"scripts/wearable_fitter.gd",
	"scripts/npc_appearance_presenter.gd",
	"scripts/seed_prop_dresser.gd",
	"data/prop_surface_index.json",
	"data/prop_placement_rules.json",
]


func _initialize() -> void:
	call_deferred("_run")


func _fail(message: String) -> void:
	push_error("Asset drop-in: " + message)
	quit(1)


func _mesh_surfaces(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D:
		var instance: MeshInstance3D = node as MeshInstance3D
		if instance.mesh != null:
			count = instance.mesh.get_surface_count()
	elif node is MultiMeshInstance3D:
		var instance: MultiMeshInstance3D = node as MultiMeshInstance3D
		if instance.multimesh != null and instance.multimesh.mesh != null and instance.multimesh.instance_count > 0:
			count = instance.multimesh.mesh.get_surface_count()
	for child: Node in node.get_children():
		count += _mesh_surfaces(child)
	return count


func _file_hash(file_path: String) -> String:
	return FileAccess.get_sha256(file_path) if FileAccess.file_exists(file_path) else ""


func _observe_mesh(reg: Dictionary, hydrator: SeedAssetHydrator, destination: Node3D) -> Dictionary:
	var id: String = str(reg["id"])
	var result: Dictionary = hydrator.hydrate_asset(id, destination, Transform3D.IDENTITY, {
		"as_creature": str(reg["category"]) in ["creature", "fauna", "pet"],
		"collision": false,
		"forbid_temp_fallback": true,
		"allow_registry_fallback": false,
	})
	var node: Node3D = result.get("node") as Node3D
	var spawned: bool = node != null and node.get_parent() == destination and str(node.get_meta("entry_id", "")) == id
	var surfaces: int = _mesh_surfaces(node) if spawned else 0
	var glb_path: String = str(result.get("glb_path", ""))
	var meta_path: String = str(result.get("meta_path", ""))
	var cvox_path: String = glb_path.get_basename() + ".cvox"
	if not FileAccess.file_exists(cvox_path):
		cvox_path = "res://assets/catalog/cvox/%s.cvox" % id
	var fallback: bool = bool(result.get("used_temp_fallback", false)) or bool(result.get("fallback_resolved", false))
	var resolved_id: String = str(result.get("resolved_entry_id", ""))
	var source: String = str(result.get("hydrated_from", ""))
	var glb_hash: String = _file_hash(glb_path)
	var meta_hash: String = _file_hash(meta_path)
	var cvox_hash: String = _file_hash(cvox_path)
	if node != null:
		node.free()
	return {
		"ok": bool(result.get("ok", false)) and spawned and surfaces > 0 and not fallback and resolved_id == id and source == "catalog" and not glb_hash.is_empty() and not meta_hash.is_empty() and not cvox_hash.is_empty(),
		"mode": "mesh", "resolvedId": resolved_id, "hydratedFrom": source, "fallback": fallback,
		"meshSurfaceCount": surfaces, "glbPath": glb_path, "metaPath": meta_path, "cvoxPath": cvox_path,
		"glbSha256": glb_hash, "metaSha256": meta_hash, "cvoxSha256": cvox_hash,
	}


func _placement_query(reg: Dictionary, category: String, rules: Dictionary) -> Dictionary:
	var culture: String = str(reg.get("culture", ""))
	var biome: String = str(reg.get("biome", ""))
	if culture.is_empty():
		culture = "universal"
	if biome.is_empty():
		biome = "urban_capital"
	if category in ["humanoid_head", "humanoid_npc"]:
		return {"error": "No independent catalog picker for this NPC component"}
	match str(reg["category"]):
		"building", "complex":
			var bounds: Array = reg["boundsM"]
			return {"picker": "pick_building_for_lot", "district": "inner_city", "culture": culture,
				"footprintXZ": [maxf(1.0, float(bounds[0]) + 0.5), maxf(1.0, float(bounds[2]) + 0.5)]}
		"furnishing", "prop", "dish_tableware", "relic":
			var room: String = str(reg.get("roomKit", ""))
			return {"picker": "pick_interior_dressing", "roomKit": room if not room.is_empty() else "residence",
				"culture": culture, "count": 4}
		"flora", "biome_wonder", "weather_curtain":
			return {"picker": "pick_biome_nature", "biome": biome, "elevationM": 24.0,
				"slopeDeg": 8.0, "nearWater": biome == "coastal_harbor", "count": 3}
		"creature", "fauna", "pet":
			return {"picker": "pick_wildlife_and_monsters", "biome": biome, "timeOfDay": "day",
				"dangerTier": 3 if reg["category"] == "creature" else 1, "count": 2}
		"garment", "weapon_tool":
			var all_npc_rules: Dictionary = rules.get("npc_loadout_rules", {})
			var role: String = "citizen"
			var slot: String = str(reg.get("slot", ""))
			var roles: Dictionary = all_npc_rules.get("roles", {})
			if reg["category"] == "garment" and not slot in SeedCatalogSpawnerRegistry.GARMENT_CORE_SLOTS:
				for role_key: String in roles:
					if slot in roles[role_key].get("required_optional_slots", []):
						role = role_key
						break
				if role == "citizen" and not slot in SeedCatalogSpawnerRegistry.GARMENT_OPTIONAL_SLOTS:
					return {"error": "NPC loadouts have no consumer for garment slot " + slot}
			if reg["id"] in all_npc_rules.get("chancellor_restricted_ids", []):
				var allowed_roles: Array = all_npc_rules.get("chancellor_allowed_roles", ["chancellor"])
				if not allowed_roles.is_empty():
					role = str(allowed_roles[0])
			var culture_rule: Dictionary = rules.get("cultures", {}).get(culture, {})
			return {"picker": "pick_npc_loadout", "raceId": culture_rule.get("default_race_id", "c2_rc_race_morningstar_human"),
				"culture": culture, "role": role}
		"vessel":
			var tags: Array = reg.get("tags", [])
			var dock: String = "medium"
			if reg.get("slot", "") == "cargo_wagon" or tags.any(func(tag: Variant) -> bool: return tag in ["cart", "land_carriage", "caravan", "wagon", "sled", "gig"]):
				dock = "inland"
			elif tags.has("airship") or tags.has("skyship"):
				dock = "airship"
			else:
				var bounds: Array = reg["boundsM"]
				var length_m: float = maxf(float(bounds[0]), float(bounds[2]))
				dock = "small" if length_m < 10.0 else ("large" if length_m > 26.0 else "medium")
			return {"picker": "pick_harbor_vessels", "dockSize": dock, "culture": culture, "count": 2}
	return {"error": "No catalog world picker for " + category}


func _pick_placement(registry: SeedCatalogSpawnerRegistry, picker: String, context: Dictionary, seed_value: int) -> Array:
	match picker:
		"pick_building_for_lot":
			var footprint: Array = context["footprintXZ"]
			var picked: Dictionary = registry.pick_building_for_lot(context["district"], context["culture"],
				Vector2(float(footprint[0]), float(footprint[1])), seed_value, true)
			return [picked] if picked.get("footprint_fit", false) else []
		"pick_interior_dressing":
			return registry.pick_interior_dressing(context["roomKit"], context["culture"], int(context["count"]), seed_value, true)
		"pick_biome_nature":
			return registry.pick_biome_nature(context["biome"], float(context["elevationM"]), float(context["slopeDeg"]),
				context["nearWater"], int(context["count"]), seed_value, true)
		"pick_wildlife_and_monsters":
			return registry.pick_wildlife_and_monsters(context["biome"], context["timeOfDay"], int(context["dangerTier"]),
				int(context["count"]), seed_value, true)
		"pick_npc_loadout":
			var loadout: Dictionary = registry.pick_npc_loadout(context["raceId"], context["culture"], context["role"], seed_value, true)
			if not loadout.get("ok", false):
				return []
			var equipment: Array = loadout["garment_list"].duplicate()
			equipment.append(loadout["weapon_tool"])
			equipment.append(loadout["offhand_tool"])
			return equipment
		"pick_harbor_vessels":
			return registry.pick_harbor_vessels(context["dockSize"], context["culture"], int(context["count"]), seed_value, true)
	return []


# Read the same identity and recipe used by NPC creation. Never request a
# hairstyle by name. A story race pin still has to resolve via the race table.
func _identity_probe(id: String, is_hair: bool, options: Dictionary) -> Dictionary:
	var presenter := NpcAppearancePresenter.new()
	var npc_id := "dropin_" + id
	var spec := {"stable_npc_id": npc_id}
	if not is_hair:
		spec.merge({"race_id": id, "pin_race": true})
	var first := int(options.get("seed", 1))
	if first <= 0 or options.size() > (1 if options.has("seed") else 0):
		return {"ok": false, "error": "NPC selection accepts only a positive seed"}
	var field := "hairstyleId" if is_hair else "raceId"
	var attempts := 1 if options.has("seed") else (256 if is_hair else 1)
	for seed_value: int in range(first, first + attempts):
		var identity := presenter.resolve_npc_identity(spec, seed_value)
		var recipe: Dictionary = identity.get("appearance_recipe", {})
		var selected: String = str(identity.get("hairstyle_id" if is_hair else "race_id", ""))
		if selected != id or recipe.get(field) != selected or identity.get("world_seed") != seed_value:
			continue
		return {"ok": true, "picker": "resolve_npc_identity", "selectedId": selected,
			"context": {"seed": seed_value, "preferBaked": true},
			"identity": {"npcId": identity.stable_npc_id, "worldSeed": identity.world_seed,
				"field": field, "recipeId": recipe[field], "raceId": identity.race_id,
				"hairstyleId": identity.hairstyle_id}}
	return {"ok": false, "error": "No matching NPC recipe for " + id}


func _observe_dressing(id: String, request: Dictionary, hydrator: SeedAssetHydrator) -> Dictionary:
	var dresser := SeedPropDresser.new()
	root.add_child(dresser)
	var result := dresser.configure(hydrator)
	if result.get("ok", false):
		result = dresser.hydrate_standalone_room(request, true)
	var evidence := {"ok": false, "error": str(result.get("error", "Exact room placement missing for " + id))}
	if result.get("ok", false) and request.get("prefer_baked") == true:
		var invariants := dresser.verify_layout_invariants(result.result_json, JSON.stringify(request))
		if not invariants.get("passed", false) or not invariants.get("nav_reachable", false):
			dresser.free()
			return {"ok": false, "error": "Invalid or inaccessible room layout"}
		var matching := {}
		for item: Dictionary in result.get("placements", []):
			if item.get("entry_id") == id:
				matching[item.placement_id] = true
		for node: Node in dresser.find_children("*", "Node3D", true, false):
			var pid: String = str(node.get_meta("placement_id", ""))
			if not matching.has(pid) or node.get_meta("entry_id", "") != id:
				continue
			var surfaces := _mesh_surfaces(node)
			var digest: String = result.get("layout_digest_sha256", "")
			if surfaces > 0 and digest.length() == 64 and node.get_meta("room_id", "") == request.room.room_id and node.get_meta("building_id", "") == request.building_id:
				evidence = {"ok": true, "consumer": "hydrate_standalone_room", "id": id,
					"buildingId": result.building_id, "roomId": result.room_id,
					"placementId": pid, "layoutDigest": digest, "surfaces": surfaces, "invariantsPassed": true}
				break
	dresser.free()
	return evidence


func _observe_placement(reg: Dictionary, row: Dictionary, registry: SeedCatalogSpawnerRegistry, rules: Dictionary) -> Dictionary:
	if not reg.get("baked", false):
		return {"ok": false, "error": "Missing registered GLB/meta for " + str(reg["id"])}
	var category := str(row.get("category", ""))
	if category in ["humanoid_body", "appearance_component"]:
		var pick := _identity_probe(reg.id, category == "appearance_component", row.get("worldPlacement", {}))
		if pick.ok:
			pick.merge({"selectedPackId": reg.packId, "selectedBaked": reg.baked,
				"glbPath": reg.glb_res_path, "metaPath": reg.meta_res_path})
		return pick
	var query: Dictionary = _placement_query(reg, str(row.get("category", "")), rules)
	if query.has("error"):
		return {"ok": false, "error": query["error"]}
	var picker: String = str(query["picker"])
	query.erase("picker")
	var overrides: Dictionary = row.get("worldPlacement", {})
	for key: String in overrides:
		if key != "seed" and not query.has(key):
			return {"ok": false, "error": "Unsupported worldPlacement input for %s: %s" % [picker, key]}
		query[key] = overrides[key]
	var start_seed: int = int(query.get("seed", 0))
	var attempts: int = 1 if query.has("seed") else SEED_ATTEMPTS
	for seed_value: int in range(start_seed, start_seed + attempts):
		for picked: Dictionary in _pick_placement(registry, picker, query, seed_value):
			if picked.get("id", "") != reg["id"] or picked.get("packId", "") != reg["packId"] or not picked.get("baked", false):
				continue
			query["seed"] = seed_value
			query["preferBaked"] = true
			return {"ok": true, "picker": picker, "context": query, "selectedId": picked["id"],
				"selectedPackId": picked["packId"], "selectedBaked": picked["baked"],
				"glbPath": picked["glb_res_path"], "metaPath": picked["meta_res_path"],
				"assignedSlot": picked.get("assigned_slot", null)}
	return {"ok": false, "picker": picker, "context": query,
		"error": "%s did not select this exact baked ID (tried %d seed(s))" % [picker, attempts]}


func _observe_nonphysical(reg: Dictionary, resolver: ContentResolver, system: String) -> Dictionary:
	var route: Dictionary = resolver.resolve_use(reg)
	var kind: String = str(route.get("use_kind", ""))
	return {
		"ok": str(route.get("system", "")) == system and kind in ["Effect", "UI", "Data"] and route.get("visible_default", false),
		"mode": "nonphysical", "route": str(route.get("route", "")), "system": str(route.get("system", "")),
		"useKind": kind, "resolvedId": str(route.get("asset_id", "")), "resolvedPackId": str(route.get("pack_id", "")),
		"routeTarget": str(route.get("target", "")), "requiredCapability": str(route.get("required_capability", "")),
		"reason": str(route.get("reason", "")),
	}


## Validate the actual skeleton, all pose buffers and the selected garment.
## Node additionally compares the bundle bytes to the exact author descriptor
## and recomputes the host shape from the requested ear variant.
func _observe_hero(path: String, id: String, ears: String) -> Dictionary:
	var hero := Wardrobe.new()
	root.add_child(hero)
	var fit := hero.mount_bundle(path)
	if not fit.ok:
		hero.free()
		return {"ok": false, "error": fit.get("error", "hero_mount_failed")}
	var ok: bool = fit.id == id and fit.fit_matches_reference and fit.pose_matches_reference
	var host_ears := "feline" if "feline_ears" in fit.race_traits else "human"
	ok = ok and fit.garments.size() == 1 and fit.garments[0].id == id
	var meshes := 0
	for mesh: MeshInstance3D in hero.find_children("*", "MeshInstance3D", true, false):
		if mesh.get_meta("garment_id", "") == id and mesh.mesh != null and mesh.mesh.get_surface_count() > 0:
			meshes += 1
	for pose: String in Wardrobe.POSES:
		var audit: Dictionary = fit.pose_audits.get(pose, {})
		ok = ok and hero.set_pose(pose) and audit.get("passed", false) and float(audit.get("maxPenetrationM", INF)) <= 1e-9
	hero.free()
	return {"ok": ok and meshes > 0 and ears == host_ears, "id": id,
		"bundleSha256": _file_hash(path), "occupancyHash": fit.occupancy_hash,
		"cellCount": fit.cell_count, "poseCount": fit.pose_audits.size(), "hostEars": host_ears}


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		_fail("The automated receipt requires a headless run")
		return
	var args: PackedStringArray = OS.get_cmdline_user_args()
	# Standalone rig check before a piece has its own catalog ID. This mode
	# cannot issue the manifest receipt needed for full admission.
	if args.size() == 3 and args[0] == "--hero":
		var probe := _observe_hero(args[1], args[1].get_file().get_basename(), args[2])
		print("Hero probe ", JSON.stringify(probe))
		quit(0 if probe.ok else 1)
		return
	if args.size() != 4 or args[0] != "--manifest" or args[2] != "--out":
		_fail("Expected --manifest <file> --out <file>")
		return
	if not FileAccess.file_exists(args[1]):
		_fail("Manifest is missing: " + args[1])
		return
	var manifest: Variant = JSON.parse_string(FileAccess.get_file_as_string(args[1]))
	if not (manifest is Dictionary) or int(manifest.get("version", 0)) != 1 or not (manifest.get("entries") is Array) or manifest["entries"].is_empty():
		_fail("Invalid or empty drop-in manifest")
		return
	var registry: SeedCatalogSpawnerRegistry = SeedCatalogSpawnerRegistry.new()
	var rule_status: Dictionary = registry.load_rules(RULES_PATH)
	if not rule_status.get("ok", false):
		_fail("Full catalog placement rules are missing")
		return
	var rules: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(RULES_PATH))
	var summary: Dictionary = registry.load_registry()
	if str(summary.get("source_mode", "")) != "full_registry":
		_fail("Full catalog registry is missing")
		return
	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var resolver: ContentResolver = ContentResolver.new()
	var destination: Node3D = Node3D.new()
	root.add_child(destination)
	var rows: Array[Dictionary] = []
	var ok: bool = true
	for raw: Variant in manifest["entries"]:
		if not (raw is Dictionary):
			ok = false
			continue
		var id: String = str(raw.get("id", ""))
		var pack_id: String = str(raw.get("packId", ""))
		var reg: Dictionary = registry.get_entry(id)
		var observed: Dictionary = {"ok": false, "error": "Missing exact catalog registry entry"}
		if not reg.is_empty() and str(reg.get("packId", "")) == pack_id:
			var system: String = str(raw.get("nonphysicalSystem", ""))
			if system.is_empty() and resolver.replacement_system(pack_id, reg).is_empty():
				observed = _observe_mesh(reg, hydrator, destination)
				var placement: Dictionary = _observe_placement(reg, raw, registry, rules)
				observed["worldPlacement"] = placement
				observed["ok"] = observed["ok"] and placement["ok"]
				if raw.has("dressingRequest"):
					var dressing := _observe_dressing(id, raw.dressingRequest, hydrator)
					observed["dressing"] = dressing
					observed["ok"] = observed["ok"] and dressing.ok
				if raw.has("wearable"):
					var path := "res://assets/hero_wardrobe/%s.json" % id
					var hero_fit := _observe_hero(path, id, str(raw.get("ears", "human")))
					observed["heroFit"] = hero_fit
					observed["ok"] = observed["ok"] and hero_fit.ok
			elif not system.is_empty():
				observed = _observe_nonphysical(reg, resolver, system)
		observed["id"] = id
		observed["packId"] = pack_id
		ok = ok and bool(observed["ok"])
		rows.append(observed)
	resolver.free()
	destination.free()
	hydrator.clear_cache()
	var script_hashes: Dictionary = {}
	for name: String in CONSUMER_SCRIPTS:
		script_hashes[name] = _file_hash("res://" + name)
	var character_hashes := {}
	for key: String in CHARACTER_DATA:
		character_hashes[key] = _file_hash(ProjectSettings.globalize_path("res://../data/characters/" + key + ".json"))
	var receipt: Dictionary = {
		"version": 1, "headless": true, "sourceMode": "full_registry", "ok": ok,
		"manifestSha256": _file_hash(args[1]), "registrySha256": _file_hash(REGISTRY_PATH),
		"catalogManifestSha256": _file_hash(CATALOG_PATH), "scriptSha256": script_hashes, "entries": rows,
		"placementRulesSha256": _file_hash(RULES_PATH), "m1ManifestSha256": _file_hash(M1_MANIFEST_PATH),
		"characterSha256": character_hashes,
	}
	var out: FileAccess = FileAccess.open(args[3], FileAccess.WRITE)
	if out == null:
		_fail("Could not write receipt: " + args[3])
		return
	out.store_string(JSON.stringify(receipt) + "\n")
	out.close()
	quit(0 if ok else 1)
