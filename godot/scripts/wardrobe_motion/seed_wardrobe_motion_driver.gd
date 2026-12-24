extends Node3D

## M3-03 runtime wearable cloth driver (Godot 4.7).
##
## Simulates one wearable cloth panel (cape / cloak / mantle lattice) against analytical
## body colliders that ride a live Skeleton3D: elliptic torso cylinders with filleted cap
## rims, a cranium ellipsoid, limb / trapezius capsules and protected species organs.
## The XPBD substep (integrate, exact kinematic pins, distance constraints, long-range
## tethers, body collisions last, velocity update) mirrors
## `rust/seed_core/src/cloth.rs::WearableClothRig::substep` and the offline gate
## `scripts/engineering/check-wardrobe-motion.mjs` with the frozen constants from
## `wardrobe_motion_poses_v1.json`.
##
## Wind, skeleton pose and root velocity are read every step; distance LOD drops from
## full XPBD (near) to one cheap substep (mid) to a kinematic skinned drape (far).
## Teleports reset the panel onto the current pose. All buffers are packed arrays and the
## only node owned is a child MeshInstance3D, so freeing the driver leaves no orphan
## nodes or mesh RIDs behind.

const Verdicts := preload("res://scripts/wardrobe_motion/seed_wardrobe_motion_verdicts.gd")

const LOD_NEAR := 0
const LOD_MID := 1
const LOD_FAR := 2
const LOD_NEAR_M := 12.0
const LOD_FAR_M := 35.0
const TELEPORT_DISTANCE_M := 2.0
const GRAVITY_Y := -9.81
const KIND_ELLIPTIC := 0
const KIND_ELLIPSOID := 1
const KIND_CAPSULE := 2
const TORSO_BONES: Array[String] = ["pelvis", "spine", "chest", "neck", "head"]
const LIMB_BONES: Array[String] = ["shoulder", "upperArm", "forearm", "hand", "thigh", "shin", "foot"]
const PHYSICAL_ORGANS: Array[String] = ["tail", "wings", "horns", "long_ears", "snout", "tusks", "fungal_cap", "crest", "braided_beard"]
const PIN_BONES: Array[String] = ["chest", "shoulder.L", "shoulder.R"]
## Index order of `rust/seed_core/src/cloth.rs::WEARABLE_BONE_ORDER` (Rust panels store bone indices).
const WEARABLE_BONE_ORDER: Array[String] = ["pelvis", "spine", "chest", "neck", "head", "shoulder.L", "upperArm.L",
	"forearm.L", "hand.L", "shoulder.R", "upperArm.R", "forearm.R", "hand.R", "thigh.L", "shin.L", "foot.L",
	"thigh.R", "shin.R", "foot.R", "tail", "wings"]

@export var auto_step: bool = true
@export var wind_mps: Vector3 = Vector3(0.4, 0.0, 0.0)
## Negative = use the active viewport camera distance.
@export var lod_distance_override: float = -1.0
@export var render_mesh: bool = true

var item_id: String = ""
var race_id: String = ""
var motion_verified: bool = false
var skeleton: Skeleton3D = null
var root_velocity_mps: Vector3 = Vector3.ZERO
var teleport_resets: int = 0
var step_count: int = 0

var _solver: Dictionary = {}
var _n: int = 0
var _rest := PackedFloat64Array()
var _pinned := PackedByteArray()
var _pin_bone := PackedInt32Array()
var _stretch := PackedFloat64Array()
var _shear := PackedFloat64Array()
var _bend := PackedFloat64Array()
var _tether_pin := PackedInt32Array()
var _tether_len := PackedFloat64Array()
var _triangles := PackedInt32Array()
var _x := PackedFloat64Array()
var _xp := PackedFloat64Array()
var _v := PackedFloat64Array()
var _colliders: Array[Dictionary] = []
var _bone_xf: Dictionary = {}
var _lod: int = LOD_NEAR
var _last_root: Vector3 = Vector3.ZERO
var _has_last_root: bool = false
var _mesh_instance: MeshInstance3D = null
var _mesh: ArrayMesh = null


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

