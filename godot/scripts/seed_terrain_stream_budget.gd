extends RefCounted

const REQUEST_BATCH: int = 24
const POLL_BATCH: int = 8
const EVICT_BATCH: int = 3

var _rings: Dictionary = {}


func ring_offsets(radius: int) -> Array[Vector3i]:
	if not _rings.has(radius):
		var offsets: Array[Vector3i] = []
		var radius_sq: int = radius * radius
		for z: int in range(-radius, radius + 1):
			for x: int in range(-radius, radius + 1):
				var d2: int = x * x + z * z
				if d2 <= radius_sq:
					offsets.append(Vector3i(x, z, d2))
		offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
			if a.z != b.z:
				return a.z < b.z
			if a.x != b.x:
				return a.x < b.x
			return a.y < b.y
		)
		_rings[radius] = offsets
	return _rings[radius]


static func elapsed_ms(start_usec: int) -> float:
	return float(Time.get_ticks_usec() - start_usec) * 0.001
