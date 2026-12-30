class_name SeedStatusVfxPresenter
extends Node

## Single authoritative visual presenter for unified status effects, ambient-relative
## thermal ΔT vapor/frost plumes, chemistry bursts, and equipment durability wear.
##
## - Loads SSOT data from `res://data/effects/{status_effects,chemistry_reactions,state_vfx_rules}.v1.json`.
## - Evaluates context-aware `(StateTag x MatterClass x HostArchetype)` rules + `ΔT = entity_temp_c - ambient_temp_c`.
## - Emits micro-voxel particles strictly via `CombatVfxActors` MultiMesh pools (ZERO `ParticleProcessMaterial`).
## - Drives `voxel_atlas.gdshader` overlays (`frost_01`, `slime_01`, `durability_wear_01`,
##   `char_01`, `heat_glow_01`, `wetness_factor`, `actor_rim_strength`, `actor_rim_color`).

const STATUS_EFFECTS_PATH: String = "res://data/effects/status_effects.v1.json"
const CHEMISTRY_REACTIONS_PATH: String = "res://data/effects/chemistry_reactions.v1.json"
const STATE_VFX_RULES_PATH: String = "res://data/effects/state_vfx_rules.v1.json"
const PULSE_INTERVAL_S: float = 0.36
const SURFACE_PULSE_INTERVAL_S: float = 0.28
const MAX_SURFACE_VFX_CUES_PER_STEP: int = 24
const MAX_TRACKED_SURFACE_CELLS: int = 96

const STATUS_AILMENT_ALIASES: Dictionary = {
	"bleed": "bleeding",
	"bleeding": "bleeding",
	"shock": "shocked",
	"shocked": "shocked",
	"burn": "burning",
	"burning": "burning",
	"frost": "frozen",
	"frozen": "frozen",
	"chilled": "chilled",
	"frostbitten": "frostbitten",
	"poison": "poisoned",
	"poisoned": "poisoned",
	"envenomed": "envenomed",
	"stun": "stunned",
	"stunned": "stunned",
	"wet": "wet",
	"soaked": "soaked",
}

var _schemas_loaded: bool = false
var _status_schema: Dictionary = {}
var _reactions_schema: Dictionary = {}
var _vfx_rules_schema: Dictionary = {}
var _sorted_vfx_rules: Array[Dictionary] = []

var _pulse_accum_by_entity: Dictionary = {}
var _last_plan_by_entity: Dictionary = {}
var _emissions_by_cue: Dictionary = {}
var _total_particles_emitted: int = 0
var _total_overlay_writes: int = 0
var _surface_pulse_accum: Dictionary = {}
var _last_surface_cue_by_cell: Dictionary = {}
var _surface_vfx_emitted_total: int = 0
var _surface_vfx_dropped_by_cap: int = 0


func _ready() -> void:
	ensure_schemas_loaded()


func ensure_schemas_loaded() -> void:
	if _schemas_loaded:
		return
	_status_schema = _load_json_dict(STATUS_EFFECTS_PATH)
	_reactions_schema = _load_json_dict(CHEMISTRY_REACTIONS_PATH)
	_vfx_rules_schema = _load_json_dict(STATE_VFX_RULES_PATH)
	_sorted_vfx_rules.clear()
	var raw_rules: Variant = _vfx_rules_schema.get("rules", [])
	if raw_rules is Array:
		for r_raw: Variant in (raw_rules as Array):
			if r_raw is Dictionary:
				_sorted_vfx_rules.append((r_raw as Dictionary).duplicate(true))
	_sorted_vfx_rules.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a.get("priority", 0)) > int(b.get("priority", 0))
	)
	_schemas_loaded = true


func get_status_schema() -> Dictionary:
	ensure_schemas_loaded()
	return _status_schema


func get_reactions_schema() -> Dictionary:
	ensure_schemas_loaded()
	return _reactions_schema


func get_vfx_rules_schema() -> Dictionary:
	ensure_schemas_loaded()
	return _vfx_rules_schema