## Binds the driver to a skeleton, a species body cage (camelCase or snake_case, same
## schema as the JS gate / Rust `WearableBodyCage`) and a wearable panel dictionary (JS
## `buildWearableClothPanel` schema or Rust `WearableClothPanel` serde output).
func configure(skel: Skeleton3D, p_item_id: String, p_race_id: String, body_cage: Dictionary, panel: Dictionary) -> Dictionary:
	release()
	skeleton = skel
	item_id = p_item_id
	race_id = p_race_id
	motion_verified = Verdicts.is_motion_verified(item_id, race_id)
	_solver = Verdicts.solver()
	if skeleton == null or _solver.is_empty():
		return {"ok": false, "reason": "missing_skeleton_or_solver"}
	var col_report := _build_colliders(body_cage)
	if not bool(col_report.get("ok", false)):
		return col_report
	if not _load_panel(panel):
		return {"ok": false, "reason": "invalid_panel"}
	_capture_bones()
	reset_to_pose()
	_has_last_root = false
	if render_mesh:
		_ensure_mesh()
		_update_mesh()
	return {"ok": true, "particles": _n, "pins": pin_count(), "colliders": _colliders.size(), "motion_verified": motion_verified}


func release() -> void:
	if _mesh_instance != null and is_instance_valid(_mesh_instance):
		if _mesh_instance.get_parent() == self:
			remove_child(_mesh_instance)
		_mesh_instance.free()
	_mesh_instance = null
	_mesh = null
	_colliders.clear()
	_bone_xf.clear()
	for arr_name: String in ["_rest", "_stretch", "_shear", "_bend", "_tether_len", "_x", "_xp", "_v"]:
		set(arr_name, PackedFloat64Array())
	_pinned = PackedByteArray()
	_pin_bone = PackedInt32Array()
	_tether_pin = PackedInt32Array()
	_triangles = PackedInt32Array()
	_n = 0
	skeleton = null


func _exit_tree() -> void:
	release()


func _physics_process(delta: float) -> void:
	if auto_step and _n > 0 and is_instance_valid(skeleton):
		step(delta)


func particle_count() -> int:
	return _n


func pin_count() -> int:
	var c := 0
	for i in _n:
		c += _pinned[i]
	return c


func collider_labels() -> Array[String]:
	var out: Array[String] = []
	for c: Dictionary in _colliders:
		out.append(str(c["label"]))
	return out


func current_lod() -> int:
	return _lod


func particle_position(i: int) -> Vector3:
	return Vector3(_x[i * 3], _x[i * 3 + 1], _x[i * 3 + 2])


static func lod_for_distance(distance_m: float) -> int:
	if is_nan(distance_m) or is_inf(distance_m) or distance_m > LOD_FAR_M:
		return LOD_FAR
	if distance_m > LOD_NEAR_M:
		return LOD_MID
	return LOD_NEAR


# ---------------------------------------------------------------------------
# Body colliders (mirror of WearableBodyRig::from_cage)
# ---------------------------------------------------------------------------

static func _seg(raw: Dictionary, camel: String, snake: String) -> Variant:
	return raw.get(camel, raw.get(snake))


static func _v3(raw: Variant) -> Vector3:
	var a: Array = raw if raw is Array else [0, 0, 0]
	return Vector3(float(a[0]), float(a[1]), float(a[2]))


func _skeleton_bone(name: String) -> int:
	var idx := skeleton.find_bone(name)
	if idx >= 0:
		return idx
	match name:
		"tail":
			return skeleton.find_bone("pelvis")
		"wings":
			return skeleton.find_bone("chest")
	return skeleton.find_bone("head")


