extends Node3D

const Solar = preload("res://scripts/city_lighting.gd")
const GROUP := &"seed_fixture_lighting"
const POOLED_FOCAL_GROUP := &"seed_pooled_focal_light"
const FOCAL_DEFAULT_SHADOW_RANGE_M := 28.0
const FOCAL_PRIORITY_BIAS_PER_LEVEL_M := 2.0
const CELL_M := 24.0
const RESELECT_DISTANCE_M := 1.5
const SHADOW_HYSTERESIS_M := 2.5
const SAME_PLACEMENT_SHADOW_DEDUP_M := 1.8
const WORLD_SHADOW_DEDUP_M := 0.85
const VOLUMETRIC_FOG_ENERGY_MIN := 0.65
const VOLUMETRIC_FOG_ENERGY_MAX := 1.10

const LIGHT_HIERARCHY_ROLES := [
	"primary_street",
	"corner_fill",
	"shopfront_window",
	"interior_spill",
]

const HIERARCHY_POLICY := {
	"primary_street": {
		"priority": 0,
		"shadow_eligible": true,
		"shadow_priority_bias_m": 0.0,
		"energy_scale": 1.10,
		"range_cap_m": 26.0,
		"response_key": "lantern_01",
	},
	"corner_fill": {
		"priority": 1,
		"shadow_eligible": true,
		"shadow_priority_bias_m": 1.2,
		"energy_scale": 0.95,
		"range_cap_m": 16.0,
		"response_key": "lantern_01",
	},
	"shopfront_window": {
		"priority": 2,
		"shadow_eligible": false,
		"shadow_priority_bias_m": 999.0,
		"energy_scale": 0.85,
		"range_cap_m": 11.5,
		"response_key": "shopfront_01",
	},
	"interior_spill": {
		"priority": 3,
		"shadow_eligible": false,
		"shadow_priority_bias_m": 999.0,
		"energy_scale": 0.75,
		"range_cap_m": 9.5,
		"response_key": "window_01",
	},
}

const TIER_POLICY := {
	"Low": {
		"omni_cap": 6,
		"visual_cap": 18,
		"omni_distance": 25.0,
		"visual_distance": 36.0,
		"shadow_cap": 0,
		"shadow_distance": 0.0,
	},
	"Medium": {
		"omni_cap": 10,
		"visual_cap": 28,
		"omni_distance": 32.0,
		"visual_distance": 46.0,
		"shadow_cap": 1,
		"shadow_distance": 18.0,
	},
	"High": {
		"omni_cap": 16,
		"visual_cap": 44,
		"omni_distance": 64.0,
		"visual_distance": 76.0,
		"shadow_cap": 3,
		"shadow_distance": 24.0,
	},
	"Ultra": {
		"omni_cap": 24,
		"visual_cap": 64,
		"omni_distance": 52.0,
		"visual_distance": 76.0,
		"shadow_cap": 4,
		"shadow_distance": 30.0,
	},
}
const MAX_VISUALS := 64

const SHADOW_ELIGIBLE_KINDS := [
	"street_lamp",
	"brazier",
	"road_lantern",
	"lamppost",
	"plaza_lamp",
	"harbor_beacon",
	"wall_sconce",
	"corner_lamp",
	"corner_fill",
	"entrance_lantern",
	"lantern",
	"chandelier",
	"fixture",
]

const CONDITION_IDS := [
	"dawn_clear",
	"noon_clear",
	"overcast",
	"rain",
	"dusk",
	"night",
]

const CONDITION_DEFAULTS := {
	"dawn_clear": {
		"sun_elevation_deg": 14.0,
		"weather_id": "clear",
		"rain_intensity_01": 0.0,
		"wetness_01": 0.0,
		"fog_density": 0.0024,
		"sky_overcast_01": 0.14,
		"daylight_factor": 0.62,
	},
	"noon_clear": {
		"sun_elevation_deg": 56.0,
		"weather_id": "clear",
		"rain_intensity_01": 0.0,
		"wetness_01": 0.0,
		"fog_density": 0.0016,
		"sky_overcast_01": 0.10,
		"daylight_factor": 1.0,
	},
	"overcast": {
		"sun_elevation_deg": 38.0,
		"weather_id": "overcast",
		"rain_intensity_01": 0.0,
		"wetness_01": 0.08,
		"fog_density": 0.0038,
		"sky_overcast_01": 0.78,
		"daylight_factor": 0.68,
	},
	"rain": {
		"sun_elevation_deg": 28.0,
		"weather_id": "rain",
		"rain_intensity_01": 0.85,
		"wetness_01": 0.88,
		"fog_density": 0.0068,
		"sky_overcast_01": 0.88,
		"daylight_factor": 0.44,
	},
	"dusk": {
		"sun_elevation_deg": -1.5,
		"weather_id": "clear",
		"rain_intensity_01": 0.0,
		"wetness_01": 0.0,
		"fog_density": 0.0034,
		"sky_overcast_01": 0.24,
		"daylight_factor": 0.24,
	},
	"night": {
		"sun_elevation_deg": -14.0,
		"weather_id": "clear",
		"rain_intensity_01": 0.0,
		"wetness_01": 0.0,
		"fog_density": 0.0036,
		"sky_overcast_01": 0.16,
		"daylight_factor": 0.02,
	},
}

const LENS_SHADER := """
shader_type spatial;
render_mode unshaded, shadows_disabled;
varying vec4 fixture;
void vertex() {
	fixture = INSTANCE_CUSTOM;
}
void fragment() {
	ALBEDO = fixture.rgb * 0.14;
	EMISSION = mix(fixture.rgb, vec3(1.0, 0.79, 0.52), 0.26) * fixture.a * 2.4;
}
"""

const HALO_SHADER := """
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
varying vec4 fixture;
void vertex() {
	fixture = INSTANCE_CUSTOM;
	vec4 center = VIEW_MATRIX * MODEL_MATRIX[3];
	MODELVIEW_MATRIX = mat4(
		vec4(length(MODEL_MATRIX[0].xyz), 0.0, 0.0, 0.0),
		vec4(0.0, length(MODEL_MATRIX[1].xyz), 0.0, 0.0),
		vec4(0.0, 0.0, 1.0, 0.0),
		center
	);
}
void fragment() {
	float radius = length(UV * 2.0 - 1.0);
	float glow = 1.0 - smoothstep(0.02, 1.0, radius);
	ALBEDO = fixture.rgb;
	ALPHA = fixture.a * glow * glow * 0.36;
}
"""

var _owners: Dictionary = {}
var _sockets: Dictionary = {}
var _cells: Dictionary = {}
var _pooled_focal_lights: Dictionary = {}
var _omnis: Array[OmniLight3D] = []
var _fog_volumes: Array[FogVolume] = []
var _lenses: MultiMeshInstance3D
var _halos: MultiMeshInstance3D
var _materials: Dictionary = {}
var _active: Array[Dictionary] = []
var _shadow_keys: Dictionary = {}
var _policy: Dictionary = TIER_POLICY.High
var _tier := "High"
var _last_viewer := Vector3.INF
var _solar_elevation_deg := 90.0
var _fixture_power := 0.0
var _volumetric_fog_energy := 0.0
var _condition_id := "noon_clear"
var _weather_context: Dictionary = {
	"weather_id": "clear",
	"rain_intensity_01": 0.0,
	"wetness_01": 0.0,
	"fog_density": 0.0016,
	"sky_overcast_01": 0.10,
	"daylight_factor": 1.0,
}
var _emissive_response: Dictionary = {
	"lantern_01": 0.0,
	"window_01": 0.06,
	"shopfront_01": 0.10,
	"warm_tint": Color(1.0, 0.88, 0.70, 1.0),
}
var _dirty := true
var _deferred_refresh := false
var _selection_updates := 0
var _shadow_swaps := 0
var _rejected_registrations := 0