func resolve_visual_plan(
	state_tags: Array,
	matter_class: String,
	host_archetype: String,
	entity_temp_c: float,
	ambient_temp_c: float,
	wetness_01: float = 0.0,
	durability_01: float = 1.0
) -> Dictionary:
	ensure_schemas_loaded()
	var norm_matter: String = matter_class.strip_edges().to_lower()
	var norm_arch: String = host_archetype.strip_edges().to_lower()
	var clean_temp: float = clampf(entity_temp_c, -273.15, 2500.0) if not is_nan(entity_temp_c) else 20.0
	var clean_amb: float = clampf(ambient_temp_c, -273.15, 2500.0) if not is_nan(ambient_temp_c) else 20.0
	var clean_wet: float = clampf(wetness_01, 0.0, 1.0) if not is_nan(wetness_01) else 0.0
	var clean_dur: float = clampf(durability_01, 0.0, 1.0) if not is_nan(durability_01) else 1.0
	var wear_01: float = clampf(1.0 - clean_dur, 0.0, 1.0)
	var delta_t_c: float = clean_temp - clean_amb

	var tag_set: Dictionary = {}
	for t_raw: Variant in state_tags:
		var tok: String = str(t_raw).strip_edges().to_lower()
		if not tok.is_empty():
			tag_set[tok] = true
			if STATUS_AILMENT_ALIASES.has(tok):
				tag_set[str(STATUS_AILMENT_ALIASES[tok])] = true

	var is_burning: bool = tag_set.has("burning")
	if not is_burning and clean_temp >= 45.0:
		tag_set["hot_thermal"] = true
	if clean_temp <= 4.0:
		tag_set["cold_thermal"] = true
	if clean_wet >= 0.75:
		tag_set["soaked"] = true
	elif clean_wet >= 0.25:
		tag_set["wet"] = true
	if clean_dur <= 0.0:
		tag_set["broken"] = true
	elif clean_dur < 0.25:
		tag_set["damaged"] = true
	elif clean_dur < 0.55:
		tag_set["worn"] = true

	var matched_ids: Array[String] = []
	var merged_cues: Array[Dictionary] = []
	var seen_cues: Dictionary = {}
	var primary_rule_id: String = "none"
	var emits_flame: bool = false
	var light_flicker_hz: float = 0.0
	var overlays: Dictionary = {
		"frost_01": 0.0,
		"slime_01": 0.0,
		"durability_wear_01": wear_01,
		"char_01": 0.0,
		"heat_glow_01": 0.0,
		"wetness_factor": clean_wet,
		"actor_rim_strength": 0.0,
		"actor_rim_color": Color(0.86, 0.92, 1.0, 1.0),
	}
	var rim_assigned: bool = false
	var is_exclusive_prop: bool = (norm_arch in ["food_item", "hearth_prop", "wood_prop"])

	for rule: Dictionary in _sorted_vfx_rules:
		if not _rule_matches(rule, tag_set, norm_matter, norm_arch, clean_temp, delta_t_c):
			continue
		var rid: String = str(rule.get("id", "unknown"))
		if primary_rule_id == "none":
			primary_rule_id = rid
		matched_ids.append(rid)

		if bool(rule.get("emits_flame", false)):
			emits_flame = true
		light_flicker_hz = maxf(light_flicker_hz, float(rule.get("light_flicker_hz", 0.0)))

		var cues_v: Variant = rule.get("particle_cues", [])
		if cues_v is Array:
			for c_raw: Variant in (cues_v as Array):
				if c_raw is Dictionary:
					var cd: Dictionary = (c_raw as Dictionary).duplicate(true)
					var cid: String = str(cd.get("cue_id", ""))
					if not cid.is_empty() and not seen_cues.has(cid):
						seen_cues[cid] = true
						merged_cues.append(cd)

		var ov_v: Variant = rule.get("shader_overlays", {})
		if ov_v is Dictionary:
			var ov: Dictionary = ov_v as Dictionary
			overlays["frost_01"] = maxf(float(overlays["frost_01"]), float(ov.get("frost_01", 0.0)))
			overlays["slime_01"] = maxf(float(overlays["slime_01"]), float(ov.get("slime_01", 0.0)))
			overlays["char_01"] = maxf(float(overlays["char_01"]), float(ov.get("char_01", 0.0)))
			overlays["heat_glow_01"] = maxf(float(overlays["heat_glow_01"]), float(ov.get("heat_glow_01", 0.0)))
			overlays["wetness_factor"] = maxf(float(overlays["wetness_factor"]), float(ov.get("wetness_factor", 0.0)))
			var r_str: float = float(ov.get("actor_rim_strength", 0.0))
			if r_str > float(overlays["actor_rim_strength"]):
				overlays["actor_rim_strength"] = r_str
				var rc_v: Variant = ov.get("actor_rim_color", null)
				if rc_v is Array and (rc_v as Array).size() >= 3:
					var rca: Array = rc_v as Array
					overlays["actor_rim_color"] = Color(float(rca[0]), float(rca[1]), float(rca[2]), 1.0)
					rim_assigned = true
			elif not rim_assigned and ov.has("actor_rim_color"):
				var rc_v2: Variant = ov.get("actor_rim_color", null)
				if rc_v2 is Array and (rc_v2 as Array).size() >= 3:
					var rca2: Array = rc_v2 as Array
					overlays["actor_rim_color"] = Color(float(rca2[0]), float(rca2[1]), float(rca2[2]), 1.0)
					rim_assigned = true

		# Exclusive thermal props (food bowls, hearths, dry ice blocks) commit their highest-priority rule cleanly.
		if is_exclusive_prop:
			break

	# Living-actor status ailment craft enrichment (respecting ambient-relative thermal ΔT):
	# - wet/soaked living actors drip micro-voxel water beads (or steam when hot ΔT >= 25C)
	# - frozen/frostbitten/chilled living actors carry crystalline hex shard & ΔT context
	if norm_arch == "living_actor":
		var has_frost_tag: bool = tag_set.has("frozen") or tag_set.has("frostbitten") or tag_set.has("chilled")
		if has_frost_tag:
			for ci: int in range(merged_cues.size()):
				var cdict: Dictionary = merged_cues[ci] as Dictionary
				if str(cdict.get("cue_id", "")).strip_edges().to_lower() in ["frost_mist", "frozen", "chilled", "frostbitten"]:
					cdict["delta_t_c"] = snappedf(delta_t_c, 0.01)
					cdict["emit_shards"] = true
					cdict["shard_count"] = 5 if tag_set.has("frozen") else 3
					merged_cues[ci] = cdict
		var has_wet_tag: bool = tag_set.has("wet") or tag_set.has("soaked")
		if has_wet_tag and not tag_set.has("burning") and not tag_set.has("frozen"):
			if clean_temp >= 45.0 and delta_t_c >= 25.0:
				if not seen_cues.has("steam_wisp"):
					seen_cues["steam_wisp"] = true
					merged_cues.append({
						"cue_id": "steam_wisp",
						"count": 4 if delta_t_c >= 50.0 else 2,
						"intensity": clampf(delta_t_c / 80.0, 0.30, 0.95),
						"opacity": clampf(0.34 + delta_t_c / 140.0, 0.32, 0.85),
						"rise_speed": 0.72,
						"scale_base": 0.10,
					})
			elif not seen_cues.has("water_droplets"):
				seen_cues["water_droplets"] = true
				merged_cues.append({
					"cue_id": "water_droplets",
					"count": 7 if tag_set.has("soaked") else 5,
					"intensity": clampf(maxf(clean_wet, 0.65), 0.55, 1.0),
					"opacity": 0.86,
					"scale_base": 0.056,
				})

	return {
		"ok": true,
		"rule_id": primary_rule_id,
		"matched_rule_ids": matched_ids,
		"host_archetype": norm_arch,
		"matter_class": norm_matter,
		"entity_temp_c": clean_temp,
		"ambient_temp_c": clean_amb,
		"delta_t_c": snappedf(delta_t_c, 0.01),
		"wetness_01": clean_wet,
		"durability_01": clean_dur,
		"emits_flame": emits_flame,
		"light_flicker_hz": light_flicker_hz,
		"particle_cues": merged_cues,
		"shader_overlays": overlays,
	}