func _build_colliders(cage: Dictionary) -> Dictionary:
	_colliders.clear()
	var bones := {}
	for name: Variant in (cage.get("bones", {}) as Dictionary).keys():
		var s: Dictionary = cage["bones"][name]
		bones[str(name)] = {
			"origin": _v3(_seg(s, "originM", "origin_m")), "end": _v3(_seg(s, "endM", "end_m")),
			"center": _v3(_seg(s, "centerM", "center_m")), "rx": float(_seg(s, "radiusXM", "radius_x_m")),
			"rzf": float(_seg(s, "radiusZFrontM", "radius_z_front_m")), "rzb": float(_seg(s, "radiusZBackM", "radius_z_back_m")),
			"ymin": _v3(_seg(s, "boundsMinM", "bounds_min_m")).y, "ymax": _v3(_seg(s, "boundsMaxM", "bounds_max_m")).y,
		}
	for req: String in ["pelvis", "spine", "chest", "neck", "head", "shoulder.L", "shoulder.R", "upperArm.L", "upperArm.R", "thigh.L", "thigh.R"]:
		if not bones.has(req) or skeleton.find_bone(req) < 0:
			return {"ok": false, "reason": "missing_bone:%s" % req}
	var fillet_ratio := float(_solver.get("torsoFilletRatio", 0.4))
	var shoulder_y: float = minf(bones["shoulder.L"]["origin"].y, bones["shoulder.R"]["origin"].y)
	for name: String in TORSO_BONES:
		var b: Dictionary = bones[name]
		var y_max: float = minf(b["ymax"], shoulder_y) if name == "chest" else float(b["ymax"])
		var rmin: float = minf(minf(b["rx"], b["rzf"]), b["rzb"])
		_colliders.append({
			"kind": KIND_ELLIPSOID if name == "head" else KIND_ELLIPTIC, "bone": skeleton.find_bone(name), "label": name,
			"cx": b["center"].x, "cz": b["center"].z, "rx": b["rx"], "rzf": b["rzf"], "rzb": b["rzb"],
			"ymin": b["ymin"], "ymax": y_max, "fillet": minf(fillet_ratio * rmin, 0.45 * (y_max - float(b["ymin"]))),
		})
	var neck: Dictionary = bones["neck"]
	for side: String in ["L", "R"]:
		var sh: Dictionary = bones["shoulder.%s" % side]
		var sign := -1.0 if side == "L" else 1.0
		var sh_r: float = 0.5 * (sh["rx"] + 0.5 * (sh["rzf"] + sh["rzb"]))
		_colliders.append(_capsule(skeleton.find_bone("chest"), "trapezius.%s" % side,
			Vector3(sign * neck["rx"] * 0.8, neck["ymin"] + 0.01, neck["center"].z),
			sh["origin"] + Vector3(0.0, 0.02, 0.0), 0.6 * sh_r))
		for limb: String in LIMB_BONES:
			var name := "%s.%s" % [limb, side]
			if not bones.has(name) or skeleton.find_bone(name) < 0:
				continue
			var b: Dictionary = bones[name]
			_colliders.append(_capsule(skeleton.find_bone(name), name, b["origin"], b["end"], 0.5 * (b["rx"] + 0.5 * (b["rzf"] + b["rzb"]))))
	for o: Dictionary in cage.get("protected_organs", cage.get("protectedOrgans", [])):
		var kind := str(o.get("kind", ""))
		var p0: Variant = _seg(o, "p0M", "p0_m")
		var p1: Variant = _seg(o, "p1M", "p1_m")
		var radius: Variant = _seg(o, "radiusM", "radius_m")
		if not PHYSICAL_ORGANS.has(kind) or p0 == null or p1 == null or radius == null:
			continue
		var bone_name := kind if kind == "tail" or kind == "wings" else str(o.get("bone", "head"))
		_colliders.append(_capsule(_skeleton_bone(bone_name), "organ:%s" % kind, _v3(p0), _v3(p1), float(radius)))
	return {"ok": true}


static func _capsule(bone: int, label: String, a: Vector3, b: Vector3, r: float) -> Dictionary:
	return {"kind": KIND_CAPSULE, "bone": bone, "label": label, "a": a, "b": b, "r": r}


# ---------------------------------------------------------------------------
# Panel loading and parametric cape builder
# ---------------------------------------------------------------------------

func _load_panel(panel: Dictionary) -> bool:
	var rest: Array = panel.get("rest", [])
	_n = rest.size()
	if _n == 0:
		return false
	_rest.resize(_n * 3)
	_pinned.resize(_n)
	_pin_bone.resize(_n)
	_tether_pin.resize(_n)
	_tether_len.resize(_n)
	var pinned: Array = panel.get("pinned", [])
	var pin_bone: Array = panel.get("pinBone", panel.get("pin_bone", []))
	var tether_pin: Array = panel.get("tetherPin", panel.get("tether_pin", []))
	var tether_len: Array = panel.get("tetherLen", panel.get("tether_len", []))
	for i in _n:
		var p: Array = rest[i]
		_rest[i * 3] = float(p[0])
		_rest[i * 3 + 1] = float(p[1])
		_rest[i * 3 + 2] = float(p[2])
		var is_pin := bool(pinned[i]) if i < pinned.size() else false
		_pinned[i] = 1 if is_pin else 0
		var bone_name := "chest"
		if i < pin_bone.size():
			var raw: Variant = pin_bone[i]
			bone_name = WEARABLE_BONE_ORDER[int(raw)] if (raw is int or raw is float) else str(raw)
		_pin_bone[i] = _skeleton_bone(bone_name if not bone_name.is_empty() else "chest")
		var tp: Variant = tether_pin[i] if i < tether_pin.size() else null
		_tether_pin[i] = -1 if (tp == null or is_pin) else int(tp)
		_tether_len[i] = float(tether_len[i]) if i < tether_len.size() and tether_len[i] != null else 0.0
	_stretch = _pack_edges(panel.get("stretch", []))
	_shear = _pack_edges(panel.get("shear", []))
	_bend = _pack_edges(panel.get("bend", []))
	_triangles = PackedInt32Array()
	for tri: Array in panel.get("triangles", []):
		_triangles.append_array(PackedInt32Array([int(tri[0]), int(tri[1]), int(tri[2])]))
	_x.resize(_n * 3)
	_xp.resize(_n * 3)
	_v.resize(_n * 3)
	return true


