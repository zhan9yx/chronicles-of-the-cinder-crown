class_name SeedMountSaddleRuntime
extends RefCounted

## Godot 4.7 Universal Decoupled Swappable Mount Saddle Runtime.
##
## Consumes the canonical SSOT registry `data/asset_standards/mount_saddle_catalog.v1.json`
## matching `specs/assets/MOUNT_SADDLE_DECOUPLING_SPEC.md` and `MountSaddleRuntime.js`.
##
## Guarantees:
## - Dual-state mount support: bare wild form (`saddle_id = ""` or `"none"`) vs.
##   any of the 8 standalone parametrically conforming swappable saddles.
## - Parents the `DecoupledMountSaddle` Node3D directly onto the mount's animated
##   torso/spine bone (`torso`, `spine`, `chest`, `body`, `pelvis`, `abdomen`,
##   fallback `mount_node`) so saddles follow gait & breathing in rigid lockstep.
## - Strictly ZERO orphan nodes and ZERO RID leaks across repeated `attach_saddle`,
##   `swap_saddle`, and `strip_saddle` calls.

const SADDLE_NODE_NAME := "DecoupledMountSaddle"
const BARE_SADDLE_ID := "none"

const TORSO_BONE_PRIORITY := [
	"torso",
	"spine",
	"chest",
	"body",
	"pelvis",
	"abdomen",
	"trunk",
]

const CATALOG_CANDIDATE_PATHS := [
	"res://../data/asset_standards/mount_saddle_catalog.v1.json",
	"res://data/asset_standards/mount_saddle_catalog.v1.json",
]

## Palette & silhouette recipes for all 8 canonical swappable saddles (0 matte_voxel).
const SADDLE_THEMES := {
	"saddle_leather_scout": {
		"name_zh": "轻骑游侠皮鞍",
		"blanket": Color(0.184, 0.353, 0.220),
		"trim": Color(0.847, 0.780, 0.616),
		"seat": Color(0.486, 0.286, 0.157),
		"arch": Color(0.318, 0.176, 0.090),
		"metal": Color(0.831, 0.643, 0.220),
		"pommel_h": 0.075,
		"cantle_h": 0.100,
		"skirt_scale": 0.85,
		"seat_lift": 0.075,
		"has_bedroll": true,
	},
	"saddle_morningstar_knight": {
		"name_zh": "晨星骑士纹章战鞍",
		"blanket": Color(0.110, 0.247, 0.518),
		"trim": Color(0.894, 0.722, 0.247),
		"seat": Color(0.294, 0.161, 0.086),
		"arch": Color(0.561, 0.600, 0.659),
		"metal": Color(0.894, 0.722, 0.247),
		"pommel_h": 0.150,
		"cantle_h": 0.175,
		"skirt_scale": 1.18,
		"seat_lift": 0.090,
		"has_heraldry": true,
	},
	"saddle_caravan_pack": {
		"name_zh": "商队驼囊旅鞍",
		"blanket": Color(0.608, 0.153, 0.133),
		"trim": Color(0.851, 0.608, 0.180),
		"seat": Color(0.494, 0.329, 0.188),
		"arch": Color(0.345, 0.220, 0.114),
		"metal": Color(0.875, 0.694, 0.243),
		"pommel_h": 0.125,
		"cantle_h": 0.125,
		"skirt_scale": 1.02,
		"seat_lift": 0.100,
		"has_panniers": true,
	},
	"saddle_silverwoods_elven": {
		"name_zh": "银林精灵木雕鞍",
		"blanket": Color(0.114, 0.408, 0.278),
		"trim": Color(0.863, 0.769, 0.420),
		"seat": Color(0.561, 0.420, 0.294),
		"arch": Color(0.847, 0.808, 0.722),
		"metal": Color(0.831, 0.863, 0.902),
		"pommel_h": 0.125,
		"cantle_h": 0.150,
		"skirt_scale": 1.05,
		"seat_lift": 0.080,
		"has_elven_crest": true,
	},
	"saddle_copperanvil_iron": {
		"name_zh": "铜砧铆铁重战鞍",
		"blanket": Color(0.541, 0.141, 0.133),
		"trim": Color(0.208, 0.227, 0.259),
		"seat": Color(0.239, 0.137, 0.094),
		"arch": Color(0.322, 0.345, 0.380),
		"metal": Color(0.788, 0.482, 0.227),
		"pommel_h": 0.125,
		"cantle_h": 0.150,
		"skirt_scale": 0.96,
		"seat_lift": 0.090,
		"has_flank_plates": true,
	},
	"saddle_frostgate_fur": {
		"name_zh": "霜门狼毛寒境鞍",
		"blanket": Color(0.812, 0.839, 0.871),
		"trim": Color(0.922, 0.941, 0.961),
		"seat": Color(0.486, 0.529, 0.580),
		"arch": Color(0.294, 0.200, 0.133),
		"metal": Color(0.722, 0.549, 0.243),
		"pommel_h": 0.125,
		"cantle_h": 0.125,
		"skirt_scale": 1.05,
		"seat_lift": 0.085,
		"has_horn_pommel": true,
	},
	"saddle_steppe_nomad": {
		"name_zh": "草原彩毯游牧鞍",
		"blanket": Color(0.659, 0.231, 0.157),
		"trim": Color(0.149, 0.522, 0.541),
		"seat": Color(0.420, 0.243, 0.129),
		"arch": Color(0.361, 0.200, 0.102),
		"metal": Color(0.831, 0.643, 0.220),
		"pommel_h": 0.125,
		"cantle_h": 0.100,
		"skirt_scale": 1.00,
		"seat_lift": 0.080,
		"has_bow_case": true,
	},
	"saddle_noble_ceremonial": {
		"name_zh": "贵族鎏金礼仪鞍",
		"blanket": Color(0.561, 0.086, 0.141),
		"trim": Color(0.922, 0.753, 0.267),
		"seat": Color(0.561, 0.086, 0.141),
		"arch": Color(0.922, 0.753, 0.267),
		"metal": Color(0.988, 0.878, 0.475),
		"pommel_h": 0.150,
		"cantle_h": 0.175,
		"skirt_scale": 1.20,
		"seat_lift": 0.090,
		"has_filigree": true,
	},
}