func emit_plan_particles(plan: Dictionary, world_pos: Vector3, vfx_host: Node = null) -> int:
	var actors: Node = _resolve_combat_vfx_actors(vfx_host)
	if actors == null or not is_instance_valid(actors):
		return 0
	var cues_v: Variant = plan.get("particle_cues", [])
	if not (cues_v is Array):
		return 0
	var total: int = 0
	for c_raw: Variant in (cues_v as Array):
		if not (c_raw is Dictionary):
			continue
		var cd: Dictionary = c_raw as Dictionary
		var cue_id: String = str(cd.get("cue_id", "")).strip_edges().to_lower()
		var cnt: int = int(cd.get("count", 0))
		if cue_id.is_empty() or cnt <= 0:
			continue
		var inten: float = float(cd.get("intensity", 1.0))
		var spawned: int = int(actors.call("spawn_status_particles", cue_id, world_pos, cnt, inten, cd))
		if spawned > 0:
			total += spawned
			_total_particles_emitted += spawned
			_emissions_by_cue[cue_id] = int(_emissions_by_cue.get(cue_id, 0)) + spawned
	return total


func emit_chemistry_reaction_burst(
	reaction: Dictionary,
	world_pos: Vector3,
	vfx_host: Node = null
) -> int:
	var cue_id: String = str(reaction.get("vfx_cue", "")).strip_edges().to_lower()
	if cue_id.is_empty():
		return 0
	var plan: Dictionary = {
		"particle_cues": [
			{
				"cue_id": cue_id,
				"count": 10,
				"intensity": 1.25,
				"opacity": 0.94,
				"scale_base": 0.13,
				"flicker_hz": 10.0 if cue_id in ["burning", "shocked"] else 0.0,
			}
		]
	}
	return emit_plan_particles(plan, world_pos, vfx_host)


func apply_shader_overlays(target_node: Node3D, plan: Dictionary) -> int:
	if target_node == null or not is_instance_valid(target_node):
		return 0
	var overlays: Dictionary = plan.get("shader_overlays", {}) as Dictionary
	var frost_v: float = clampf(float(overlays.get("frost_01", 0.0)), 0.0, 1.0)
	var slime_v: float = clampf(float(overlays.get("slime_01", 0.0)), 0.0, 1.0)
	var wear_v: float = clampf(float(overlays.get("durability_wear_01", 0.0)), 0.0, 1.0)
	var heat_v: float = clampf(float(overlays.get("heat_glow_01", 0.0)), 0.0, 1.0)
	var wet_v: float = clampf(float(overlays.get("wetness_factor", 0.0)), 0.0, 1.0)
	var rim_s: float = clampf(float(overlays.get("actor_rim_strength", 0.0)), 0.0, 1.0)
	var rim_c: Color = overlays.get("actor_rim_color", Color(0.86, 0.92, 1.0, 1.0)) as Color
	var packed := Vector4(frost_v, slime_v, wear_v, heat_v)

	var meshes: Array[MeshInstance3D] = []
	_collect_mesh_instances(target_node, meshes)
	for mi: MeshInstance3D in meshes:
		mi.set_instance_shader_parameter("instance_status_overlay", packed)
		mi.set_instance_shader_parameter("instance_wetness", wet_v)
		mi.set_instance_shader_parameter("actor_rim_strength", rim_s)
		mi.set_instance_shader_parameter("actor_rim_color", Vector3(rim_c.r, rim_c.g, rim_c.b))
	_total_overlay_writes += meshes.size()
	return meshes.size()