static func _pack_edges(edges: Array) -> PackedFloat64Array:
	var out := PackedFloat64Array()
	out.resize(edges.size() * 3)
	for k in edges.size():
		var e: Array = edges[k]
		out[k * 3] = float(e[0])
		out[k * 3 + 1] = float(e[1])
		out[k * 3 + 2] = float(e[2])
	return out


## Parametric back cape lattice hugging the cage chest (bind space, panel schema), used
## when no exported per-item panel is available.
## The arc spans the back only (`arc_start` .. 1 - `arc_start` of a half turn) so the
## side columns never start inside the gap between the upper-arm capsules and the chest.
static func build_cape_panel(body_cage: Dictionary, length_m: float = 0.7, cols: int = 17, rows: int = 15, standoff_m: float = 0.02, arc_start: float = 0.2) -> Dictionary:
	var bones: Dictionary = body_cage.get("bones", {})
	var chest: Dictionary = bones.get("chest", {})
	var sh_l: Dictionary = bones.get("shoulder.L", {})
	var center := _v3(_seg(chest, "centerM", "center_m"))
	var rx := float(_seg(chest, "radiusXM", "radius_x_m")) + standoff_m
	var rzb := float(_seg(chest, "radiusZBackM", "radius_z_back_m")) + standoff_m
	var top_y := _v3(_seg(sh_l, "originM", "origin_m")).y
	var sh_x := absf(_v3(_seg(sh_l, "originM", "origin_m")).x)
	var rest: Array = []
	var pinned: Array = []
	var pin_bone: Array = []
	for r in rows:
		var y := top_y - length_m * float(r) / float(rows - 1)
		for c in cols:
			var a := PI * lerpf(arc_start, 1.0 - arc_start, float(c) / float(cols - 1))
			var x := -rx * cos(a)
			var z := center.z - rzb * sin(a)
			rest.append([x, y, z])
			pinned.append(1 if r == 0 else 0)
			pin_bone.append(("shoulder.L" if x < 0.0 else "shoulder.R") if absf(x) > 0.6 * sh_x else "chest")
	var idx := func(r: int, c: int) -> int: return r * cols + c
	var dist := func(i: int, j: int) -> float:
		var a: Array = rest[i]
		var b: Array = rest[j]
		return Vector3(a[0], a[1], a[2]).distance_to(Vector3(b[0], b[1], b[2]))
	var stretch: Array = []
	var shear: Array = []
	var bend: Array = []
	var triangles: Array = []
	for r in rows:
		for c in cols:
			var i: int = idx.call(r, c)
			var free_pair := func(j: int) -> bool: return not (pinned[i] == 1 and pinned[j] == 1)
			if c + 1 < cols and free_pair.call(idx.call(r, c + 1)):
				stretch.append([i, idx.call(r, c + 1), dist.call(i, idx.call(r, c + 1))])
			if r + 1 < rows:
				stretch.append([i, idx.call(r + 1, c), dist.call(i, idx.call(r + 1, c))])
			if r + 1 < rows and c + 1 < cols:
				shear.append([i, idx.call(r + 1, c + 1), dist.call(i, idx.call(r + 1, c + 1))])
				triangles.append([i, idx.call(r, c + 1), idx.call(r + 1, c + 1)])
				triangles.append([i, idx.call(r + 1, c + 1), idx.call(r + 1, c)])
			if r + 1 < rows and c > 0:
				shear.append([i, idx.call(r + 1, c - 1), dist.call(i, idx.call(r + 1, c - 1))])
			if c + 2 < cols and free_pair.call(idx.call(r, c + 2)):
				bend.append([i, idx.call(r, c + 2), dist.call(i, idx.call(r, c + 2))])
			if r + 2 < rows:
				bend.append([i, idx.call(r + 2, c), dist.call(i, idx.call(r + 2, c))])
	var tether_pin: Array = []
	var tether_len: Array = []
	for i in rest.size():
		if pinned[i] == 1:
			tether_pin.append(null)
			tether_len.append(0.0)
			continue
		var best := -1
		var best_d := INF
		for j in cols:
			var d: float = dist.call(i, j)
			if d < best_d - 1e-12:
				best_d = d
				best = j
		tether_pin.append(best)
		tether_len.append(best_d)
	return {"id": "parametric_cape", "rest": rest, "pinned": pinned, "pinBone": pin_bone, "stretch": stretch,
		"shear": shear, "bend": bend, "triangles": triangles, "tetherPin": tether_pin, "tetherLen": tether_len}