var _catalog_loaded := false
var _catalog_data: Dictionary = {}
var _mounts_by_id: Dictionary = {}
var _saddles_by_id: Dictionary = {}


func load_catalog(explicit_path: String = "") -> Dictionary:
	if _catalog_loaded and explicit_path.is_empty():
		return _catalog_data

	var paths: Array[String] = []
	if not explicit_path.is_empty():
		paths.append(explicit_path)
	for p: String in CATALOG_CANDIDATE_PATHS:
		paths.append(p)
	# Also resolve absolute filesystem path relative to project root
	var abs_candidate := ProjectSettings.globalize_path("res://").path_join("../data/asset_standards/mount_saddle_catalog.v1.json").simplify_path()
	paths.append(abs_candidate)

	for p: String in paths:
		if not FileAccess.file_exists(p):
			continue
		var f := FileAccess.open(p, FileAccess.READ)
		if f == null:
			continue
		var txt := f.get_as_text()
		f.close()
		var parsed: Variant = JSON.parse_string(txt)
		if typeof(parsed) == TYPE_DICTIONARY and parsed.has("mounts"):
			_catalog_data = parsed
			_mounts_by_id.clear()
			_saddles_by_id.clear()
			for m: Variant in parsed.get("mounts", []):
				if typeof(m) == TYPE_DICTIONARY and m.has("id"):
					_mounts_by_id[str(m["id"])] = m
			for s: Variant in parsed.get("saddles", []):
				if typeof(s) == TYPE_DICTIONARY and s.has("id"):
					_saddles_by_id[str(s["id"])] = s
			_catalog_loaded = true
			return _catalog_data

	return {}