func apply_material_uniforms(mat: ShaderMaterial, plan: Dictionary) -> bool:
	if mat == null:
		return false
	var overlays: Dictionary = plan.get("shader_overlays", {}) as Dictionary
	mat.set_shader_parameter("frost_01", clampf(float(overlays.get("frost_01", 0.0)), 0.0, 1.0))
	mat.set_shader_parameter("slime_01", clampf(float(overlays.get("slime_01", 0.0)), 0.0, 1.0))
	mat.set_shader_parameter("durability_wear_01", clampf(float(overlays.get("durability_wear_01", 0.0)), 0.0, 1.0))
	mat.set_shader_parameter("char_01", clampf(float(overlays.get("char_01", 0.0)), 0.0, 1.0))
	mat.set_shader_parameter("heat_glow_01", clampf(float(overlays.get("heat_glow_01", 0.0)), 0.0, 1.0))
	mat.set_shader_parameter("wetness_factor", clampf(float(overlays.get("wetness_factor", 0.0)), 0.0, 1.0))
	_total_overlay_writes += 1
	return true


func present_entity_state(
	entity_id: String,
	world_pos: Vector3,
	target_node: Node3D,
	state_tags: Array,
	matter_class: String,
	host_archetype: String,
	entity_temp_c: float,
	ambient_temp_c: float,
	wetness_01: float,
	durability_01: float,
	vfx_host: Node,
	delta: float
) -> Dictionary:
	var plan: Dictionary = resolve_visual_plan(
		state_tags,
		matter_class,
		host_archetype,
		entity_temp_c,
		ambient_temp_c,
		wetness_01,
		durability_01
	)
	_last_plan_by_entity[entity_id] = plan
	if target_node != null and is_instance_valid(target_node):
		apply_shader_overlays(target_node, plan)

	var cues_arr: Array = plan.get("particle_cues", []) as Array
	var spawned: int = 0
	if not cues_arr.is_empty():
		var accum: float = float(_pulse_accum_by_entity.get(entity_id, PULSE_INTERVAL_S)) + maxf(0.0, delta)
		if accum >= PULSE_INTERVAL_S:
			accum = fmod(accum, PULSE_INTERVAL_S)
			spawned = emit_plan_particles(plan, world_pos, vfx_host)
		_pulse_accum_by_entity[entity_id] = accum
	else:
		_pulse_accum_by_entity.erase(entity_id)

	plan["particles_emitted"] = spawned
	return plan


## Convenience presentation helper for the 7 canonical combat status ailments
## (bleed, shock, burn, frost, poison, stun, wet) respecting ambient-relative thermal ΔT.
func present_status_ailment(
	entity_id: String,
	ailment_id: String,
	world_pos: Vector3,
	vfx_host: Node,
	ambient_temp_c: float = 18.0,
	entity_temp_c: float = 20.0,
	target_node: Node3D = null,
	delta: float = PULSE_INTERVAL_S
) -> Dictionary:
	var norm: String = str(STATUS_AILMENT_ALIASES.get(ailment_id.strip_edges().to_lower(), ailment_id.strip_edges().to_lower()))
	var eff_temp: float = entity_temp_c
	var eff_wet: float = 0.0
	if norm == "burning" and eff_temp < 220.0:
		eff_temp = 260.0
	elif norm in ["frozen", "frostbitten", "chilled"] and eff_temp > 2.0:
		eff_temp = -6.0 if norm == "frozen" else 0.0
	elif norm == "wet":
		eff_wet = 0.55
	elif norm == "soaked":
		eff_wet = 0.90
	return present_entity_state(
		entity_id,
		world_pos,
		target_node,
		[norm],
		"organic_flesh",
		"living_actor",
		eff_temp,
		ambient_temp_c,
		eff_wet,
		1.0,
		vfx_host,
		delta
	)