# ---------------------------------------------------------------------------
# Skeleton sync
# ---------------------------------------------------------------------------

func _capture_bones() -> void:
	_bone_xf.clear()
	var gt := skeleton.global_transform
	for bone: int in _needed_bones():
		_bone_xf[bone] = gt * skeleton.get_bone_global_pose(bone) * skeleton.get_bone_global_rest(bone).affine_inverse()
	for c: Dictionary in _colliders:
		var xf: Transform3D = _bone_xf[int(c["bone"])]
		if int(c["kind"]) == KIND_CAPSULE:
			c["wa"] = xf * (c["a"] as Vector3)
			c["wb"] = xf * (c["b"] as Vector3)
			c["bc"] = ((c["wa"] as Vector3) + (c["wb"] as Vector3)) * 0.5
			c["br"] = 0.5 * (c["wa"] as Vector3).distance_to(c["wb"]) + float(c["r"])
		else:
			c["xf"] = xf
			c["inv"] = xf.affine_inverse()
			var cy := 0.5 * (float(c["ymin"]) + float(c["ymax"]))
			c["bc"] = xf * Vector3(c["cx"], cy, c["cz"])
			var rr := maxf(maxf(c["rx"], c["rzf"]), c["rzb"])
			var hh := 0.5 * (float(c["ymax"]) - float(c["ymin"]))
			c["br"] = sqrt(rr * rr + hh * hh)


func _needed_bones() -> PackedInt32Array:
	var seen := {}
	for c: Dictionary in _colliders:
		seen[int(c["bone"])] = true
	for i in _n:
		if _pinned[i] == 1:
			seen[_pin_bone[i]] = true
	var chest := skeleton.find_bone("chest")
	if chest >= 0:
		seen[chest] = true
	var out := PackedInt32Array()
	for k: Variant in seen.keys():
		out.append(int(k))
	out.sort()
	return out


func _pin_target(i: int) -> Vector3:
	var xf: Transform3D = _bone_xf[_pin_bone[i]]
	return xf * Vector3(_rest[i * 3], _rest[i * 3 + 1], _rest[i * 3 + 2])


## Teleport / respawn reset: pins on their bones, free particles on the skinned worn rest.
func reset_to_pose() -> void:
	if _n == 0 or not is_instance_valid(skeleton):
		return
	_capture_bones()
	var chest: Transform3D = _bone_xf.get(skeleton.find_bone("chest"), Transform3D.IDENTITY)
	for i in _n:
		var q := _pin_target(i) if _pinned[i] == 1 else chest * Vector3(_rest[i * 3], _rest[i * 3 + 1], _rest[i * 3 + 2])
		_x[i * 3] = q.x
		_x[i * 3 + 1] = q.y
		_x[i * 3 + 2] = q.z
		_v[i * 3] = 0.0
		_v[i * 3 + 1] = 0.0
		_v[i * 3 + 2] = 0.0


func max_pin_drift_m() -> float:
	var worst := 0.0
	for i in _n:
		if _pinned[i] == 1:
			worst = maxf(worst, particle_position(i).distance_to(_pin_target(i)))
	return worst


func _camera_distance() -> float:
	if lod_distance_override >= 0.0:
		return lod_distance_override
	var vp := get_viewport()
	var cam: Camera3D = vp.get_camera_3d() if vp != null else null
	if cam == null or not is_instance_valid(skeleton):
		return 0.0
	return cam.global_position.distance_to(skeleton.global_position)