static func classify_hierarchy_role(kind: String, explicit_role: String = "") -> String:
	var role_clean := explicit_role.strip_edges().to_lower()
	if role_clean in LIGHT_HIERARCHY_ROLES:
		return role_clean
	var k := kind.strip_edges().to_lower()
	match k:
		"street_lamp", "brazier", "road_lantern", "lamppost", "plaza_lamp", "harbor_beacon", "fixture":
			return "primary_street"
		"wall_sconce", "corner_lamp", "corner_fill", "entrance_lantern", "alley_lamp", "archway_lamp", "lantern", "chandelier", "paper_lantern":
			return "corner_fill"
		"shopfront", "shopfront_window", "storefront", "shop_window", "tavern_window", "window_spill", "window":
			return "shopfront_window"
		"interior_spill", "entrance_spill", "doorway_spill", "doorway", "entrance", "interior_warm", "hearth_spill", "tavern_door":
			return "interior_spill"
		_:
			return "primary_street"


func _ready() -> void:
	add_to_group(GROUP)
	_adopt_scene_pooled_focal_lights()


func _exit_tree() -> void:
	shutdown()


## Routes external focal lights (e.g. Grand Flagship Hall dais OmniLight3Ds) through
## the single global shadow-caster budget (`<= 0` Low / `<= 1` Med / `<= 3` High / `<= 4` Ultra).
## `priority`: lower integer = higher shadow priority (`0` = primary focal, matching HIERARCHY_POLICY).
## `shadow_range_m`: maximum viewer distance in meters at which this light may hold a shadow slot.
func register_pooled_focal_light(
	light: Light3D,
	priority: int = 0,
	shadow_range_m: float = FOCAL_DEFAULT_SHADOW_RANGE_M
) -> bool:
	if light == null or not is_instance_valid(light):
		_rejected_registrations += 1
		return false
	if not is_finite(shadow_range_m) or shadow_range_m < 0.0:
		_rejected_registrations += 1
		return false
	var light_id: int = light.get_instance_id()
	var key: String = "focal/%d/%s" % [light_id, str(light.name)]
	# Immediately enforce pooled state so an unpooled shadow pass never leaks before refresh
	light.shadow_enabled = false
	if light is OmniLight3D:
		(light as OmniLight3D).omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
	light.set_meta("pooled_focal_shadow", true)
	light.set_meta("pooled_focal_priority", maxi(0, priority))
	light.set_meta("pooled_focal_shadow_range_m", shadow_range_m)
	light.set_meta("pooled_focal_key", key)
	if not _pooled_focal_lights.has(light_id):
		var exit_cb := Callable(self, "_remove_pooled_focal_light").bind(light_id)
		if not light.tree_exiting.is_connected(exit_cb):
			light.tree_exiting.connect(exit_cb, CONNECT_ONE_SHOT)
		if not light.visibility_changed.is_connected(_queue_refresh):
			light.visibility_changed.connect(_queue_refresh)
	_pooled_focal_lights[light_id] = {
		"id": light_id,
		"key": key,
		"light": light,
		"priority": maxi(0, priority),
		"shadow_range_m": shadow_range_m,
		"order_key": "focal/%012d/%s" % [light_id, str(light.name)],
	}
	_queue_refresh()
	return true


func unregister_pooled_focal_light(light: Light3D) -> bool:
	if light == null:
		return false
	var light_id: int = light.get_instance_id()
	if is_instance_valid(light):
		light.shadow_enabled = false
	if not _pooled_focal_lights.has(light_id):
		return false
	_remove_pooled_focal_light(light_id)
	return true


func get_pooled_focal_light_count() -> int:
	return _pooled_focal_lights.size()


func _remove_pooled_focal_light(light_id: int) -> void:
	if not _pooled_focal_lights.has(light_id):
		return
	var rec: Dictionary = _pooled_focal_lights[light_id] as Dictionary
	var key: String = str(rec.get("key", ""))
	var light_v: Variant = rec.get("light", null)
	if light_v is Light3D and is_instance_valid(light_v):
		(light_v as Light3D).shadow_enabled = false
	_pooled_focal_lights.erase(light_id)
	if not key.is_empty():
		_shadow_keys.erase(key)
	_queue_refresh()


func _adopt_scene_pooled_focal_lights() -> void:
	if not is_inside_tree():
		return
	var tree: SceneTree = get_tree()
	if tree == null:
		return
	for node: Node in tree.get_nodes_in_group(POOLED_FOCAL_GROUP):
		if node is Light3D and is_instance_valid(node):
			var light := node as Light3D
			if not _pooled_focal_lights.has(light.get_instance_id()):
				var prio: int = int(light.get_meta("pooled_focal_priority", 0))
				var rng_m: float = float(light.get_meta("pooled_focal_shadow_range_m", FOCAL_DEFAULT_SHADOW_RANGE_M))
				register_pooled_focal_light(light, prio, rng_m)


func register_fixture(owner: Node3D, entry_id: String, placement_id: String, placement: Transform3D,
		sockets: Array[Dictionary], area: String) -> int:
	if sockets.is_empty() or not is_instance_valid(owner) or not owner.is_inside_tree() or not placement.is_finite():
		_rejected_registrations += 1
		return 0
	var clean_entry := entry_id.strip_edges()
	var clean_placement := placement_id.strip_edges()
	if clean_entry.is_empty() or clean_placement.is_empty():
		_rejected_registrations += 1
		return 0
	var owner_id := owner.get_instance_id()
	if not _owners.has(owner_id):
		_owners[owner_id] = []
		owner.tree_exiting.connect(_remove_owner.bind(owner_id), CONNECT_ONE_SHOT)
		if not owner.visibility_changed.is_connected(_queue_refresh):
			owner.visibility_changed.connect(_queue_refresh)
	var owner_sockets: Array = _owners[owner_id]
	var added := 0
	for socket: Dictionary in sockets:
		var socket_id := str(socket.get("id", "")).strip_edges()
		if socket_id.is_empty():
			_rejected_registrations += 1
			continue
		var raw_pos: Variant = socket.get("position", Vector3.INF)
		var raw_halo: Variant = socket.get("halo_position", raw_pos)
		var radius_f: float = float(socket.get("radius", 0.0))
		var energy_f: float = float(socket.get("energy", -1.0))
		if not (raw_pos is Vector3) or not (raw_pos as Vector3).is_finite() or not (raw_halo is Vector3) or not (raw_halo as Vector3).is_finite():
			_rejected_registrations += 1
			continue
		if not is_finite(radius_f) or radius_f <= 0.0 or not is_finite(energy_f) or energy_f < 0.0:
			_rejected_registrations += 1
			continue
		var key := "%d/%s/%s" % [owner_id, clean_placement, socket_id]
		if _sockets.has(key):
			continue
		var rec := socket.duplicate()
		var kind_str := str(rec.get("kind", "fixture")).strip_edges().to_lower()
		var role_str := classify_hierarchy_role(kind_str, str(rec.get("hierarchy_role", rec.get("role", ""))))
		rec["id"] = socket_id
		rec["kind"] = kind_str
		rec["hierarchy_role"] = role_str
		rec["bound_to_fixture"] = true
		rec["owner_instance_id"] = owner_id
		rec["key"] = key
		rec["order_key"] = "%s/%s/%s/%s" % [owner.get_path(), clean_entry, clean_placement, socket_id]
		rec["entry_id"] = clean_entry
		rec["placement_id"] = clean_placement
		rec["area"] = area
		rec["placement"] = placement
		rec["owner"] = owner
		if not rec.has("halo_position"):
			rec["halo_position"] = raw_halo
		if not rec.has("lens_size") or not (rec["lens_size"] is Vector3):
			rec["lens_size"] = Vector3(0.12, 0.16, 0.12)
		if not rec.has("halo_radius"):
			rec["halo_radius"] = 0.34
		if not rec.has("color") or not (rec["color"] is Color):
			rec["color"] = Color(1.0, 0.78, 0.48, 1.0)
		if not rec.has("source"):
			rec["source"] = "fixture"
		if not rec.has("vfx_anchor_id"):
			rec["vfx_anchor_id"] = ""
		_sockets[key] = rec
		owner_sockets.append(key)
		_index_socket(rec, owner.global_transform)
		added += 1
	if added > 0:
		_queue_refresh()
	return added