func is_rideable_mount(mount_id: String) -> bool:
	load_catalog()
	return _mounts_by_id.has(mount_id)


func get_mount_record(mount_id: String) -> Dictionary:
	load_catalog()
	return _mounts_by_id.get(mount_id, {})


func get_mount_socket(mount_id: String) -> Dictionary:
	var rec := get_mount_record(mount_id)
	if rec.has("mountSaddleSocket") and typeof(rec["mountSaddleSocket"]) == TYPE_DICTIONARY:
		return rec["mountSaddleSocket"].duplicate(true)
	return {}


func list_saddles() -> Array:
	load_catalog()
	if _catalog_data.has("saddles"):
		return _catalog_data["saddles"]
	return SADDLE_THEMES.keys()


func list_saddle_ids() -> Array[String]:
	var ids: Array[String] = []
	for k: String in SADDLE_THEMES.keys():
		ids.append(k)
	return ids


func find_torso_bone(mount_node: Node3D, preferred_bone: String = "") -> Node3D:
	if mount_node == null:
		return null

	if not preferred_bone.is_empty() and preferred_bone.to_lower() != "root":
		var exact := _find_descendant_ci(mount_node, preferred_bone)
		if exact != null:
			return exact

	for cand: String in TORSO_BONE_PRIORITY:
		var found := _find_descendant_ci(mount_node, cand)
		if found != null:
			return found

	return mount_node