# ---------------------------------------------------------------------------
# Stepping
# ---------------------------------------------------------------------------

func step(delta: float, camera_distance_m: float = -1.0) -> Dictionary:
	if _n == 0 or not is_instance_valid(skeleton):
		return {}
	var dt := clampf(delta, 0.0, 0.05) if is_finite(delta) else 0.0
	var root := skeleton.global_position
	if _has_last_root and root.distance_to(_last_root) > TELEPORT_DISTANCE_M:
		_last_root = root
		root_velocity_mps = Vector3.ZERO
		teleport_resets += 1
		reset_to_pose()
		step_count += 1
		_update_mesh()
		return {"lod": _lod, "substeps": 0, "iterations": 0, "teleport": true, "max_pin_drift_m": 0.0, "finite": true}
	if _has_last_root and dt > 0.0:
		root_velocity_mps = (root - _last_root) / dt
	_last_root = root
	_has_last_root = true
	_capture_bones()
	_lod = lod_for_distance(camera_distance_m if camera_distance_m >= 0.0 else _camera_distance())
	var subs := 0
	var iters := 0
	if _lod == LOD_NEAR:
		subs = int(_solver.get("substeps", 4))
		iters = int(_solver.get("constraintIterations", 3))
	elif _lod == LOD_MID:
		subs = 1
		iters = 1
	if subs == 0 or dt <= 0.0:
		_skin_far()
	else:
		var h := dt / float(subs)
		for _s in subs:
			_substep(h, iters)
	step_count += 1
	_update_mesh()
	var finite := true
	for k in _n * 3:
		if not is_finite(_x[k]):
			finite = false
			break
	return {"lod": _lod, "substeps": subs, "iterations": iters, "teleport": false, "max_pin_drift_m": max_pin_drift_m(), "finite": finite}


func _skin_far() -> void:
	var chest: Transform3D = _bone_xf.get(skeleton.find_bone("chest"), Transform3D.IDENTITY)
	for i in _n:
		var q := _pin_target(i) if _pinned[i] == 1 else chest * Vector3(_rest[i * 3], _rest[i * 3 + 1], _rest[i * 3 + 2])
		_x[i * 3] = q.x
		_x[i * 3 + 1] = q.y
		_x[i * 3 + 2] = q.z
		_v[i * 3] = 0.0
		_v[i * 3 + 1] = 0.0
		_v[i * 3 + 2] = 0.0


func _project_edges(edges: PackedFloat64Array, compliance: float, h: float) -> void:
	var alpha := compliance / (h * h)
	var count := edges.size() / 3
	for k in count:
		var a := int(edges[k * 3])
		var b := int(edges[k * 3 + 1])
		var r0 := edges[k * 3 + 2]
		var wa := 0.0 if _pinned[a] == 1 else 1.0
		var wb := 0.0 if _pinned[b] == 1 else 1.0
		var ws := wa + wb
		if ws == 0.0:
			continue
		var ka := a * 3
		var kb := b * 3
		var dx := _x[kb] - _x[ka]
		var dy := _x[kb + 1] - _x[ka + 1]
		var dz := _x[kb + 2] - _x[ka + 2]
		var d := sqrt(dx * dx + dy * dy + dz * dz)
		if d < 1e-9:
			continue
		var corr := (d - r0) / (ws + alpha) / d
		if wa != 0.0:
			_x[ka] += dx * corr
			_x[ka + 1] += dy * corr
			_x[ka + 2] += dz * corr
		if wb != 0.0:
			_x[kb] -= dx * corr
			_x[kb + 1] -= dy * corr
			_x[kb + 2] -= dz * corr


