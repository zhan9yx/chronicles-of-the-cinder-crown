class_name TerrainServiceContext
extends RefCounted

const WorldContext = preload("res://scripts/world_services/world_context.gd")

## Shared configuration & scene/Rust handles passed to TerrainServiceBase
## sub-services by TerrainStreamingCoordinator during M2-11 and M4-01.

const DEFAULT_TILE_SIZE_M: float = 32.0

var world_seed: int = 20261221
var generator_version: int = 5
var quality_tier: String = "High"
var tile_size_m: float = DEFAULT_TILE_SIZE_M
var frame_commit_budget_ms: float = 2.0
var max_dispatch_per_tick: int = 16
var max_resident_tiles: int = 380
var terrain_root: Node3D = null
var world_gen_node: Node = null
var chunk_jobs_node: Node = null
var terrain_edits_node: Node = null
var is_headless: bool = true
var lifecycle_trace: Array[String] = []


static func from_world_context(world_ctx: WorldContext, terrain_parent: Node3D = null) -> RefCounted:
	var ctx := new()
	if world_ctx != null:
		ctx.world_seed = world_ctx.world_seed
		ctx.generator_version = world_ctx.generator_version
		ctx.quality_tier = world_ctx.quality_tier
		ctx.world_gen_node = world_ctx.world_gen_node
		ctx.is_headless = world_ctx.is_headless
		ctx.terrain_root = terrain_parent if terrain_parent != null else world_ctx.world_root
	else:
		ctx.terrain_root = terrain_parent
	return ctx


func world_to_tile(world_pos: Vector3) -> Vector2i:
	var sz: float = maxf(tile_size_m, 1.0)
	return Vector2i(floori(world_pos.x / sz), floori(world_pos.z / sz))


func tile_key(tx: int, tz: int) -> String:
	return "%d,%d" % [tx, tz]


func record_trace(entry: String) -> void:
	lifecycle_trace.append(entry)


func clear_trace() -> void:
	lifecycle_trace.clear()