## Binds building entrance, shopfront window, and interior warm spill lights strictly
## to an in-tree building owner Node3D (never spawns unowned floating district lights).
func register_building_entrance_lights(
	owner: Node3D,
	entry_id: String,
	placement_id: String,
	placement: Transform3D,
	entrances: Array[Dictionary],
	area: String = "city"
) -> int:
	if entrances.is_empty() or not is_instance_valid(owner) or not owner.is_inside_tree() or not placement.is_finite():
		_rejected_registrations += 1
		return 0
	var normalized: Array[Dictionary] = []
	for idx in range(entrances.size()):
		var raw: Dictionary = entrances[idx]
		var pos_v: Variant = raw.get("position", Vector3.INF)
		if not (pos_v is Vector3) or not (pos_v as Vector3).is_finite():
			_rejected_registrations += 1
			continue
		var kind_in := str(raw.get("kind", "interior_spill")).strip_edges().to_lower()
		var role_in := classify_hierarchy_role(kind_in, str(raw.get("hierarchy_role", raw.get("role", ""))))
		var role_cfg: Dictionary = HIERARCHY_POLICY[role_in]
		var default_energy := 1.65 if role_in == "shopfront_window" else (1.25 if role_in == "interior_spill" else 2.05)
		var default_radius := 9.0 if role_in == "shopfront_window" else (7.5 if role_in == "interior_spill" else 11.5)
		var default_color := Color(1.0, 0.69, 0.28, 1.0) if role_in == "shopfront_window" else Color(1.0, 0.62, 0.22, 1.0)
		var sock_id := str(raw.get("id", "%s_%02d" % [role_in, idx])).strip_edges()
		if sock_id.is_empty():
			_rejected_registrations += 1
			continue
		normalized.append({
			"id": sock_id,
			"position": pos_v as Vector3,
			"halo_position": raw.get("halo_position", pos_v as Vector3),
			"color": raw.get("color", default_color),
			"radius": clampf(float(raw.get("radius", default_radius)), 0.5, float(role_cfg["range_cap_m"])),
			"energy": clampf(float(raw.get("energy", default_energy)), 0.05, 6.0),
			"lens_size": raw.get("lens_size", Vector3(0.24, 0.18, 0.08)),
			"halo_radius": clampf(float(raw.get("halo_radius", 0.46)), 0.10, 0.85),
			"kind": kind_in,
			"hierarchy_role": role_in,
			"cast_shadow": bool(raw.get("cast_shadow", role_cfg["shadow_eligible"])),
			"source": "building_entrance",
			"vfx_anchor_id": str(raw.get("vfx_anchor_id", "")),
		})
	if normalized.is_empty():
		return 0
	return register_fixture(owner, entry_id, placement_id, placement, normalized, area)


func invalidate_owner(owner: Node3D) -> void:
	var owned: Array = _owners.get(owner.get_instance_id(), [])
	for key: String in owned:
		var rec: Dictionary = _sockets[key]
		_unindex_socket(rec)
		_index_socket(rec, owner.global_transform)
	if not owned.is_empty():
		_queue_refresh()


func _remove_owner(owner_id: int) -> void:
	for key: String in _owners.get(owner_id, []):
		_unindex_socket(_sockets[key])
		_sockets.erase(key)
		_shadow_keys.erase(key)
	_owners.erase(owner_id)
	_queue_refresh()


func _index_socket(socket: Dictionary, owner_transform: Transform3D) -> void:
	var placement: Transform3D = owner_transform * (socket["placement"] as Transform3D)
	var world_pos: Vector3 = placement * (socket["position"] as Vector3)
	var halo_pos: Vector3 = placement * (socket["halo_position"] as Vector3)
	socket["world_transform"] = Transform3D(placement.basis, world_pos)
	socket["world_halo_pos"] = halo_pos
	var scales := placement.basis.get_scale().abs()
	socket["max_scale"] = maxf(scales.x, maxf(scales.y, scales.z))
	var cell := _cell(world_pos)
	socket["cell"] = cell
	if not _cells.has(cell):
		_cells[cell] = {}
	_cells[cell][socket["key"]] = socket


func _unindex_socket(socket: Dictionary) -> void:
	var cell: Vector2i = socket["cell"]
	var bucket: Dictionary = _cells[cell]
	bucket.erase(socket["key"])
	if bucket.is_empty():
		_cells.erase(cell)


func _cell(position_m: Vector3) -> Vector2i:
	return Vector2i(floori(position_m.x / CELL_M), floori(position_m.z / CELL_M))


func _queue_refresh() -> void:
	_dirty = true
	if not _deferred_refresh and _last_viewer.is_finite():
		_deferred_refresh = true
		call_deferred("_refresh_after_streaming")


func _refresh_after_streaming() -> void:
	_deferred_refresh = false
	if _dirty and _last_viewer.is_finite() and is_inside_tree():
		_refresh(_last_viewer)


static func compute_condition_profile(sun_elevation_deg: float, weather_context: Dictionary = {}) -> Dictionary:
	var explicit_cond: String = str(weather_context.get("condition_id", "")).strip_edges().to_lower()
	if explicit_cond == "overcast_rain":
		var raw_rain_check: float = float(weather_context.get("rain_intensity_01", weather_context.get("rain_intensity", 0.78)))
		explicit_cond = "rain" if raw_rain_check >= 0.25 else "overcast"
	var weather_id: String = str(weather_context.get("weather_id", weather_context.get("everyday_weather", "clear"))).strip_edges().to_lower()
	var rain_01: float = clampf(float(weather_context.get("rain_intensity_01", weather_context.get("rain_intensity", 0.85 if weather_id in ["rain", "storm"] else 0.0))), 0.0, 1.0)
	var wetness_01: float = clampf(float(weather_context.get("wetness_01", weather_context.get("wetness", weather_context.get("wet_gloss_01", rain_01)))), 0.0, 1.0)
	var overcast_01: float = clampf(float(weather_context.get("sky_overcast_01", weather_context.get("cloud_cover", 0.78 if weather_id == "overcast" else (0.88 if weather_id in ["rain", "storm"] else 0.14)))), 0.0, 1.0)
	var fog_density: float = maxf(0.0, float(weather_context.get("fog_density", weather_context.get("volumetric_fog_density", 0.002))))
	var solar_power: float = Solar.fixture_power(sun_elevation_deg)

	var condition_id := explicit_cond
	if condition_id not in CONDITION_IDS:
		if rain_01 >= 0.25 or weather_id in ["rain", "storm"]:
			condition_id = "rain"
		elif sun_elevation_deg <= Solar.FIXTURE_TWILIGHT_END_DEG:
			condition_id = "night"
		elif sun_elevation_deg < Solar.FIXTURE_TWILIGHT_START_DEG:
			condition_id = "dusk"
		elif overcast_01 >= 0.55 or weather_id == "overcast":
			condition_id = "overcast"
		elif sun_elevation_deg < 24.0:
			condition_id = "dawn_clear"
		else:
			condition_id = "noon_clear"

	var exterior_power: float = solar_power
	var lantern_emissive: float = solar_power
	var window_emissive: float = 0.06
	var shopfront_emissive: float = 0.10
	var warm_tint := Color(1.0, 0.88, 0.70, 1.0)

	match condition_id:
		"dawn_clear":
			exterior_power = solar_power
			lantern_emissive = solar_power
			window_emissive = lerpf(0.10, 0.55, solar_power)
			shopfront_emissive = lerpf(0.14, 0.62, solar_power)
			warm_tint = Color(1.0, 0.84, 0.62, 1.0)
		"noon_clear":
			exterior_power = solar_power
			lantern_emissive = solar_power
			window_emissive = 0.06
			shopfront_emissive = 0.10
			warm_tint = Color(0.95, 0.90, 0.82, 1.0)
		"overcast":
			# Shadows-of-Doubt style warm shopfront/window contrast even in overcast daytime
			var overcast_floor: float = clampf(0.18 + 0.14 * overcast_01, 0.18, 0.32)
			exterior_power = maxf(solar_power, overcast_floor)
			lantern_emissive = maxf(solar_power, overcast_floor)
			window_emissive = maxf(solar_power, 0.38)
			shopfront_emissive = maxf(solar_power, 0.56)
			warm_tint = Color(1.0, 0.80, 0.54, 1.0)
		"rain":
			var rain_floor: float = clampf(0.58 + 0.24 * rain_01, 0.58, 0.82)
			exterior_power = maxf(solar_power, rain_floor)
			lantern_emissive = maxf(solar_power, clampf(rain_floor + 0.06, 0.64, 0.88))
			window_emissive = maxf(solar_power, 0.66)
			shopfront_emissive = maxf(solar_power, 0.82)
			warm_tint = Color(1.0, 0.77, 0.48, 1.0)
		"dusk":
			exterior_power = clampf(solar_power, 0.0, 1.0)
			if explicit_cond == "dusk" and exterior_power < 0.50:
				exterior_power = 0.68
			lantern_emissive = clampf(maxf(exterior_power, 0.62 if explicit_cond == "dusk" else exterior_power), 0.0, 1.0)
			window_emissive = clampf(lerpf(0.55, 0.92, exterior_power), 0.55, 0.92)
			shopfront_emissive = clampf(lerpf(0.68, 0.96, exterior_power), 0.68, 0.96)
			warm_tint = Color(1.0, 0.75, 0.46, 1.0)
		"night":
			exterior_power = 1.0
			lantern_emissive = 1.0
			window_emissive = 1.0
			shopfront_emissive = 1.0
			warm_tint = Color(1.0, 0.74, 0.44, 1.0)

	# Weather/time-scaled volumetric fog scatter in [0.65, 1.10] when lamps are active;
	# strictly 0.0 when exterior lamps are off in clear daylight (zero daytime fog bloom).
	var vol_fog_energy: float = 0.0
	if exterior_power > 0.001:
		var fog_norm: float = clampf((fog_density - 0.0018) / 0.0085, 0.0, 1.0)
		var moisture_t: float = clampf(rain_01 * 0.65 + wetness_01 * 0.15 + fog_norm * 0.35 + overcast_01 * 0.12, 0.0, 1.0)
		var night_t: float = clampf(solar_power, 0.0, 1.0)
		if condition_id == "night":
			night_t = 1.0
		elif condition_id == "dusk":
			night_t = maxf(night_t, 0.55)
		vol_fog_energy = clampf(
			VOLUMETRIC_FOG_ENERGY_MIN + 0.23 * night_t + 0.22 * moisture_t,
			VOLUMETRIC_FOG_ENERGY_MIN,
			VOLUMETRIC_FOG_ENERGY_MAX
		)

	return {
		"condition_id": condition_id,
		"weather_id": weather_id,
		"exterior_lamp_power_01": exterior_power,
		"volumetric_fog_energy": vol_fog_energy,
		"emissive_response": {
			"lantern_01": lantern_emissive,
			"window_01": window_emissive,
			"shopfront_01": shopfront_emissive,
			"warm_tint": warm_tint,
		},
	}