func _substep(h: float, iterations: int) -> void:
	var drag := float(_solver.get("dragPerS", 0.9))
	var damp := maxf(0.0, 1.0 - float(_solver.get("dampingPerS", 0.35)) * h)
	var vmax := float(_solver.get("maxParticleSpeedMps", 25.0))
	var offset := float(_solver.get("collisionOffsetM", 0.01))
	var thick := float(_solver.get("clothThicknessM", 0.006))
	var max_strain := float(_solver.get("maxStrainRatio", 1.12))
	# 1. Integrate free particles (gravity + aerodynamic drag toward the wind).
	for i in _n:
		var k := i * 3
		_xp[k] = _x[k]
		_xp[k + 1] = _x[k + 1]
		_xp[k + 2] = _x[k + 2]
		if _pinned[i] == 1:
			continue
		var vx := _v[k] + drag * (wind_mps.x - _v[k]) * h
		var vy := _v[k + 1] + (GRAVITY_Y + drag * (wind_mps.y - _v[k + 1])) * h
		var vz := _v[k + 2] + drag * (wind_mps.z - _v[k + 2]) * h
		vx *= damp
		vy *= damp
		vz *= damp
		var sp := sqrt(vx * vx + vy * vy + vz * vz)
		if sp > vmax:
			vx *= vmax / sp
			vy *= vmax / sp
			vz *= vmax / sp
		_x[k] += vx * h
		_x[k + 1] += vy * h
		_x[k + 2] += vz * h
	# 2. Kinematic pins follow their bones exactly.
	for i in _n:
		if _pinned[i] == 1:
			var q := _pin_target(i)
			_x[i * 3] = q.x
			_x[i * 3 + 1] = q.y
			_x[i * 3 + 2] = q.z
	# 3. Gauss-Seidel: distance constraints, tethers, then body collisions last.
	for _it in iterations:
		_project_edges(_stretch, float(_solver.get("stretchCompliance", 1e-7)), h)
		_project_edges(_shear, float(_solver.get("shearCompliance", 2e-6)), h)
		_project_edges(_bend, float(_solver.get("bendCompliance", 0.0015)), h)
		for i in _n:
			var j := _tether_pin[i]
			if j < 0:
				continue
			var k := i * 3
			var kj := j * 3
			var dx := _x[k] - _x[kj]
			var dy := _x[k + 1] - _x[kj + 1]
			var dz := _x[k + 2] - _x[kj + 2]
			var d := sqrt(dx * dx + dy * dy + dz * dz)
			var lim := _tether_len[i] * max_strain
			if d <= lim or d < 1e-9:
				continue
			var sc := lim / d
			_x[k] = _x[kj] + dx * sc
			_x[k + 1] = _x[kj + 1] + dy * sc
			_x[k + 2] = _x[kj + 2] + dz * sc
		for i in _n:
			if _pinned[i] == 1:
				continue
			var pt := Vector3(_x[i * 3], _x[i * 3 + 1], _x[i * 3 + 2])
			for c: Dictionary in _colliders:
				var reach := float(c["br"]) + offset + 0.01
				if pt.distance_squared_to(c["bc"]) > reach * reach:
					continue
				var hit: Array = _collider_sd(c, pt, offset)
				if float(hit[0]) < offset:
					pt = hit[1]
			if pt.y < thick:
				pt.y = thick
			_x[i * 3] = pt.x
			_x[i * 3 + 1] = pt.y
			_x[i * 3 + 2] = pt.z
	# 4. Velocity update from the projected positions.
	for i in _n:
		var k := i * 3
		if _pinned[i] == 1:
			_v[k] = 0.0
			_v[k + 1] = 0.0
			_v[k + 2] = 0.0
			continue
		_v[k] = (_x[k] - _xp[k]) / h
		_v[k + 1] = (_x[k + 1] - _xp[k + 1]) / h
		_v[k + 2] = (_x[k + 2] - _xp[k + 2]) / h