func _find_descendant_ci(root_node: Node3D, target_name: String) -> Node3D:
	var want := target_name.to_lower()
	var stack: Array[Node] = []
	for ch: Node in root_node.get_children():
		stack.append(ch)
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur.name == SADDLE_NODE_NAME:
			continue
		if cur is Node3D and str(cur.name).to_lower() == want:
			return cur as Node3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_attached_saddle_node(mount_node: Node3D) -> Node3D:
	if mount_node == null:
		return null
	var stack: Array[Node] = [mount_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur != mount_node and cur is Node3D and cur.name == SADDLE_NODE_NAME:
			return cur as Node3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func get_attached_saddle_id(mount_node: Node3D) -> String:
	var node := _find_attached_saddle_node(mount_node)
	if node == null:
		return ""
	return str(node.get_meta("saddle_id", ""))


## Strips and immediately frees any decoupled saddle attached to `mount_node`
## (zero orphan nodes, zero leaked Mesh/Material RIDs).
func strip_saddle(mount_node: Node3D) -> Dictionary:
	if mount_node == null:
		return {"ok": false, "removed": false, "reason": "missing_mount_node"}

	var existing := _find_attached_saddle_node(mount_node)
	if existing == null:
		mount_node.set_meta("decoupled_saddle_id", "")
		return {"ok": true, "removed": false, "saddle_id": ""}

	var prev_id := str(existing.get_meta("saddle_id", ""))
	var parent_node := existing.get_parent()
	if parent_node != null:
		parent_node.remove_child(existing)
	# Deterministic immediate free guarantees 0 orphan nodes in headless tests & live swaps
	existing.free()
	mount_node.set_meta("decoupled_saddle_id", "")
	return {
		"ok": true,
		"removed": true,
		"previous_saddle_id": prev_id,
		"saddle_id": "",
	}


## Attaches a parametrically conforming decoupled saddle directly to the mount's
## animated torso bone node. Passing `""` or `"none"` strips cleanly to wild form.
func attach_saddle(mount_node: Node3D, saddle_id: String, socket_dict: Dictionary = {}) -> Dictionary:
	if mount_node == null:
		return {"ok": false, "reason": "missing_mount_node"}

	if saddle_id.is_empty() or saddle_id == BARE_SADDLE_ID:
		var stripped := strip_saddle(mount_node)
		return {
			"ok": bool(stripped.get("ok", false)),
			"saddle_id": "",
			"attached_bone": "",
			"stripped": bool(stripped.get("removed", false)),
		}

	if not SADDLE_THEMES.has(saddle_id):
		return {"ok": false, "reason": "unknown_saddle_id:" + saddle_id}

	# Always remove prior saddle before mounting new one (0 duplicates, 0 leaks)
	strip_saddle(mount_node)

	var mount_id := str(socket_dict.get("mountId", mount_node.get_meta("asset_id", mount_node.name)))
	var resolved_socket := get_mount_socket(mount_id)
	for k: Variant in socket_dict.keys():
		resolved_socket[k] = socket_dict[k]

	var torso_w := clampf(float(resolved_socket.get("torsoWidthM", 0.52)), 0.24, 1.85)
	var girth_h := clampf(float(resolved_socket.get("girthHeightM", 0.54)), 0.24, 1.85)
	var back_len := clampf(float(resolved_socket.get("backLengthM", 0.72)), 0.34, 1.85)
	var back_y := clampf(float(resolved_socket.get("torsoBackY", 1.20)), 0.48, 3.20)
	var hump_type := str(resolved_socket.get("humpType", "none"))
	var hump_clear := 0.0 if hump_type == "none" else clampf(float(resolved_socket.get("humpClearance", 0.14)), 0.06, 0.45)

	var preferred_bone := str(resolved_socket.get("torsoBoneName", "torso"))
	var target_bone := find_torso_bone(mount_node, preferred_bone)
	var is_root_fallback := (target_bone == mount_node)

	var anchor_pos := Vector3(0.0, back_y, float(resolved_socket.get("saddleAnchorZ", 0.0)))
	if not is_root_fallback:
		var al: Variant = resolved_socket.get("anchorLocal", null)
		if typeof(al) == TYPE_ARRAY and (al as Array).size() == 3:
			var arr := al as Array
			anchor_pos = Vector3(float(arr[0]), float(arr[1]), float(arr[2]))

	var theme: Dictionary = SADDLE_THEMES[saddle_id]
	var saddle_root := _build_parametric_saddle_node(
		saddle_id,
		theme,
		torso_w,
		girth_h,
		back_len,
		back_y,
		hump_type,
		hump_clear
	)
	saddle_root.position = anchor_pos

	var hump_lift := hump_clear * 0.32 if hump_type == "single" else 0.0
	var seat_offset := Vector3(0.0, float(theme.get("seat_lift", 0.085)) + hump_lift, 0.0)
	saddle_root.set_meta("saddle_id", saddle_id)
	saddle_root.set_meta("display_name_zh", str(theme.get("name_zh", saddle_id)))
	saddle_root.set_meta("attached_bone", str(target_bone.name))
	saddle_root.set_meta("rider_seat_offset", seat_offset)
	saddle_root.set_meta("hump_type", hump_type)

	target_bone.add_child(saddle_root)
	mount_node.set_meta("decoupled_saddle_id", saddle_id)

	return {
		"ok": true,
		"mount_id": mount_id,
		"saddle_id": saddle_id,
		"display_name_zh": str(theme.get("name_zh", saddle_id)),
		"attached_bone": str(target_bone.name),
		"attached_to_animated_bone": not is_root_fallback,
		"anchor_local": anchor_pos,
		"rider_seat_offset": seat_offset,
		"saddle_node": saddle_root,
	}


func swap_saddle(mount_node: Node3D, next_saddle_id: String, socket_dict: Dictionary = {}) -> Dictionary:
	return attach_saddle(mount_node, next_saddle_id, socket_dict)


func get_rider_seat_transform(mount_node: Node3D) -> Transform3D:
	var saddle := _find_attached_saddle_node(mount_node)
	if saddle == null:
		return Transform3D.IDENTITY
	var offset: Vector3 = saddle.get_meta("rider_seat_offset", Vector3(0.0, 0.085, 0.0))
	return saddle.global_transform.translated_local(offset)


## Builds a crisp, vertex-colored multi-part procedural micro-voxel saddle mesh
## parametrically conformed to the mount's barrel width, girth, back length, & hump.
func _build_parametric_saddle_node(
	saddle_id: String,
	theme: Dictionary,
	torso_w: float,
	girth_h: float,
	back_len: float,
	back_y: float,
	hump_type: String,
	hump_clear: float
) -> Node3D:
	var root := Node3D.new()
	root.name = SADDLE_NODE_NAME

	var half_w := torso_w * 0.5
	var eff_len := minf(back_len * 0.76, 0.54) if hump_type == "double" else clampf(back_len * 0.78, 0.38, 0.84)
	var half_z := eff_len * 0.5
	var blanket_half_z := half_z + 0.075
	var max_safe_drop := maxf(0.18, back_y - 0.18)
	var girth_drop := clampf(girth_h * 0.90, 0.22, max_safe_drop)
	var skirt_drop := clampf(minf(girth_drop * 0.62, 0.46) * float(theme.get("skirt_scale", 1.0)), 0.12, maxf(0.14, girth_drop - 0.04))
	var stirrup_drop := clampf(minf(minf(girth_drop * 0.78, back_y * 0.54), 0.58), 0.16, 0.62)
	var hump_lift := hump_clear * 0.32 if hump_type == "single" else 0.0

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var c_blanket: Color = theme["blanket"]
	var c_trim: Color = theme["trim"]
	var c_seat: Color = theme["seat"]
	var c_arch: Color = theme["arch"]
	var c_metal: Color = theme["metal"]

	# 1. Dorsal saddle pad / blanket top (flush on y = 0 + hump_lift)
	_append_box(st, Vector3(0.0, hump_lift + 0.015, 0.0), Vector3(torso_w + 0.06, 0.035, blanket_half_z * 2.0), c_blanket)

	# 2. Left & right draped skirts + decorative bottom trim
	for side: float in [-1.0, 1.0]:
		var sx := side * (half_w + 0.025)
		_append_box(st, Vector3(sx, hump_lift - skirt_drop * 0.5, 0.0), Vector3(0.03, skirt_drop, blanket_half_z * 2.0), c_blanket)
		_append_box(st, Vector3(sx, hump_lift - skirt_drop + 0.015, 0.0), Vector3(0.034, 0.03, blanket_half_z * 2.02), c_trim)

		# 3. Belly girth cinch side straps + buckle
		var girth_z := half_z * 0.28
		var gx := side * (half_w + 0.032)
		_append_box(st, Vector3(gx, -girth_drop * 0.5, girth_z), Vector3(0.025, girth_drop, 0.05), c_arch)
		_append_box(st, Vector3(gx, -girth_drop * 0.65, girth_z), Vector3(0.032, 0.05, 0.06), c_metal)

		# 4. Stirrup leather & stirrup iron
		var stirrup_x := side * (half_w + 0.06)
		var stirrup_z := half_z * 0.16
		_append_box(st, Vector3(stirrup_x, -stirrup_drop * 0.5, stirrup_z), Vector3(0.02, stirrup_drop, 0.028), c_arch)
		_append_box(st, Vector3(stirrup_x, -stirrup_drop, stirrup_z), Vector3(0.03, 0.025, 0.075), c_metal)
		_append_box(st, Vector3(stirrup_x, -stirrup_drop + 0.035, stirrup_z - 0.03), Vector3(0.025, 0.06, 0.02), c_metal)
		_append_box(st, Vector3(stirrup_x, -stirrup_drop + 0.035, stirrup_z + 0.03), Vector3(0.025, 0.06, 0.02), c_metal)

	# Underside belly cinch strap bridge
	_append_box(st, Vector3(0.0, -girth_drop, half_z * 0.28), Vector3(torso_w + 0.06, 0.025, 0.05), c_arch)

	# 5. Sculpted Seat Tree + Raised Front Pommel (+Z) + Curved Rear Cantle (-Z)
	var seat_w := maxf(0.20, torso_w * 0.78)
	_append_box(st, Vector3(0.0, hump_lift + 0.05, 0.0), Vector3(seat_w, 0.05, eff_len), c_seat)
	var pommel_h := float(theme.get("pommel_h", 0.10))
	var cantle_h := float(theme.get("cantle_h", 0.12))
	_append_box(st, Vector3(0.0, hump_lift + 0.05 + pommel_h * 0.5, half_z), Vector3(seat_w * 0.75, pommel_h, 0.06), c_arch)
	_append_box(st, Vector3(0.0, hump_lift + 0.05 + pommel_h, half_z), Vector3(seat_w * 0.55, 0.028, 0.065), c_metal)
	_append_box(st, Vector3(0.0, hump_lift + 0.05 + cantle_h * 0.5, -half_z), Vector3(seat_w * 0.90, cantle_h, 0.065), c_arch)
	_append_box(st, Vector3(0.0, hump_lift + 0.05 + cantle_h, -half_z), Vector3(seat_w * 0.80, 0.028, 0.07), c_metal)

	# 6. Signature saddle-style props
	if bool(theme.get("has_bedroll", false)):
		_append_box(st, Vector3(0.0, hump_lift + 0.09, -half_z - 0.055), Vector3(minf(torso_w * 0.85, 0.44), 0.07, 0.07), c_trim)
	if bool(theme.get("has_panniers", false)):
		for side: float in [-1.0, 1.0]:
			_append_box(st, Vector3(side * (half_w + 0.095), hump_lift - 0.09, -0.02), Vector3(0.10, 0.15, eff_len * 0.65), c_seat)
		_append_box(st, Vector3(0.0, hump_lift + 0.08, half_z + 0.06), Vector3(0.055, 0.065, 0.055), c_metal)
	if bool(theme.get("has_bow_case", false)):
		_append_box(st, Vector3(-(half_w + 0.065), hump_lift - 0.06, -0.02), Vector3(0.045, 0.08, eff_len * 0.75), c_seat)
	if bool(theme.get("has_flank_plates", false)):
		for side: float in [-1.0, 1.0]:
			_append_box(st, Vector3(side * (half_w + 0.055), hump_lift - 0.04, 0.0), Vector3(0.03, 0.075, eff_len * 0.7), c_arch)

	st.generate_normals()
	var mesh: ArrayMesh = st.commit()

	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.74
	mat.metallic = 0.14

	var mi := MeshInstance3D.new()
	mi.name = "SaddleMesh_" + saddle_id
	mi.mesh = mesh
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	root.add_child(mi)

	# Keep a clean rider seat marker node for gameplay/camera mounting
	var seat_marker := Marker3D.new()
	seat_marker.name = "RiderSeatAnchor"
	seat_marker.position = Vector3(0.0, float(theme.get("seat_lift", 0.085)) + hump_lift, 0.0)
	root.add_child(seat_marker)

	return root


func _append_box(st: SurfaceTool, center: Vector3, size: Vector3, color: Color) -> void:
	var h := size * 0.5
	var x0 := center.x - h.x
	var x1 := center.x + h.x
	var y0 := center.y - h.y
	var y1 := center.y + h.y
	var z0 := center.z - h.z
	var z1 := center.z + h.z

	var p000 := Vector3(x0, y0, z0)
	var p100 := Vector3(x1, y0, z0)
	var p110 := Vector3(x1, y1, z0)
	var p010 := Vector3(x0, y1, z0)
	var p001 := Vector3(x0, y0, z1)
	var p101 := Vector3(x1, y0, z1)
	var p111 := Vector3(x1, y1, z1)
	var p011 := Vector3(x0, y1, z1)

	# Top (+Y), Bottom (-Y), Front (+Z), Back (-Z), Right (+X), Left (-X) with subtle directional shading
	_append_quad(st, p011, p111, p110, p010, color.lightened(0.08))
	_append_quad(st, p000, p100, p101, p001, color.darkened(0.22))
	_append_quad(st, p001, p101, p111, p011, color)
	_append_quad(st, p100, p000, p010, p110, color.darkened(0.12))
	_append_quad(st, p101, p100, p110, p111, color.lightened(0.03))
	_append_quad(st, p000, p001, p011, p010, color.darkened(0.08))


func _append_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(d)