## Cross-spine synergy bridge (WP-MATTER <-> WP-STATUS-CHEMISTRY):
## Consumes a thermal ΔT payload from `SeedVesselFillSpine.get_thermal_vfx_signal()`
## and drives unified micro-voxel culinary steam / cool frost mist / forge shimmer
## through `CombatVfxActors` MultiMesh pools with zero duplicate particle systems.
func present_vessel_thermal_signal(
	sig: Dictionary,
	vfx_host: Node,
	delta: float
) -> Dictionary:
	ensure_schemas_loaded()
	var vessel_id: String = str(sig.get("vessel_id", "")).strip_edges()
	var entity_key: String = "vessel:" + (vessel_id if not vessel_id.is_empty() else "anon")
	var is_active: bool = bool(sig.get("ok", false)) and bool(sig.get("active", false)) and float(sig.get("fill_ratio", 0.0)) > 0.002
	if not is_active:
		_pulse_accum_by_entity.erase(entity_key)
		return {
			"ok": true,
			"vessel_id": vessel_id,
			"active": false,
			"vfx_kind": str(sig.get("vfx_kind", "none")),
			"particles_emitted": 0,
			"particle_cues": [],
		}

	var vfx_kind: String = str(sig.get("vfx_kind", "none")).strip_edges().to_lower()
	var mcls_raw: String = str(sig.get("matter_class", "liquid")).strip_edges().to_lower()
	var matter_temp_c: float = float(sig.get("matter_temp_c", 20.0))
	var ambient_temp_c: float = float(sig.get("ambient_temp_c", 18.0))
	var delta_t_c: float = float(sig.get("delta_t_c", matter_temp_c - ambient_temp_c))
	var intensity_01: float = clampf(float(sig.get("intensity_01", 0.5)), 0.0, 1.0)
	var world_pos: Vector3 = sig.get("world_emitter_pos", Vector3.ZERO) as Vector3

	var state_tags: Array[String] = []
	var status_matter_class: String = "culinary_food" if mcls_raw == "viscous" else "liquid"
	var host_archetype: String = "food_item"

	match vfx_kind:
		"heat_shimmer_embers":
			state_tags = ["burning", "hot_thermal"]
			status_matter_class = "stone_ice"
			host_archetype = "hearth_prop"
		"rising_steam":
			state_tags = ["hot_thermal", "steamed"]
			status_matter_class = "culinary_food" if mcls_raw == "viscous" else "liquid"
			host_archetype = "food_item"
		"cool_condensation_mist":
			state_tags = ["cold_thermal", "chilled"]
			status_matter_class = "culinary_food" if mcls_raw == "viscous" else "liquid"
			host_archetype = "food_item"
		"luminous_motes":
			state_tags = ["refreshed"]
			status_matter_class = "liquid"
			host_archetype = "food_item"
		_:
			return {
				"ok": true,
				"vessel_id": vessel_id,
				"active": false,
				"vfx_kind": vfx_kind,
				"particles_emitted": 0,
				"particle_cues": [],
			}

	var plan: Dictionary = resolve_visual_plan(
		state_tags,
		status_matter_class,
		host_archetype,
		matter_temp_c,
		ambient_temp_c,
		0.0,
		1.0
	)
	var cues_arr: Array = plan.get("particle_cues", []) as Array
	if cues_arr.is_empty():
		# Bridge gentle near-threshold vessel ΔT cues (e.g. chilled 6C drink in 28C summer or 20..25C steam)
		if vfx_kind == "cool_condensation_mist" and delta_t_c <= -10.0:
			cues_arr.append({
				"cue_id": "frost_mist",
				"count": clampi(int(round(2.0 + intensity_01 * 4.0)), 2, 6),
				"intensity": clampf(intensity_01, 0.25, 0.95),
				"opacity": clampf(0.32 + intensity_01 * 0.44, 0.30, 0.78),
				"sink_speed": -0.60,
				"scale_base": 0.11,
			})
			plan["rule_id"] = "vessel_cool_condensation_mist"
		elif vfx_kind == "rising_steam" and delta_t_c >= 20.0:
			cues_arr.append({
				"cue_id": "steam_wisp",
				"count": clampi(int(round(2.0 + intensity_01 * 3.0)), 2, 5),
				"intensity": clampf(intensity_01, 0.20, 0.85),
				"opacity": clampf(0.28 + intensity_01 * 0.48, 0.26, 0.76),
				"rise_speed": 0.54 + intensity_01 * 0.36,
				"scale_base": 0.095,
			})
			plan["rule_id"] = "vessel_rising_steam"
		elif vfx_kind == "luminous_motes":
			cues_arr.append({
				"cue_id": "steam_wisp",
				"count": 2,
				"intensity": clampf(intensity_01, 0.25, 0.85),
				"opacity": 0.55,
				"rise_speed": 0.42,
				"scale_base": 0.065,
			})
			plan["rule_id"] = "vessel_luminous_motes"
		plan["particle_cues"] = cues_arr

	_last_plan_by_entity[entity_key] = plan
	var spawned: int = 0
	if not cues_arr.is_empty():
		var accum: float = float(_pulse_accum_by_entity.get(entity_key, PULSE_INTERVAL_S)) + maxf(0.0, delta)
		if accum >= PULSE_INTERVAL_S:
			accum = fmod(accum, PULSE_INTERVAL_S)
			spawned = emit_plan_particles(plan, world_pos, vfx_host)
		_pulse_accum_by_entity[entity_key] = accum
	else:
		_pulse_accum_by_entity.erase(entity_key)

	plan["vessel_id"] = vessel_id
	plan["vfx_kind"] = vfx_kind
	plan["active"] = true
	plan["particles_emitted"] = spawned
	return plan