## Returns [signed_distance_m, projected_point_at_offset]; the point is only meaningful
## when the distance is below `offset`.
func _collider_sd(c: Dictionary, p: Vector3, offset: float) -> Array:
	var kind := int(c["kind"])
	if kind == KIND_CAPSULE:
		var a: Vector3 = c["wa"]
		var ab: Vector3 = (c["wb"] as Vector3) - a
		var l2 := ab.length_squared()
		var t := 0.0
		if l2 > 1e-12:
			t = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
		var cp := a + ab * t
		var dv := p - cp
		var d := dv.length()
		var n := dv / d if d > 1e-9 else Vector3(0.0, 0.0, -1.0)
		return [d - float(c["r"]), cp + n * (float(c["r"]) + offset)]
	var xf: Transform3D = c["xf"]
	var l: Vector3 = (c["inv"] as Transform3D) * p
	if kind == KIND_ELLIPSOID:
		var cy := 0.5 * (float(c["ymin"]) + float(c["ymax"]))
		var ry := maxf(0.5 * (float(c["ymax"]) - float(c["ymin"])), 1e-4)
		var e := Vector3(l.x - float(c["cx"]), l.y - cy, l.z - float(c["cz"]))
		var erz: float = c["rzf"] if e.z >= 0.0 else c["rzb"]
		var k := Vector3(e.x / float(c["rx"]), e.y / ry, e.z / erz).length()
		var len := e.length()
		if k < 1e-9 or len < 1e-9:
			return [-minf(minf(c["rx"], ry), erz), xf * Vector3(c["cx"], cy, float(c["cz"]) - erz - offset)]
		var m := len / k + offset
		return [len * (1.0 - 1.0 / k), xf * (Vector3(c["cx"], cy, c["cz"]) + e / len * m)]
	var dx := l.x - float(c["cx"])
	var dz := l.z - float(c["cz"])
	var rz: float = c["rzf"] if dz >= 0.0 else c["rzb"]
	var r := sqrt(dx * dx + dz * dz)
	var ux := 0.0
	var uz := -1.0
	if r > 1e-9:
		ux = dx / r
		uz = dz / r
	var ex := ux / float(c["rx"])
	var ez := uz / rz
	var br := 1.0 / sqrt(ex * ex + ez * ez)
	var radial := r - br
	var y_sign := 1.0 if l.y > 0.5 * (float(c["ymin"]) + float(c["ymax"])) else -1.0
	var dys: float = l.y - float(c["ymax"]) if y_sign > 0.0 else float(c["ymin"]) - l.y
	var f := float(c["fillet"])
	var qx := radial + f
	var qy := dys + f
	var sd := radial
	var zone := 0
	if qx > 0.0 and qy > 0.0:
		sd = sqrt(qx * qx + qy * qy) - f
		zone = 1
	elif dys > 0.0:
		sd = dys
		zone = 2
	var np := l
	if zone == 0:
		np.x = float(c["cx"]) + ux * (br + offset)
		np.z = float(c["cz"]) + uz * (br + offset)
	elif zone == 2:
		np.y = float(c["ymax"]) + offset if y_sign > 0.0 else float(c["ymin"]) - offset
	else:
		var len := maxf(sd + f, 1e-9)
		var kk := offset - sd
		np.x = l.x + ux * (qx / len) * kk
		np.z = l.z + uz * (qx / len) * kk
		np.y = l.y + y_sign * (qy / len) * kk
	return [sd, xf * np]


## Deepest free-particle penetration into any body collider (diagnostics / tests).
func max_body_penetration_m() -> Dictionary:
	var worst := 0.0
	var label := ""
	var index := -1
	for i in _n:
		if _pinned[i] == 1:
			continue
		var p := particle_position(i)
		for c: Dictionary in _colliders:
			var sd := float(_collider_sd(c, p, 0.0)[0])
			if -sd > worst:
				worst = -sd
				label = str(c["label"])
				index = i
	return {"depth_m": worst, "label": label, "particle": index, "position": particle_position(index) if index >= 0 else Vector3.ZERO}


# ---------------------------------------------------------------------------
# Render mesh (single child MeshInstance3D, world-space vertices)
# ---------------------------------------------------------------------------

func _ensure_mesh() -> void:
	if _mesh_instance != null:
		return
	_mesh = ArrayMesh.new()
	_mesh_instance = MeshInstance3D.new()
	_mesh_instance.name = "WearableClothMesh"
	_mesh_instance.top_level = true
	_mesh_instance.mesh = _mesh
	var mat := StandardMaterial3D.new()
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.albedo_color = Color(0.45, 0.12, 0.1)
	_mesh_instance.material_override = mat
	add_child(_mesh_instance)
	_mesh_instance.global_transform = Transform3D.IDENTITY


func _update_mesh() -> void:
	if _mesh == null or _triangles.is_empty():
		return
	var verts := PackedVector3Array()
	verts.resize(_n)
	for i in _n:
		verts[i] = particle_position(i)
	var normals := PackedVector3Array()
	normals.resize(_n)
	for t in _triangles.size() / 3:
		var a := _triangles[t * 3]
		var b := _triangles[t * 3 + 1]
		var c := _triangles[t * 3 + 2]
		var fn := (verts[b] - verts[a]).cross(verts[c] - verts[a])
		normals[a] += fn
		normals[b] += fn
		normals[c] += fn
	for i in _n:
		normals[i] = normals[i].normalized() if normals[i].length_squared() > 1e-20 else Vector3.UP
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_INDEX] = _triangles
	_mesh.clear_surfaces()
	_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
