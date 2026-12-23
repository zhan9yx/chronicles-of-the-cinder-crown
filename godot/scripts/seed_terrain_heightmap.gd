extends RefCounted

## Convert a complete, single-valued collision grid to Jolt's heightmap without
## changing its surface. Voxels with risers, holes, underside faces or multiple
## heights at one XZ coordinate keep their original concave faces.

const MAX_CELLS_PER_EDGE: int = 64
const POSITION_EPSILON_M: float = 0.0001


class Candidate extends RefCounted:
	var cells: int
	var step_m: float
	var faces: PackedVector3Array
	var heights: PackedFloat32Array
	var cell_triangles: PackedByteArray
	var next_face: int = 0
	var next_cell: int = 0
	var failed: bool = false


	func advance(work_limit: int) -> void:
		while next_face < faces.size() and work_limit > 0 and not failed:
			failed = not _accept_triangle(faces[next_face], faces[next_face + 1], faces[next_face + 2])
			next_face += 3
			work_limit -= 1
		while next_face == faces.size() and next_cell < cell_triangles.size() and work_limit > 0 and not failed:
			failed = not _validate_cell(next_cell)
			next_cell += 1
			work_limit -= 1


	func is_complete() -> bool:
		return not failed and next_face == faces.size() and next_cell == cell_triangles.size()


	func attach_to(body: StaticBody3D) -> void:
		if not is_complete():
			return
		var origin_y: float = heights[0]
		var local_heights: PackedFloat32Array = heights.duplicate()
		for i: int in range(local_heights.size()):
			local_heights[i] = (local_heights[i] - origin_y) / step_m
		var heightmap := HeightMapShape3D.new()
		heightmap.map_width = cells + 1
		heightmap.map_depth = cells + 1
		heightmap.map_data = local_heights
		var collision := CollisionShape3D.new()
		collision.name = "TerrainHeightMapShape"
		collision.position = Vector3(step_m * cells * 0.5, origin_y, step_m * cells * 0.5)
		# HeightMapShape3D uses one-meter sample spacing. A uniform transform keeps
		# the shape supported by Jolt and requires rescaling the Y samples above.
		collision.scale = Vector3.ONE * step_m
		collision.shape = heightmap
		body.add_child(collision)


	func _accept_triangle(a: Vector3, b: Vector3, c: Vector3) -> bool:
		if not a.is_finite() or not b.is_finite() or not c.is_finite():
			return false
		# Godot's top faces are clockwise from above. Vertical and underside
		# triangles are needed for the original stepped or multi-span collider.
		if (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x) <= 0.0:
			return false
		var ga: Vector2i = _grid_vertex(a)
		var gb: Vector2i = _grid_vertex(b)
		var gc: Vector2i = _grid_vertex(c)
		if ga.x < 0 or gb.x < 0 or gc.x < 0:
			return false
		var xmin: int = mini(ga.x, mini(gb.x, gc.x))
		var zmin: int = mini(ga.y, mini(gb.y, gc.y))
		if maxi(ga.x, maxi(gb.x, gc.x)) != xmin + 1 or maxi(ga.y, maxi(gb.y, gc.y)) != zmin + 1:
			return false
		if not _store_height(ga, a.y) or not _store_height(gb, b.y) or not _store_height(gc, c.y):
			return false
		var corner_a: int = (ga.y - zmin) * 2 + ga.x - xmin
		var corner_b: int = (gb.y - zmin) * 2 + gb.x - xmin
		var corner_c: int = (gc.y - zmin) * 2 + gc.x - xmin
		var missing_corner: int = 15 ^ ((1 << corner_a) | (1 << corner_b) | (1 << corner_c))
		var cell: int = zmin * cells + xmin
		if cell_triangles[cell] & missing_corner:
			return false
		cell_triangles[cell] |= missing_corner
		return true


	func _grid_vertex(point: Vector3) -> Vector2i:
		var x: int = roundi(point.x / step_m)
		var z: int = roundi(point.z / step_m)
		if x < 0 or x > cells or z < 0 or z > cells:
			return Vector2i(-1, -1)
		if absf(point.x - x * step_m) > POSITION_EPSILON_M or absf(point.z - z * step_m) > POSITION_EPSILON_M:
			return Vector2i(-1, -1)
		return Vector2i(x, z)


	func _store_height(point: Vector2i, y: float) -> bool:
		var offset: int = point.y * (cells + 1) + point.x
		var previous: float = heights[offset]
		if is_nan(previous):
			heights[offset] = y
			return true
		return absf(y - previous) <= POSITION_EPSILON_M


	func _validate_cell(cell: int) -> bool:
		# Two triangles with diagonally opposite omitted corners cover one full
		# cell. Require coplanarity so either collider's diagonal gives the same Y.
		if cell_triangles[cell] != 0b1001 and cell_triangles[cell] != 0b0110:
			return false
		var stride: int = cells + 1
		@warning_ignore("integer_division")
		var p: int = (cell / cells) * stride + cell % cells
		return absf(heights[p] + heights[p + stride + 1] - heights[p + 1] - heights[p + stride]) <= POSITION_EPSILON_M


static func begin(faces: PackedVector3Array, tile_size_m: float) -> Candidate:
	var cells: int = roundi(sqrt(float(faces.size()) / 6.0))
	if cells < 1 or cells > MAX_CELLS_PER_EDGE or faces.size() != 6 * cells * cells:
		return null
	var grid := Candidate.new()
	grid.cells = cells
	grid.step_m = tile_size_m / cells
	grid.faces = faces
	grid.heights.resize((cells + 1) * (cells + 1))
	grid.heights.fill(NAN)
	grid.cell_triangles.resize(cells * cells)
	return grid