## Present a single environmental chemistry surface cell (fire front, rain/water douse ΔT steam,
## conductive shock discharge, or frost/ice patch) strictly via CombatVfxActors MultiMesh pools
## with zero ParticleProcessMaterial and bounded per-cell tracking.
func present_surface_chemistry_cell(
	cell_id: String,
	world_pos: Vector3,
	surface_state: Dictionary,
	ambient_temp_c: float,
	vfx_host: Node,
	delta: float,
	target_node: Node3D = null
) -> Dictionary:
	ensure_schemas_loaded()
	var clean_id: String = cell_id.strip_edges()
	if clean_id.is_empty():
		clean_id = "surface_anon"

	var temp_c: float = float(surface_state.get("temp_c", ambient_temp_c))
	var wet_01: float = clampf(float(surface_state.get("wetness_01", 0.0)), 0.0, 1.0)
	var frost_01: float = clampf(float(surface_state.get("frost_01", 0.0)), 0.0, 1.0)
	var is_burning: bool = bool(surface_state.get("burning", false)) or bool(surface_state.get("oil_burning", false))
	var is_quenched: bool = bool(surface_state.get("quenched", false))
	var is_steaming: bool = bool(surface_state.get("steaming", false)) or is_quenched
	var charge_v: float = float(surface_state.get("charge_v", 0.0))
	var is_electrified: bool = bool(surface_state.get("electrified", false)) or charge_v > 1.0
	var is_frozen: bool = bool(surface_state.get("frozen", false)) or frost_01 > 0.05
	var char_01: float = clampf(float(surface_state.get("char_01", 0.0)), 0.0, 1.0)
	var delta_t_c: float = temp_c - ambient_temp_c

	var cues: Array[Dictionary] = []
	var primary_kind: String = "none"
	var overlays: Dictionary = {
		"frost_01": frost_01 if is_frozen else 0.0,
		"slime_01": 0.0,
		"durability_wear_01": 0.0,
		"char_01": maxf(char_01, 0.52 if is_burning else 0.0),
		"heat_glow_01": clampf((temp_c - 120.0) / 360.0, 0.0, 1.0) if is_burning else 0.0,
		"wetness_factor": wet_01,
		"actor_rim_strength": 0.0,
		"actor_rim_color": Color(0.86, 0.92, 1.0, 1.0),
	}

	if is_burning:
		primary_kind = "fire"
		cues.append({
			"cue_id": "hearth_flame",
			"count": 5,
			"intensity": clampf(0.65 + (temp_c - 180.0) / 500.0, 0.55, 1.15),
			"opacity": 0.92,
			"rise_speed": 1.85,
			"scale_base": 0.11,
			"flicker_hz": 7.5,
		})
	elif is_steaming or (wet_01 >= 0.25 and delta_t_c >= 22.0):
		primary_kind = "steam"
		var explicit_steam: float = clampf(float(surface_state.get("steam_intensity_01", 0.0)), 0.0, 1.0)
		var dt_steam: float = clampf(maxf(delta_t_c, 0.0) / 115.0, 0.22, 1.0)
		var steam_int: float = maxf(explicit_steam, dt_steam * maxf(wet_01, 0.35))
		cues.append({
			"cue_id": "steam_wisp",
			"count": clampi(int(round(2.0 + steam_int * 4.0)), 2, 6),
			"intensity": clampf(steam_int, 0.25, 1.0),
			"opacity": clampf(0.32 + steam_int * 0.52, 0.30, 0.88),
			"rise_speed": 0.58 + steam_int * 0.52,
			"scale_base": 0.10 + steam_int * 0.04,
		})
	if is_electrified:
		if primary_kind == "none":
			primary_kind = "shock"
		var shock_int: float = clampf(charge_v / 220.0, 0.35, 1.15)
		cues.append({
			"cue_id": "shocked",
			"count": clampi(int(round(3.0 + shock_int * 4.0)), 3, 7),
			"intensity": shock_int,
			"opacity": 0.96,
			"scale_base": 0.082,
			"flicker_hz": 12.0,
		})
		overlays["actor_rim_strength"] = maxf(float(overlays["actor_rim_strength"]), 0.58)
		overlays["actor_rim_color"] = Color(0.48, 0.84, 1.0, 1.0)
	if is_frozen:
		if primary_kind == "none":
			primary_kind = "frost"
		overlays["frost_01"] = maxf(float(overlays["frost_01"]), maxf(frost_01, 0.55))
		overlays["actor_rim_strength"] = maxf(float(overlays["actor_rim_strength"]), 0.38)
		overlays["actor_rim_color"] = Color(0.52, 0.88, 1.0, 1.0)
		if delta_t_c <= -8.0 or frost_01 >= 0.45:
			cues.append({
				"cue_id": "frost_mist",
				"count": clampi(int(round(2.0 + frost_01 * 3.0)), 2, 5),
				"intensity": clampf(0.45 + frost_01 * 0.45, 0.40, 0.95),
				"opacity": clampf(0.42 + frost_01 * 0.34, 0.38, 0.78),
				"sink_speed": -0.58,
				"scale_base": 0.105,
			})

	var plan: Dictionary = {
		"ok": true,
		"cell_id": clean_id,
		"primary_kind": primary_kind,
		"delta_t_c": snappedf(delta_t_c, 0.01),
		"particle_cues": cues,
		"shader_overlays": overlays,
		"particles_emitted": 0,
	}

	if target_node != null and is_instance_valid(target_node):
		apply_shader_overlays(target_node, plan)

	if not cues.is_empty():
		_enforce_tracked_surface_cap(clean_id)
		var accum: float = float(_surface_pulse_accum.get(clean_id, SURFACE_PULSE_INTERVAL_S)) + maxf(0.0, delta)
		var spawned: int = 0
		if accum >= SURFACE_PULSE_INTERVAL_S or is_quenched:
			accum = fmod(accum, SURFACE_PULSE_INTERVAL_S)
			spawned = emit_plan_particles(plan, world_pos, vfx_host)
			if spawned > 0:
				_surface_vfx_emitted_total += 1
		_surface_pulse_accum[clean_id] = accum
		_last_surface_cue_by_cell[clean_id] = primary_kind
		plan["particles_emitted"] = spawned
	else:
		_surface_pulse_accum.erase(clean_id)
		_last_surface_cue_by_cell.erase(clean_id)

	return plan