func set_weather_context(weather_context: Dictionary) -> Dictionary:
	_weather_context = weather_context.duplicate(true)
	var sun_deg: float = float(weather_context.get("sun_elevation_deg", _solar_elevation_deg))
	var viewer: Vector3 = _last_viewer if _last_viewer.is_finite() else Vector3.ZERO
	update_viewer(viewer, _tier, sun_deg, _weather_context)
	return get_stats()


func apply_condition(condition_id: String, viewer: Vector3 = Vector3.INF, quality_tier: String = "") -> Dictionary:
	var key := condition_id.strip_edges().to_lower()
	if key == "overcast_rain":
		key = "rain"
	if not CONDITION_DEFAULTS.has(key):
		key = "noon_clear"
	var cfg: Dictionary = (CONDITION_DEFAULTS[key] as Dictionary).duplicate(true)
	cfg["condition_id"] = key
	var target_tier: String = quality_tier if not quality_tier.strip_edges().is_empty() else _tier
	var target_viewer: Vector3 = viewer if viewer.is_finite() else (_last_viewer if _last_viewer.is_finite() else Vector3.ZERO)
	update_viewer(target_viewer, target_tier, float(cfg["sun_elevation_deg"]), cfg)
	return get_stats()


func update_viewer(
	viewer: Vector3,
	quality_tier: String,
	sun_elevation_deg: float,
	weather_context: Dictionary = {}
) -> void:
	if not viewer.is_finite() or not is_finite(sun_elevation_deg):
		return
	var normalized_tier := quality_tier.capitalize()
	if not TIER_POLICY.has(normalized_tier):
		normalized_tier = "High"
	if not weather_context.is_empty():
		_weather_context = weather_context.duplicate(true)
	else:
		# Explicit sun-only calls keep existing weather unless none set; preserve default clear
		_weather_context.erase("condition_id")
	var profile: Dictionary = compute_condition_profile(sun_elevation_deg, _weather_context)
	var tier_changed := _tier != normalized_tier
	var next_power: float = float(profile["exterior_lamp_power_01"])
	var next_fog_energy: float = float(profile["volumetric_fog_energy"])
	var next_condition: String = str(profile["condition_id"])
	var next_emissive: Dictionary = profile["emissive_response"] as Dictionary

	var power_changed := absf(next_power - _fixture_power) >= 0.01 or (
		next_power != _fixture_power and next_power in [0.0, 1.0]
	)
	var fog_changed := absf(next_fog_energy - _volumetric_fog_energy) >= 0.01
	var condition_changed := next_condition != _condition_id
	var emissive_changed := (
		absf(float(next_emissive["lantern_01"]) - float(_emissive_response.get("lantern_01", 0.0))) >= 0.01
		or absf(float(next_emissive["window_01"]) - float(_emissive_response.get("window_01", 0.0))) >= 0.01
		or absf(float(next_emissive["shopfront_01"]) - float(_emissive_response.get("shopfront_01", 0.0))) >= 0.01
	)

	_solar_elevation_deg = sun_elevation_deg
	_condition_id = next_condition
	_volumetric_fog_energy = next_fog_energy
	if tier_changed:
		_tier = normalized_tier
		_policy = TIER_POLICY[_tier]
		while _omnis.size() > int(_policy["omni_cap"]):
			_omnis.pop_back().free()
		var fv_cap: int = _fog_volume_cap_for_tier(_tier)
		while _fog_volumes.size() > fv_cap:
			_fog_volumes.pop_back().free()
		if int(_policy["shadow_cap"]) == 0:
			_shadow_keys.clear()
	if power_changed or emissive_changed or condition_changed:
		_fixture_power = next_power
		_emissive_response = next_emissive.duplicate(true)
		for rec: Dictionary in _materials.values():
			_apply_material_power(rec)
	var moved := not _last_viewer.is_finite() or _last_viewer.distance_squared_to(viewer) > RESELECT_DISTANCE_M * RESELECT_DISTANCE_M
	if _dirty or tier_changed or power_changed or fog_changed or condition_changed or (moved and (_fixture_power > 0.0 or not _pooled_focal_lights.is_empty())):
		_refresh(viewer)
	elif moved:
		_last_viewer = viewer


func _is_shadow_eligible(rec: Dictionary) -> bool:
	if rec.has("cast_shadow"):
		return bool(rec["cast_shadow"])
	var role: String = str(rec.get("hierarchy_role", classify_hierarchy_role(str(rec.get("kind", "fixture")))))
	var role_cfg: Dictionary = HIERARCHY_POLICY.get(role, HIERARCHY_POLICY["primary_street"])
	if not bool(role_cfg.get("shadow_eligible", true)):
		return false
	var kind: String = str(rec.get("kind", "fixture")).strip_edges().to_lower()
	return kind in SHADOW_ELIGIBLE_KINDS


