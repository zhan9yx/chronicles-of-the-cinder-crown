extends Node3D

## The portrait room is isolated in its own World3D. Repeated stonework is
## one native MultiMesh per material, with no physics or world streaming.
const LIGHTS := {
	"daylight": [Color("#ffeed0"), 1.42, Color("#c4d3e6"), 0.63, Color("#e4efff"), 0.78, 0.24],
	"candle": [Color("#ffce94"), 1.13, Color("#cfb5ad"), 0.45, Color("#8caece"), 0.84, 1.46],
	"moon": [Color("#bad8ff"), 0.9, Color("#94a3d2"), 0.39, Color("#9ddfff"), 1.32, 0.42],
}

var _environment := Environment.new()
var _key := DirectionalLight3D.new()
var _edge := DirectionalLight3D.new()
var _candles: Array[OmniLight3D] = []
var _energy := 0.0
var _batches := {}


func _ready() -> void:
	var world := WorldEnvironment.new()
	world.environment = _environment
	_environment.background_mode = Environment.BG_COLOR
	_environment.background_color = Color("#141620")
	_environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	_environment.tonemap_mode = Environment.TONE_MAPPER_ACES
	_environment.glow_enabled = true
	_environment.glow_intensity = 0.52
	add_child(world)
	_key.name = "PortraitKey"
	_key.rotation_degrees = Vector3(-32, -35, 0)
	_key.shadow_enabled = true
	_key.directional_shadow_max_distance = 10
	_key.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	_key.shadow_normal_bias = 0.35
	_key.light_angular_distance = 1.5
	add_child(_key)
	_edge.name = "HairLight"
	_edge.rotation_degrees = Vector3(-22, 140, 0)
	add_child(_edge)
	_build_alcove()
	set_lighting("candle")


func set_lighting(id: String) -> bool:
	if not LIGHTS.has(id):
		return false
	var settings: Array = LIGHTS[id]
	_key.light_color = settings[0]
	_key.light_energy = settings[1]
	_environment.ambient_light_color = settings[2]
	_environment.ambient_light_energy = settings[3]
	_edge.light_color = settings[4]
	_edge.light_energy = settings[5]
	_energy = settings[6]
	animate(0.0)
	return true


func animate(time: float) -> void:
	for i in _candles.size():
		var t := time + i * 4.1
		_candles[i].light_energy = _energy * (1.0 + sin(t * 5.2) * 0.033 + sin(t * 9.7) * 0.021)


func _block(color: String, center: Vector3, extent: Vector3, tilt := 0.0) -> void:
	if not _batches.has(color):
		_batches[color] = []
	_batches[color].append(Transform3D(Basis(Vector3.BACK, tilt) * Basis.from_scale(extent), center))


func _build_alcove() -> void:
	var stones := ["332f30", "323235", "302d2d", "373536", "2a292c"]
	var brass := "986536"
	_block("19181c", Vector3(0, 1.8, -1.85), Vector3(10, 5, 0.2))
	_block("363237", Vector3(0, -0.1, 0), Vector3(10, 0.18, 9))
	for row in 16:
		for col in range(-8, 9):
			var x := (col + (row % 2) * 0.5) * 0.55
			var variation := posmod(col * 7 + row * row + row * col, stones.size())
			_block(stones[variation], Vector3(x, 0.13 + row * 0.26, -1.7),
				Vector3(0.54, 0.248, 0.115 + variation * 0.009))
	# Inset semicircular arch with a raised keystone and two stepped jambs.
	for i in range(-10, 11):
		var angle := i * PI / 21.0
		_block("464044", Vector3(1.03 * sin(angle), 1.31 + 1.03 * cos(angle), -1.52),
			Vector3(0.136, 0.27 if i == 0 else 0.19, 0.22), -angle)
	for side in [-1.0, 1.0]:
		for i in 5:
			_block("464044", Vector3(side * 1.03, i * 0.263 + 0.13, -1.52), Vector3(0.19, 0.255, 0.22))
		for y in [0.12, 1.29]:
			_block("575054", Vector3(side * 1.03, y, -1.5), Vector3(0.29, 0.12, 0.32))
			_block(brass, Vector3(side * 1.03, y + 0.067, -1.5), Vector3(0.27, 0.015, 0.29))
		var center := Vector3(side * 0.8, 1.06, -1.24)
		_block("493931", center + Vector3(0, 0, -0.15), Vector3(0.07, 0.13, 0.36))
		_block(brass, center, Vector3(0.24, 0.04, 0.13))
		for column in range(-1, 2):
			var height := 0.18 if column == 0 else 0.105
			var base := center + Vector3(column * 0.069, 0.02, 0)
			_block("dcc49b", base + Vector3.UP * height * 0.5, Vector3(0.041, height, 0.041))
			_block("ffbb54", base + Vector3.UP * (height + 0.026), Vector3(0.018, 0.047, 0.018))
		var lamp := OmniLight3D.new()
		lamp.position = center + Vector3(0, 0.23, 0.1)
		lamp.light_color = Color("#ff9d48")
		lamp.omni_range = 1.7
		lamp.omni_attenuation = 1.25
		add_child(lamp)
		_candles.append(lamp)
	for color: String in _batches:
		var material := StandardMaterial3D.new()
		material.albedo_color = Color(color)
		material.roughness = 0.9
		if color == brass:
			material.metallic = 0.72
			material.roughness = 0.38
		if color == "ffbb54":
			material.emission_enabled = true
			material.emission = Color(color)
			material.emission_energy_multiplier = 5.0
		var block := BoxMesh.new()
		block.material = material
		var batch := MultiMesh.new()
		batch.transform_format = MultiMesh.TRANSFORM_3D
		batch.mesh = block
		batch.instance_count = _batches[color].size()
		for index in batch.instance_count:
			batch.set_instance_transform(index, _batches[color][index])
		var masonry := MultiMeshInstance3D.new()
		masonry.multimesh = batch
		if DisplayServer.get_name() == "headless":
			masonry.set_meta("studio_instances", _batches[color].duplicate())
		add_child(masonry)
	_batches.clear()