## Present a bounded batch of environmental chemistry surface cells (capped at
## `MAX_SURFACE_VFX_CUES_PER_STEP` so storm/fire/shock waves never spike CPU or GPU).
func present_surface_chemistry_batch(
	cells: Array,
	ambient_temp_c: float,
	vfx_host: Node,
	delta: float,
	max_cues: int = MAX_SURFACE_VFX_CUES_PER_STEP
) -> Dictionary:
	var budget: int = clampi(max_cues, 1, MAX_SURFACE_VFX_CUES_PER_STEP)
	var emitted_cells: int = 0
	var emitted_particles: int = 0
	var dropped_by_cap: int = 0
	var cues_by_kind: Dictionary = {
		"fire": 0,
		"steam": 0,
		"shock": 0,
		"frost": 0,
	}

	for item_v: Variant in cells:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		if emitted_cells >= budget:
			dropped_by_cap += 1
			_surface_vfx_dropped_by_cap += 1
			continue
		var cid: String = str(item.get("id", item.get("cell_id", "")))
		var wpos: Vector3 = item.get("pos", item.get("world_pos", Vector3.ZERO)) as Vector3
		var host_nd: Node3D = item.get("host_node", null) as Node3D if (item.get("host_node", null) is Node3D and is_instance_valid(item.get("host_node", null))) else null
		var res: Dictionary = present_surface_chemistry_cell(
			cid, wpos, item, ambient_temp_c, vfx_host, delta, host_nd
		)
		var pkind: String = str(res.get("primary_kind", "none"))
		var pcnt: int = int(res.get("particles_emitted", 0))
		if pkind != "none":
			emitted_cells += 1
			emitted_particles += pcnt
			if cues_by_kind.has(pkind):
				cues_by_kind[pkind] = int(cues_by_kind[pkind]) + 1

	return {
		"ok": true,
		"budget": budget,
		"emitted_cells": emitted_cells,
		"emitted_particles": emitted_particles,
		"dropped_by_cap": dropped_by_cap,
		"cues_by_kind": cues_by_kind,
	}


## Immediate ΔT-aware steam/mist burst when water or rain douses an active fire surface.
func emit_environmental_steam_burst(
	world_pos: Vector3,
	surface_temp_c: float,
	ambient_temp_c: float,
	wetness_01: float,
	vfx_host: Node
) -> Dictionary:
	var clean_wet: float = clampf(wetness_01, 0.0, 1.0)
	var delta_t_c: float = maxf(surface_temp_c - ambient_temp_c, 0.0)
	var intensity_01: float = clampf((delta_t_c / 140.0) * maxf(clean_wet, 0.35), 0.25, 1.0)
	var plan: Dictionary = {
		"particle_cues": [
			{
				"cue_id": "steam_wisp",
				"count": clampi(int(round(3.0 + intensity_01 * 5.0)), 3, 8),
				"intensity": intensity_01,
				"opacity": clampf(0.38 + intensity_01 * 0.50, 0.35, 0.90),
				"rise_speed": 0.65 + intensity_01 * 0.65,
				"scale_base": 0.11 + intensity_01 * 0.05,
			}
		]
	}
	var spawned: int = emit_plan_particles(plan, world_pos, vfx_host)
	if spawned > 0:
		_surface_vfx_emitted_total += 1
	return {
		"ok": true,
		"cue_id": "steam_wisp",
		"delta_t_c": snappedf(delta_t_c, 0.01),
		"intensity_01": snappedf(intensity_01, 0.001),
		"particles_emitted": spawned,
	}


## Bounded conductive shock-chain VFX across connected wet ground, water, or metallic props.
func emit_conductive_shock_chain_vfx(
	chain_positions: Array,
	vfx_host: Node,
	voltage_v: float = 240.0
) -> Dictionary:
	var actors: Node = _resolve_combat_vfx_actors(vfx_host)
	var capped_count: int = mini(chain_positions.size(), MAX_SURFACE_VFX_CUES_PER_STEP)
	var dropped: int = maxi(0, chain_positions.size() - capped_count)
	_surface_vfx_dropped_by_cap += dropped
	var total_particles: int = 0
	var chain_pts: Array[Vector3] = []
	var intensity_01: float = clampf(voltage_v / 220.0, 0.35, 1.25)

	for i: int in range(capped_count):
		var pt_v: Variant = chain_positions[i]
		if not (pt_v is Vector3):
			continue
		var pt: Vector3 = pt_v as Vector3
		chain_pts.append(pt)
		var plan: Dictionary = {
			"particle_cues": [
				{
					"cue_id": "shocked",
					"count": 5,
					"intensity": intensity_01,
					"opacity": 0.96,
					"scale_base": 0.085,
					"flicker_hz": 12.0 if i == 0 else 0.0,
				}
			]
		}
		total_particles += emit_plan_particles(plan, pt, actors)

	var arc_segments: int = 0
	if actors != null and is_instance_valid(actors) and chain_pts.size() >= 2 and actors.has_method("spawn_actor"):
		var arc_res: Variant = actors.call("spawn_actor", "spell_lightning_chain", chain_pts[0], chain_pts[1] - chain_pts[0], {
			"school": "lightning",
			"chain_points": chain_pts,
			"vfx_tier": 1,
		})
		if arc_res is Dictionary and bool((arc_res as Dictionary).get("ok", false)):
			arc_segments = int((arc_res as Dictionary).get("segment_count", chain_pts.size() - 1))

	if total_particles > 0 or arc_segments > 0:
		_surface_vfx_emitted_total += 1
	return {
		"ok": true,
		"nodes_emitted": chain_pts.size(),
		"dropped_by_cap": dropped,
		"arc_segments": arc_segments,
		"particles_emitted": total_particles,
	}