func _select_shadow_casters(omni_entries: Array[Dictionary], viewer: Vector3 = Vector3.INF) -> Dictionary:
	var shadow_cap: int = int(_policy.get("shadow_cap", 0))
	var shadow_distance: float = float(_policy.get("shadow_distance", 0.0))
	var omni_distance: float = float(_policy.get("omni_distance", 42.0))
	if shadow_cap <= 0:
		return {}
	var has_exterior_cands: bool = shadow_distance > 0.0 and _fixture_power > 0.001 and not omni_entries.is_empty()
	var has_focal_cands: bool = viewer.is_finite() and not _pooled_focal_lights.is_empty()
	if not has_exterior_cands and not has_focal_cands:
		return {}

	var eligible: Array[Dictionary] = []
	if has_exterior_cands:
		for item: Dictionary in omni_entries:
			var rec: Dictionary = item["socket"]
			if not _is_shadow_eligible(rec):
				continue
			var owner_node: Node3D = rec.get("owner") as Node3D
			if not is_instance_valid(owner_node) or not owner_node.is_inside_tree():
				continue
			var key: String = str(rec["key"])
			var dist: float = float(item["distance"])
			var was_shadow: bool = _shadow_keys.has(key)
			var max_dist: float = minf(omni_distance, shadow_distance + (SHADOW_HYSTERESIS_M if was_shadow else 0.0))
			if dist > max_dist:
				continue
			var role: String = str(rec.get("hierarchy_role", "primary_street"))
			var role_cfg: Dictionary = HIERARCHY_POLICY.get(role, HIERARCHY_POLICY["primary_street"])
			var role_bias_m: float = float(role_cfg.get("shadow_priority_bias_m", 0.0))
			var effective_dist: float = (maxf(0.0, dist - SHADOW_HYSTERESIS_M) if was_shadow else dist) + role_bias_m
			eligible.append({
				"key": key,
				"order_key": str(rec["order_key"]),
				"distance": dist,
				"effective_dist": effective_dist,
				"was_shadow": was_shadow,
				"position": (rec["world_transform"] as Transform3D).origin,
				"placement_group": "%d/%s" % [owner_node.get_instance_id(), str(rec["placement_id"])],
			})

	if has_focal_cands:
		for frec: Dictionary in _pooled_focal_lights.values():
			var fl: Light3D = frec.get("light") as Light3D
			if fl == null or not is_instance_valid(fl) or not fl.is_inside_tree() or not fl.is_visible_in_tree():
				continue
			if fl.light_energy <= 0.001:
				continue
			var pos: Vector3 = fl.global_position
			if not pos.is_finite():
				continue
			var fkey: String = str(frec["key"])
			var dist: float = viewer.distance_to(pos)
			var was_shadow: bool = _shadow_keys.has(fkey)
			var range_m: float = float(frec.get("shadow_range_m", FOCAL_DEFAULT_SHADOW_RANGE_M))
			if range_m <= 0.0:
				range_m = shadow_distance
			if range_m <= 0.0:
				continue
			var max_dist: float = range_m + (SHADOW_HYSTERESIS_M if was_shadow else 0.0)
			if dist > max_dist:
				continue
			var prio_bias_m: float = float(int(frec.get("priority", 0))) * FOCAL_PRIORITY_BIAS_PER_LEVEL_M
			var effective_dist: float = (maxf(0.0, dist - SHADOW_HYSTERESIS_M) if was_shadow else dist) + prio_bias_m
			eligible.append({
				"key": fkey,
				"order_key": str(frec["order_key"]),
				"distance": dist,
				"effective_dist": effective_dist,
				"was_shadow": was_shadow,
				"position": pos,
				"placement_group": "focal/%d" % int(frec["id"]),
			})

	eligible.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if not is_equal_approx(float(a["effective_dist"]), float(b["effective_dist"])):
			return float(a["effective_dist"]) < float(b["effective_dist"])
		if bool(a["was_shadow"]) != bool(b["was_shadow"]):
			return bool(a["was_shadow"])
		return str(a["order_key"]) < str(b["order_key"])
	)

	var selected: Dictionary = {}
	var selected_positions_by_group: Dictionary = {}
	var selected_world_positions: Array[Vector3] = []
	var group_dedup_sq: float = SAME_PLACEMENT_SHADOW_DEDUP_M * SAME_PLACEMENT_SHADOW_DEDUP_M
	var world_dedup_sq: float = WORLD_SHADOW_DEDUP_M * WORLD_SHADOW_DEDUP_M
	for cand: Dictionary in eligible:
		if selected.size() >= shadow_cap:
			break
		var cand_key: String = str(cand["key"])
		if selected.has(cand_key):
			continue
		var group_id: String = str(cand["placement_group"])
		var pos: Vector3 = cand["position"]
		var too_close: bool = false
		if selected_positions_by_group.has(group_id):
			for prev_pos: Vector3 in selected_positions_by_group[group_id]:
				if pos.distance_squared_to(prev_pos) < group_dedup_sq:
					too_close = true
					break
		if not too_close:
			for prev_world: Vector3 in selected_world_positions:
				if pos.distance_squared_to(prev_world) < world_dedup_sq:
					too_close = true
					break
		if too_close:
			continue
		selected[cand_key] = true
		selected_world_positions.append(pos)
		if not selected_positions_by_group.has(group_id):
			selected_positions_by_group[group_id] = []
		selected_positions_by_group[group_id].append(pos)
	return selected


func _purge_stale_owners() -> void:
	var stale_ids: Array[int] = []
	for owner_id: Variant in _owners.keys():
		var keys: Array = _owners[owner_id]
		var invalid := false
		for k: Variant in keys:
			var rec: Dictionary = _sockets.get(str(k), {})
			var owner_n: Variant = rec.get("owner", null)
			if owner_n == null or not is_instance_valid(owner_n) or not (owner_n as Node3D).is_inside_tree():
				invalid = true
				break
		if invalid:
			stale_ids.append(int(owner_id))
	for sid: int in stale_ids:
		_remove_owner(sid)
	var stale_focal_ids: Array[int] = []
	for fid: Variant in _pooled_focal_lights.keys():
		var frec: Dictionary = _pooled_focal_lights[fid] as Dictionary
		var fl: Variant = frec.get("light", null)
		if fl == null or not is_instance_valid(fl):
			stale_focal_ids.append(int(fid))
	for sfid: int in stale_focal_ids:
		_remove_pooled_focal_light(sfid)


func _refresh(viewer: Vector3) -> void:
	_last_viewer = viewer
	_dirty = false
	_selection_updates += 1
	_purge_stale_owners()
	_active.clear()
	var omni_count := 0
	var fog_vol_count := 0
	var fog_vol_cap := _fog_volume_cap_for_tier(_tier)
	var peeper := SeedWorldgenConfig.get_section("lighting_peeper")
	var ext_shadow_bias: float = float(peeper.get("exterior_fixture_shadow_bias", 0.035))
	var ext_shadow_normal_bias: float = float(peeper.get("exterior_fixture_shadow_normal_bias", 0.75))
	var ext_shadow_blur: float = float(peeper.get("exterior_fixture_shadow_blur", 0.75))
	var wet_01: float = clampf(float(_weather_context.get("wetness_01", _weather_context.get("wetness", 0.0))), 0.0, 1.0)
	var rain_01: float = clampf(float(_weather_context.get("rain_intensity_01", _weather_context.get("rain_intensity", 0.0))), 0.0, 1.0)
	var next_shadow_keys: Dictionary = {}
	var omni_entries: Array[Dictionary] = []
	var omni_by_index: Dictionary = {}
	var candidates: Array[Dictionary] = []
	var capped_count: int = 0
	var visual_distance: float = _policy["visual_distance"]
	var omni_distance: float = _policy["omni_distance"]
	var shadow_distance: float = float(_policy.get("shadow_distance", 0.0))
	if _fixture_power > 0.0 and not _sockets.is_empty():
		candidates = _nearby_sockets(viewer, visual_distance)
		if not candidates.is_empty():
			_ensure_visual_buffers()
		capped_count = mini(candidates.size(), int(_policy["visual_cap"]))
		for index in capped_count:
			var candidate: Dictionary = candidates[index]
			var rec: Dictionary = candidate["socket"]
			var distance := sqrt(float(candidate["distance_sq"]))
			if distance < omni_distance and float(rec["energy"]) > 0.0 and omni_entries.size() < int(_policy["omni_cap"]):
				var entry := {"socket": rec, "distance": distance, "visual_index": index}
				omni_entries.append(entry)
				omni_by_index[index] = entry

	next_shadow_keys = _select_shadow_casters(omni_entries, viewer)
	if not _same_key_set(next_shadow_keys, _shadow_keys):
		_shadow_swaps += 1

	if capped_count > 0:
		var local_inverse := global_transform.affine_inverse()
		for index in capped_count:
			var candidate: Dictionary = candidates[index]
			var rec: Dictionary = candidate["socket"]
			var distance := sqrt(float(candidate["distance_sq"]))
			var world_transform: Transform3D = rec["world_transform"]
			var strength := _fixture_power * (1.0 - smoothstep(visual_distance * 0.72, visual_distance, distance))
			var lens_size: Vector3 = rec["lens_size"]
			var lens_transform := local_inverse * world_transform
			lens_transform.basis = lens_transform.basis.scaled_local(lens_size * 0.90)
			_lenses.multimesh.set_instance_transform(index, lens_transform)
			var halo_radius := float(rec["halo_radius"]) * float(rec["max_scale"])
			var halo_local: Vector3 = local_inverse * (rec["world_halo_pos"] as Vector3)
			var halo_transform := Transform3D(Basis.from_scale(Vector3.ONE * halo_radius * 2.0), halo_local)
			_halos.multimesh.set_instance_transform(index, halo_transform)
			var tint: Color = rec["color"]
			var linear_tint := tint.srgb_to_linear()
			var data := Color(linear_tint.r, linear_tint.g, linear_tint.b, strength)
			_lenses.multimesh.set_instance_custom_data(index, data)
			_halos.multimesh.set_instance_custom_data(index, data)

			var native: bool = omni_by_index.has(index)
			var casts_shadow: bool = false
			var role: String = str(rec.get("hierarchy_role", "primary_street"))
			var role_cfg: Dictionary = HIERARCHY_POLICY.get(role, HIERARCHY_POLICY["primary_street"])
			if native:
				var light := _ensure_omni(omni_count)
				casts_shadow = next_shadow_keys.has(str(rec["key"]))
				var role_resp_key: String = str(role_cfg.get("response_key", "lantern_01"))
				var role_power: float = float(_emissive_response.get(role_resp_key, _fixture_power)) if role in ["shopfront_window", "interior_spill"] else _fixture_power
				var role_energy_scale: float = float(role_cfg.get("energy_scale", 1.0))
				var role_range_cap: float = float(role_cfg.get("range_cap_m", 26.0))
				light.global_position = world_transform.origin
				light.light_color = tint
				light.omni_range = clampf(float(rec["radius"]) * float(rec["max_scale"]), 0.25, role_range_cap)
				light.light_energy = float(rec["energy"]) * role_energy_scale * role_power * (1.0 - smoothstep(omni_distance * 0.76, omni_distance, distance))
				light.light_volumetric_fog_energy = _volumetric_fog_energy
				light.shadow_enabled = casts_shadow
				light.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
				light.shadow_bias = ext_shadow_bias
				light.shadow_normal_bias = ext_shadow_normal_bias
				light.shadow_blur = ext_shadow_blur
				light.distance_fade_enabled = true
				light.distance_fade_begin = omni_distance * 0.72
				light.distance_fade_shadow = maxf(2.0, shadow_distance * 0.85)
				light.distance_fade_length = maxf(4.0, omni_distance * 0.28)
				light.set_meta("fixture_socket_id", rec["id"])
				light.set_meta("fixture_socket_key", rec["key"])
				light.set_meta("fixture_entry_id", rec["entry_id"])
				light.set_meta("fixture_placement_id", rec["placement_id"])
				light.set_meta("fixture_hierarchy_role", role)
				light.set_meta("fixture_owner_id", int(rec.get("owner_instance_id", 0)))
				light.show()
				omni_count += 1
				# PEEPER P0.4/P2.1: Pooled hero streetlamp/harbor ellipsoid FogVolume around primary fixtures
				var is_hero_fog_candidate: bool = (
					fog_vol_cap > 0
					and fog_vol_count < fog_vol_cap
					and _volumetric_fog_energy > 0.01
					and (casts_shadow or role == "primary_street")
				)
				if is_hero_fog_candidate:
					var fv := _ensure_fog_volume(fog_vol_count)
					var kind_str: String = str(rec.get("kind", "fixture"))
					var pool_radius_m: float = 7.0 if kind_str == "harbor_beacon" else clampf(float(rec["radius"]) * 0.55, 4.5, 6.5)
					fv.global_position = world_transform.origin
					fv.size = Vector3(pool_radius_m * 2.0, pool_radius_m * 1.55, pool_radius_m * 2.0)
					var fm: FogMaterial = fv.material as FogMaterial
					if fm != null:
						var wet_haze: float = clampf(maxf(rain_01, wet_01 * 0.85), 0.0, 1.0)
						fm.density = lerpf(0.012, 0.028, wet_haze) * _fixture_power
						fm.albedo = Color(0.96, 0.86, 0.70, 1.0).lerp(tint, 0.35)
						fm.edge_fade = 0.65
					fv.set_meta("fixture_socket_key", rec["key"])
					fv.show()
					fog_vol_count += 1

			_active.append({
				"entry_id": rec["entry_id"],
				"placement_id": rec["placement_id"],
				"socket_id": rec["id"],
				"socket_key": rec["key"],
				"area": rec["area"],
				"kind": rec["kind"],
				"hierarchy_role": role,
				"source": rec["source"],
				"vfx_anchor_id": rec["vfx_anchor_id"],
				"position": _vector_data(world_transform.origin),
				"halo_position": _vector_data(rec["world_halo_pos"]),
				"strength_01": strength,
				"active_omni": native,
				"casts_shadow": casts_shadow,
				"volumetric_fog_energy": _volumetric_fog_energy if native else 0.0,
			})
	_shadow_keys = next_shadow_keys
	for frec: Dictionary in _pooled_focal_lights.values():
		var fl: Light3D = frec.get("light") as Light3D
		if fl == null or not is_instance_valid(fl):
			continue
		var fkey: String = str(frec["key"])
		fl.shadow_enabled = fl.is_inside_tree() and fl.is_visible_in_tree() and next_shadow_keys.has(fkey)
	for index in range(omni_count, _omnis.size()):
		_omnis[index].hide()
		_omnis[index].light_energy = 0.0
		_omnis[index].shadow_enabled = false
		_omnis[index].light_volumetric_fog_energy = 0.0
		_omnis[index].set_meta("fixture_socket_key", "")
		_omnis[index].set_meta("fixture_hierarchy_role", "")
	for fidx in range(fog_vol_count, _fog_volumes.size()):
		_fog_volumes[fidx].hide()
		var fmat: FogMaterial = _fog_volumes[fidx].material as FogMaterial
		if fmat != null:
			fmat.density = 0.0
		_fog_volumes[fidx].set_meta("fixture_socket_key", "")
	if _lenses != null:
		_lenses.multimesh.visible_instance_count = _active.size()
		_halos.multimesh.visible_instance_count = _active.size()


func _nearby_sockets(viewer: Vector3, distance_m: float) -> Array[Dictionary]:
	var min_cell := _cell(viewer - Vector3(distance_m, 0.0, distance_m))
	var max_cell := _cell(viewer + Vector3(distance_m, 0.0, distance_m))
	var candidates: Array[Dictionary] = []
	var distance_sq_max := distance_m * distance_m
	for z in range(min_cell.y, max_cell.y + 1):
		for x in range(min_cell.x, max_cell.x + 1):
			var bucket: Dictionary = _cells.get(Vector2i(x, z), {})
			for rec: Dictionary in bucket.values():
				var world_transform: Transform3D = rec["world_transform"]
				var distance_sq := viewer.distance_squared_to(world_transform.origin)
				var owner: Node3D = rec["owner"]
				if distance_sq < distance_sq_max and owner.is_visible_in_tree():
					candidates.append({"socket": rec, "distance_sq": distance_sq})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if a["distance_sq"] != b["distance_sq"]:
			return a["distance_sq"] < b["distance_sq"]
		return a["socket"]["order_key"] < b["socket"]["order_key"]
	)
	return candidates


func _fog_volume_cap_for_tier(tier_name: String) -> int:
	var peeper := SeedWorldgenConfig.get_section("lighting_peeper")
	var ov_map: Dictionary = peeper.get("tier_overrides", {}) as Dictionary if (peeper.get("tier_overrides", null) is Dictionary) else {}
	var ov: Dictionary = ov_map.get(tier_name, {}) as Dictionary if (ov_map.get(tier_name, null) is Dictionary) else {}
	if not bool(ov.get("volumetric_fog_enabled", tier_name != "Low")):
		return 0
	match tier_name:
		"Ultra":
			return 4
		"High":
			return 3
		"Medium":
			return 2
		_:
			return 0