## Bounded frost/ice surface freeze VFX & shader overlay (`frost_01`).
func emit_frost_surface_vfx(
	world_pos: Vector3,
	surface_temp_c: float,
	ambient_temp_c: float,
	frost_01: float,
	vfx_host: Node,
	target_node: Node3D = null
) -> Dictionary:
	var clean_frost: float = clampf(frost_01, 0.0, 1.0)
	var delta_t_c: float = surface_temp_c - ambient_temp_c
	var plan: Dictionary = {
		"particle_cues": [
			{
				"cue_id": "frost_mist",
				"count": clampi(int(round(3.0 + clean_frost * 4.0)), 3, 7),
				"intensity": clampf(0.45 + clean_frost * 0.50, 0.40, 0.98),
				"opacity": clampf(0.45 + clean_frost * 0.35, 0.40, 0.84),
				"sink_speed": -0.62,
				"scale_base": 0.11,
			}
		],
		"shader_overlays": {
			"frost_01": maxf(clean_frost, 0.55),
			"slime_01": 0.0,
			"durability_wear_01": 0.0,
			"char_01": 0.0,
			"heat_glow_01": 0.0,
			"wetness_factor": 0.25,
			"actor_rim_strength": 0.42,
			"actor_rim_color": Color(0.48, 0.86, 1.0, 1.0),
		},
	}
	var overlays_written: int = 0
	if target_node != null and is_instance_valid(target_node):
		overlays_written = apply_shader_overlays(target_node, plan)
	var spawned: int = emit_plan_particles(plan, world_pos, vfx_host)
	if spawned > 0:
		_surface_vfx_emitted_total += 1
	return {
		"ok": true,
		"cue_id": "frost_mist",
		"frost_01": clean_frost,
		"delta_t_c": snappedf(delta_t_c, 0.01),
		"overlays_written": overlays_written,
		"particles_emitted": spawned,
	}


func _enforce_tracked_surface_cap(incoming_id: String) -> void:
	if _surface_pulse_accum.has(incoming_id) or _surface_pulse_accum.size() < MAX_TRACKED_SURFACE_CELLS:
		return
	var keys: Array = _surface_pulse_accum.keys()
	keys.sort()
	if not keys.is_empty():
		var evict: Variant = keys[0]
		_surface_pulse_accum.erase(evict)
		_last_surface_cue_by_cell.erase(evict)


func get_last_plan(entity_id: String) -> Dictionary:
	if _last_plan_by_entity.has(entity_id):
		return (_last_plan_by_entity[entity_id] as Dictionary).duplicate(true)
	return {}


func get_presenter_stats() -> Dictionary:
	return {
		"schemas_loaded": _schemas_loaded,
		"status_count": (_status_schema.get("statuses", []) as Array).size(),
		"reaction_count": (_reactions_schema.get("reactions", []) as Array).size(),
		"vfx_rule_count": _sorted_vfx_rules.size(),
		"tracked_entities": _last_plan_by_entity.size(),
		"tracked_surface_cells": _surface_pulse_accum.size(),
		"max_surface_vfx_cues_per_step": MAX_SURFACE_VFX_CUES_PER_STEP,
		"surface_vfx_emitted_total": _surface_vfx_emitted_total,
		"surface_vfx_dropped_by_cap": _surface_vfx_dropped_by_cap,
		"total_particles_emitted": _total_particles_emitted,
		"total_overlay_writes": _total_overlay_writes,
		"emissions_by_cue": _emissions_by_cue.duplicate(true),
	}


func shutdown() -> void:
	_pulse_accum_by_entity.clear()
	_last_plan_by_entity.clear()
	_emissions_by_cue.clear()
	_surface_pulse_accum.clear()
	_last_surface_cue_by_cell.clear()
	_total_particles_emitted = 0
	_total_overlay_writes = 0
	_surface_vfx_emitted_total = 0
	_surface_vfx_dropped_by_cap = 0


func _rule_matches(
	rule: Dictionary,
	tag_set: Dictionary,
	matter_class: String,
	host_archetype: String,
	entity_temp_c: float,
	delta_t_c: float
) -> bool:
	var tags_any: Array = rule.get("state_tags_any", []) as Array
	if not tags_any.is_empty():
		var hit_tag: bool = false
		for t: Variant in tags_any:
			if tag_set.has(str(t).strip_edges().to_lower()):
				hit_tag = true
				break
		if not hit_tag:
			return false

	var matters_any: Array = rule.get("matter_classes_any", []) as Array
	if not matters_any.is_empty() and not matters_any.has(matter_class):
		return false

	var archs_any: Array = rule.get("host_archetypes_any", []) as Array
	if not archs_any.is_empty() and not archs_any.has(host_archetype):
		return false

	if rule.has("min_entity_temp_c") and entity_temp_c < float(rule["min_entity_temp_c"]):
		return false
	if rule.has("max_entity_temp_c") and entity_temp_c > float(rule["max_entity_temp_c"]):
		return false
	if rule.has("min_delta_t_c") and delta_t_c < float(rule["min_delta_t_c"]):
		return false
	if rule.has("max_delta_t_c") and delta_t_c > float(rule["max_delta_t_c"]):
		return false
	return true


func _resolve_combat_vfx_actors(vfx_host: Node) -> Node:
	if vfx_host == null or not is_instance_valid(vfx_host):
		return null
	if vfx_host.has_method("spawn_status_particles"):
		return vfx_host
	if vfx_host.has_method("_ensure_combat_vfx_actors"):
		vfx_host.call("_ensure_combat_vfx_actors")
	var sub: Variant = vfx_host.get("_combat_vfx_actors")
	if sub is Node and is_instance_valid(sub) and (sub as Node).has_method("spawn_status_particles"):
		return sub as Node
	return null


func _collect_mesh_instances(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_mesh_instances(child, out)


func _load_json_dict(res_path: String) -> Dictionary:
	if FileAccess.file_exists(res_path):
		var raw: String = FileAccess.get_file_as_string(res_path)
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {}