func _ensure_fog_volume(index: int) -> FogVolume:
	if index == _fog_volumes.size():
		var fv := FogVolume.new()
		fv.name = "HeroFixtureFogVolume_%02d" % index
		fv.shape = RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID
		fv.size = Vector3(11.0, 8.5, 11.0)
		var fm := FogMaterial.new()
		fm.density = 0.0
		fm.albedo = Color(0.96, 0.86, 0.70, 1.0)
		fm.edge_fade = 0.65
		fv.material = fm
		fv.hide()
		add_child(fv)
		_fog_volumes.append(fv)
	return _fog_volumes[index]


func _ensure_omni(index: int) -> OmniLight3D:
	if index == _omnis.size():
		var peeper := SeedWorldgenConfig.get_section("lighting_peeper")
		var light := OmniLight3D.new()
		light.name = "FixtureLight_%02d" % index
		light.shadow_enabled = false
		light.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
		light.shadow_bias = float(peeper.get("exterior_fixture_shadow_bias", 0.035))
		light.shadow_normal_bias = float(peeper.get("exterior_fixture_shadow_normal_bias", 0.75))
		light.shadow_blur = float(peeper.get("exterior_fixture_shadow_blur", 0.75))
		light.light_bake_mode = Light3D.BAKE_DISABLED
		light.light_volumetric_fog_energy = _volumetric_fog_energy
		light.light_specular = 0.40
		light.omni_attenuation = 1.40
		add_child(light)
		_omnis.append(light)
	return _omnis[index]


func _ensure_visual_buffers() -> void:
	if _lenses == null:
		_lenses = _create_visual_batch("FixtureLenses", BoxMesh.new(), LENS_SHADER)
		_halos = _create_visual_batch("FixtureHalos", QuadMesh.new(), HALO_SHADER)


func _create_visual_batch(label: String, mesh: PrimitiveMesh, shader_code: String) -> MultiMeshInstance3D:
	var shader := Shader.new()
	shader.code = shader_code
	var material := ShaderMaterial.new()
	material.shader = shader
	mesh.material = material
	var buffer := MultiMesh.new()
	buffer.transform_format = MultiMesh.TRANSFORM_3D
	buffer.use_custom_data = true
	buffer.mesh = mesh
	buffer.instance_count = MAX_VISUALS
	buffer.visible_instance_count = 0
	var batch := MultiMeshInstance3D.new()
	batch.name = label
	batch.multimesh = buffer
	batch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	batch.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	add_child(batch)
	return batch


static func _normalize_emissive_role(role: String, source: Material = null) -> String:
	var clean := role.strip_edges().to_lower()
	if clean.is_empty() and source != null:
		clean = str(source.get_meta("emissive_role", source.get_meta("fixture_role", ""))).strip_edges().to_lower()
	match clean:
		"window", "windows", "residential_window":
			return "window"
		"shopfront", "storefront", "shop_window", "tavern_window":
			return "shopfront"
		_:
			return "lantern"


## Keep shared hydrator materials isolated from the time of day in this world.
func fixture_material(source: Material, role: String = "") -> Material:
	if source == null:
		return source
	var resolved_role := _normalize_emissive_role(role, source)
	var key := "%d/%s" % [source.get_instance_id(), resolved_role]
	if _materials.has(key):
		return _materials[key]["material"]
	var energy := baked_emission_energy(source)
	if energy <= 0.0 and not role.is_empty() and source is ShaderMaterial:
		var raw_e: Variant = (source as ShaderMaterial).get_shader_parameter("emissive_strength")
		if raw_e is float or raw_e is int:
			energy = float(raw_e)
	if energy <= 0.0:
		return source
	var dup: Material = source.duplicate(false)
	var rec := {
		"source": source,
		"material": dup,
		"emission": energy,
		"role": resolved_role,
	}
	if dup is BaseMaterial3D:
		rec["base_emission_color"] = (dup as BaseMaterial3D).emission
	_materials[key] = rec
	_apply_material_power(rec)
	return dup


func register_emissive_material(source: Material, role: String = "lantern") -> Material:
	return fixture_material(source, role)


static func baked_emission_energy(source: Material) -> float:
	if source is ShaderMaterial and str(source.get_meta("render_bucket", "")) == "emissive":
		var energy: Variant = source.get_shader_parameter("emissive_strength")
		return float(energy) if energy is float or energy is int else 0.0
	if source is BaseMaterial3D and source.emission_enabled:
		return source.emission_energy_multiplier
	return 0.0


func _apply_material_power(rec: Dictionary) -> void:
	var material: Material = rec["material"]
	var role: String = str(rec.get("role", "lantern"))
	var response_key: String = "%s_01" % role
	var mult: float = float(_emissive_response.get(response_key, _fixture_power))
	var strength: float = float(rec["emission"]) * mult
	if material is ShaderMaterial:
		material.set_shader_parameter("emissive_strength", strength)
	elif material is BaseMaterial3D:
		var bm := material as BaseMaterial3D
		bm.emission_energy_multiplier = strength
		if rec.has("base_emission_color") and role in ["window", "shopfront"]:
			var base_col: Color = rec["base_emission_color"] as Color
			var warm_tint: Color = _emissive_response.get("warm_tint", Color(1.0, 0.84, 0.58, 1.0)) as Color
			bm.emission = base_col.lerp(base_col * warm_tint, clampf(mult, 0.0, 1.0) * 0.45)


func fixture_mesh(source: Mesh, role: String = "") -> Mesh:
	var fixture: Mesh = source
	for surface in source.get_surface_count():
		var original := source.surface_get_material(surface)
		var material := fixture_material(original, role)
		if material != original:
			if fixture == source:
				fixture = source.duplicate(false)
			fixture.surface_set_material(surface, material)
	return fixture


func get_shadow_caster_keys() -> Array[String]:
	var keys: Array[String] = []
	for k: Variant in _shadow_keys.keys():
		keys.append(str(k))
	keys.sort()
	return keys


func get_emissive_response() -> Dictionary:
	return _emissive_response.duplicate(true)


func get_volumetric_fog_energy() -> float:
	return _volumetric_fog_energy


func audit_fixture_bindings() -> Dictionary:
	_refresh_after_streaming()
	var seen_shadow_keys: Dictionary = {}
	var shadow_positions_by_group: Dictionary = {}
	var shadow_world_positions: Array[Vector3] = []
	var group_dedup_sq: float = SAME_PLACEMENT_SHADOW_DEDUP_M * SAME_PLACEMENT_SHADOW_DEDUP_M
	var world_dedup_sq: float = WORLD_SHADOW_DEDUP_M * WORLD_SHADOW_DEDUP_M

	var registered_by_role: Dictionary = {}
	var active_by_role: Dictionary = {}
	for r: String in LIGHT_HIERARCHY_ROLES:
		registered_by_role[r] = 0
		active_by_role[r] = 0
	for rec: Dictionary in _sockets.values():
		var rname: String = str(rec.get("hierarchy_role", "primary_street"))
		registered_by_role[rname] = int(registered_by_role.get(rname, 0)) + 1

	var active_omni := 0
	var active_shadow := 0
	var duplicate_shadow_lights := 0
	var unmatched_fixtures := 0
	var orphan_lights := 0
	var violations: Array[String] = []

	for child: Node in get_children():
		if not (child is OmniLight3D):
			continue
		var light := child as OmniLight3D
		if not light.visible:
			continue
		active_omni += 1
		var skey: String = str(light.get_meta("fixture_socket_key", "")).strip_edges()
		if skey.is_empty():
			orphan_lights += 1
			unmatched_fixtures += 1
			violations.append("orphan_visible_omni:%s" % light.name)
			continue
		if not _sockets.has(skey):
			unmatched_fixtures += 1
			violations.append("unmatched_socket_key:%s" % skey)
			continue
		var rec: Dictionary = _sockets[skey]
		var owner_n: Variant = rec.get("owner", null)
		if owner_n == null or not is_instance_valid(owner_n) or not (owner_n as Node3D).is_inside_tree() or not (owner_n as Node3D).is_visible_in_tree():
			unmatched_fixtures += 1
			violations.append("stale_or_hidden_owner:%s" % skey)
			continue
		var rname: String = str(rec.get("hierarchy_role", "primary_street"))
		active_by_role[rname] = int(active_by_role.get(rname, 0)) + 1
		if light.shadow_enabled:
			active_shadow += 1
			var pos: Vector3 = light.global_position
			var group_id: String = "%d/%s" % [(owner_n as Node3D).get_instance_id(), str(rec.get("placement_id", ""))]
			var is_dup := false
			if seen_shadow_keys.has(skey):
				is_dup = true
				violations.append("duplicate_shadow_key:%s" % skey)
			else:
				if shadow_positions_by_group.has(group_id):
					for prev_g: Vector3 in shadow_positions_by_group[group_id]:
						if pos.distance_squared_to(prev_g) < group_dedup_sq:
							is_dup = true
							violations.append("duplicate_shadow_same_placement:%s" % group_id)
							break
				if not is_dup:
					for prev_w: Vector3 in shadow_world_positions:
						if pos.distance_squared_to(prev_w) < world_dedup_sq:
							is_dup = true
							violations.append("duplicate_shadow_world_overlap:%s" % skey)
							break
			if is_dup:
				duplicate_shadow_lights += 1
			else:
				seen_shadow_keys[skey] = true
				shadow_world_positions.append(pos)
				if not shadow_positions_by_group.has(group_id):
					shadow_positions_by_group[group_id] = []
				shadow_positions_by_group[group_id].append(pos)

	var active_focal_shadow := 0
	for frec: Dictionary in _pooled_focal_lights.values():
		var fl: Light3D = frec.get("light") as Light3D
		if fl != null and is_instance_valid(fl) and fl.is_inside_tree() and fl.is_visible_in_tree() and fl.shadow_enabled:
			active_focal_shadow += 1
			active_shadow += 1

	var shadow_cap: int = int(_policy.get("shadow_cap", 0))
	var shadow_budget_ok: bool = active_shadow <= shadow_cap
	if not shadow_budget_ok:
		violations.append("shadow_budget_exceeded:%d>%d" % [active_shadow, shadow_cap])

	var active_fog_vols := 0
	for fv: FogVolume in _fog_volumes:
		if fv != null and is_instance_valid(fv) and fv.visible:
			active_fog_vols += 1
	return {
		"ok": duplicate_shadow_lights == 0 and unmatched_fixtures == 0 and orphan_lights == 0 and shadow_budget_ok,
		"quality_tier": _tier,
		"registered_sockets": _sockets.size(),
		"registered_pooled_focal_lights": _pooled_focal_lights.size(),
		"active_omni_lights": active_omni,
		"active_shadow_lights": active_shadow,
		"active_focal_shadow_lights": active_focal_shadow,
		"active_fog_volumes": active_fog_vols,
		"shadow_cap": shadow_cap,
		"shadow_budget_respected": shadow_budget_ok,
		"duplicate_shadow_lights": duplicate_shadow_lights,
		"unmatched_fixtures": unmatched_fixtures,
		"orphan_lights": orphan_lights,
		"rejected_registrations": _rejected_registrations,
		"hierarchy_registered": registered_by_role,
		"hierarchy_active": active_by_role,
		"violations": violations,
	}


func shutdown() -> Dictionary:
	for light: OmniLight3D in _omnis:
		if light != null and is_instance_valid(light):
			if light.get_parent() != null:
				light.get_parent().remove_child(light)
			light.free()
	_omnis.clear()
	for fv: FogVolume in _fog_volumes:
		if fv != null and is_instance_valid(fv):
			if fv.get_parent() != null:
				fv.get_parent().remove_child(fv)
			fv.free()
	_fog_volumes.clear()
	if _lenses != null and is_instance_valid(_lenses):
		if _lenses.get_parent() != null:
			_lenses.get_parent().remove_child(_lenses)
		_lenses.free()
	_lenses = null
	if _halos != null and is_instance_valid(_halos):
		if _halos.get_parent() != null:
			_halos.get_parent().remove_child(_halos)
		_halos.free()
	_halos = null
	for frec: Dictionary in _pooled_focal_lights.values():
		var fl: Variant = frec.get("light", null)
		if fl is Light3D and is_instance_valid(fl):
			(fl as Light3D).shadow_enabled = false
	_pooled_focal_lights.clear()
	_owners.clear()
	_sockets.clear()
	_cells.clear()
	_materials.clear()
	_active.clear()
	_shadow_keys.clear()
	return {
		"shutdown_complete": true,
		"remaining_children": get_child_count(),
	}


func get_stats() -> Dictionary:
	_refresh_after_streaming()
	var areas: Dictionary = {}
	var kinds: Dictionary = {}
	var sources: Dictionary = {}
	var hierarchy_roles: Dictionary = {}
	for rec: Dictionary in _sockets.values():
		var area: String = rec["area"]
		var kind: String = rec["kind"]
		var source: String = rec["source"]
		var role: String = str(rec.get("hierarchy_role", "primary_street"))
		areas[area] = int(areas.get(area, 0)) + 1
		kinds[kind] = int(kinds.get(kind, 0)) + 1
		sources[source] = int(sources.get(source, 0)) + 1
		hierarchy_roles[role] = int(hierarchy_roles.get(role, 0)) + 1
	var active_omni := 0
	var active_shadow := 0
	for light: OmniLight3D in _omnis:
		if light.visible:
			active_omni += 1
			if light.shadow_enabled:
				active_shadow += 1
	var active_focal_shadow := 0
	for frec: Dictionary in _pooled_focal_lights.values():
		var fl: Light3D = frec.get("light") as Light3D
		if fl != null and is_instance_valid(fl) and fl.is_inside_tree() and fl.is_visible_in_tree() and fl.shadow_enabled:
			active_focal_shadow += 1
			active_shadow += 1
	var active_fog_vols := 0
	for fv: FogVolume in _fog_volumes:
		if fv != null and is_instance_valid(fv) and fv.visible:
			active_fog_vols += 1
	return {
		"phase": Solar.fixture_phase(_solar_elevation_deg),
		"condition_id": _condition_id,
		"weather_id": str(_weather_context.get("weather_id", "clear")),
		"power_01": _fixture_power,
		"sun_elevation_deg": _solar_elevation_deg,
		"quality_tier": _tier,
		"registered_sockets": _sockets.size(),
		"registered_lights": _sockets.size(),
		"registered_pooled_focal_lights": _pooled_focal_lights.size(),
		"registered_by_area": areas,
		"registered_by_kind": kinds,
		"registered_by_source": sources,
		"registered_by_hierarchy": hierarchy_roles,
		"rejected_registrations": _rejected_registrations,
		"active_omni_lights": active_omni,
		"active_lights": active_omni,
		"active_shadow_lights": active_shadow,
		"active_focal_shadow_lights": active_focal_shadow,
		"shadow_cap": int(_policy.get("shadow_cap", 0)),
		"shadow_distance_m": float(_policy.get("shadow_distance", 0.0)),
		"shadow_hysteresis_m": SHADOW_HYSTERESIS_M,
		"shadow_caster_keys": get_shadow_caster_keys(),
		"shadow_swaps": _shadow_swaps,
		"volumetric_fog_energy": _volumetric_fog_energy,
		"emissive_response": _emissive_response.duplicate(true),
		"registered_emissive_materials": _materials.size(),
		"active_emissive_lenses": _active.size(),
		"active_halos": _active.size(),
		"omni_pool_size": _omnis.size(),
		"omni_cap": _policy["omni_cap"],
		"active_fog_volumes": active_fog_vols,
		"fog_volume_pool_size": _fog_volumes.size(),
		"visual_cap": _policy["visual_cap"],
		"selection_updates": _selection_updates,
		"active_fixtures": _active.duplicate(true),
	}


func _same_key_set(a: Dictionary, b: Dictionary) -> bool:
	if a.size() != b.size():
		return false
	for key: Variant in a.keys():
		if not b.has(key):
			return false
	return true


func _vector_data(value: Vector3) -> Array[float]:
	return [value.x, value.y, value.z]
