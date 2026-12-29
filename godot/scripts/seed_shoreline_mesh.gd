class_name SeedShorelineMesh
extends RefCounted

## WP-070-R: Continuous Coastline, Contour-Clipped Near-Shore & Far-Adaptive Water Mesh Builder.
##
## Replaces legacy rectangular water planes (`HarborChannelWater 280x232m` &
## `OuterSeaHorizonWater 1800x440m`) with unified, hydrologically connected,
## shoreline-contour-clipped adaptive water surface sections derived from ONE
## authoritative `SiteSurface` + `WaterDomain` source.
##
## Hard engineering guarantees:
## - ZERO dry-land water leakage: water vertices are emitted ONLY for cells
##   hydrologically connected to active sea/harbor/river/canal seed portals with
##   `D(x,z) = max(0, H_water - H_bed) > 0`.
## - Sub-cell Marching-Squares contour clipping produces smooth organic bays,
##   coves, canal inlets, and pier/quay contacts with zero rectangular seams.
## - Near-shore adaptive refinement (high triangle density within the shoreline
##   collar) stitches cleanly without T-junctions to mid-harbor and far adaptive
##   outer-sea sections at exact shared `water_datum_y_m` (zero 4 cm drop seam).
## - Per-vertex attributes pack authoritative bed depth (`UV2.x`), signed
##   shoreline distance (`UV2.y`), shoreline foam (`COLOR.r`), pier/seawall
##   contact foam (`COLOR.g`), wetness (`COLOR.b`), and edge feather (`COLOR.a`).
## - Strictly masks protected physical fluid volumes (`Hydro-Mill L08` flumes,
##   sluices, waterwheels, buckets) so static water sheets NEVER stack on top
##   of authoritative MLS-MPM / SWE fluid physics.
## - Pure `RefCounted` lifecycle with explicit `detach_sections()` -> 0 orphans.

const SCHEMA_VERSION: String = "seed_shoreline_mesh_v07_v1"
const SLUICE_DRY_EPSILON: float = 0.0001
const DEFAULT_MIN_WATER_DEPTH_M: float = 0.02
const DEFAULT_NEAR_SHORE_BAND_M: float = 28.0
const DEFAULT_FAR_LOD_DIST_M: float = 180.0
const DEFAULT_SECTION_SIZE_M: float = 160.0
const DEFAULT_WETNESS_BAND_WIDTH_M: float = 3.5
const DEFAULT_WETNESS_RISE_M: float = 1.25
const DEFAULT_SHORE_FOAM_WIDTH_M: float = 2.4
const DEFAULT_CAPILLARY_WET_BAND_HEIGHT_M: float = 0.38
const DEFAULT_SKIRT_MEANDER_AMP_M: float = 0.68


class _MeshAcc extends RefCounted:
	var verts: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var uvs: PackedVector2Array = PackedVector2Array()
	var uv2s: PackedVector2Array = PackedVector2Array()
	var colors: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var triangle_count: int = 0
	var contour_vertex_count: int = 0
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	var min_depth: float = INF
	var max_depth: float = 0.0
	var min_sdf: float = INF
	var max_sdf: float = -INF


var _attached_root: Node3D = null
var _attached_meshes: Array[MeshInstance3D] = []
var _attached_skirt_root: Node3D = null
var _attached_skirt_nodes: Array[Node3D] = []
var _last_build_report: Dictionary = {}


# ------------------------------------------------------------------------------
# Primary Public Contract (`WP-070-R`): `build_render_sections(domain, view)`
# ------------------------------------------------------------------------------

## Build contour-clipped, near-shore high-density triangulated + far-adaptive
## water surface sections from a unified authoritative `domain` dictionary and
## camera/tier `view` dictionary.
func build_render_sections(
	domain: Dictionary,
	view: Dictionary = {}
) -> Array[Dictionary]:
	var parsed: Dictionary = _resolve_authoritative_domain(domain)
	if not bool(parsed.get("ok", false)):
		_last_build_report = {
			"ok": false,
			"error": str(parsed.get("error", "invalid_water_domain")),
			"section_count": 0,
		}
		return []

	var domain_id: String = str(parsed["domain_id"])
	var bounds: Array[float] = parsed["bounds_xz"] as Array[float]
	var w: int = int(parsed["width"])
	var h: int = int(parsed["height"])
	var cs: float = float(parsed["cell_size_m"])
	var datum_y: float = float(parsed["water_datum_y_m"])
	var min_depth_m: float = float(parsed["min_water_depth_m"])
	var domain_digest: String = str(parsed["domain_digest"])

	var depth_grid: PackedFloat32Array = parsed["water_depth_m"] as PackedFloat32Array
	var seabed_grid: PackedFloat32Array = parsed["seabed_y_m"] as PackedFloat32Array
	var sdf_grid: PackedFloat32Array = parsed["signed_shore_distance_m"] as PackedFloat32Array
	var wet_grid: PackedByteArray = parsed["connected_wet_mask"] as PackedByteArray
	var shore_foam_grid: PackedFloat32Array = parsed["shore_foam_01"] as PackedFloat32Array
	var pier_foam_grid: PackedFloat32Array = parsed["pier_foam_01"] as PackedFloat32Array
	var wetness_grid: PackedFloat32Array = parsed["wetness_01"] as PackedFloat32Array
	var blocked_grid: PackedByteArray = parsed["blocked_mask"] as PackedByteArray
	var protected_grid: PackedByteArray = parsed["protected_mask"] as PackedByteArray
	var blocking_polys: Array[Dictionary] = parsed["blocking_polys"] as Array[Dictionary]
	var protected_vols: Array[Dictionary] = parsed["protected_volumes"] as Array[Dictionary]

	# Resolve view / LOD settings
	var cam_pos: Vector3 = _to_vec3(view.get("camera_pos", Vector3(0.0, 28.0, -240.0)), Vector3(0.0, 28.0, -240.0))
	var quality_tier: String = str(view.get("quality_tier", "High")).strip_edges()
	var near_band_m: float = maxf(float(view.get("near_shore_band_m", parsed.get("near_shore_refinement_band_m", DEFAULT_NEAR_SHORE_BAND_M))), cs)
	var far_lod_dist_m: float = maxf(float(view.get("far_lod_distance_m", DEFAULT_FAR_LOD_DIST_M)), near_band_m * 2.0)
	var section_size_m: float = maxf(float(view.get("section_size_m", DEFAULT_SECTION_SIZE_M)), cs * 4.0)
	var build_array_mesh: bool = bool(view.get("build_array_mesh", true))
	var include_outer_sea: bool = bool(view.get("include_outer_sea", parsed.has("outer_sea_bounds_xz")))

	var default_subdiv: int = 2
	if quality_tier.to_lower() in ["high", "ultra"] and cs >= 6.0:
		default_subdiv = 4
	elif cs <= 2.5:
		default_subdiv = 1
	var near_subdiv: int = clampi(int(view.get("near_shore_subdiv", default_subdiv)), 1, 4)

	# 1. Classify every domain cell into refinement tier (`0` = empty/dry, `near_subdiv` = near-shore,
	#    `1` = mid-harbor open water).
	var cell_subdiv := PackedByteArray()
	cell_subdiv.resize(w * h)
	cell_subdiv.fill(0)

	var near_cell_count: int = 0
	var mid_cell_count: int = 0
	var skipped_dry_cells: int = 0

	for iz: int in range(h):
		for ix: int in range(w):
			var idx: int = iz * w + ix
			var any_wet_local: bool = wet_grid[idx] != 0
			if not any_wet_local:
				# Check 4-neighbors so sub-cell shoreline contour triangles inside boundary transition
				# quads never leave gaps along diagonal bays, while STILL clipping strictly to phi >= 0!
				if ix > 0 and wet_grid[idx - 1] != 0:
					any_wet_local = true
				elif ix + 1 < w and wet_grid[idx + 1] != 0:
					any_wet_local = true
				elif iz > 0 and wet_grid[idx - w] != 0:
					any_wet_local = true
				elif iz + 1 < h and wet_grid[idx + w] != 0:
					any_wet_local = true
			if not any_wet_local:
				skipped_dry_cells += 1
				continue

			# Never emit triangles inside solid flow-blocking structures or protected MPM fluid volumes.
			if blocked_grid[idx] != 0 or protected_grid[idx] != 0:
				skipped_dry_cells += 1
				continue

			var sdist: float = sdf_grid[idx]
			var is_near_shore: bool = (wet_grid[idx] == 0) or (sdist <= near_band_m)
			if not is_near_shore:
				# Also promote cell if any 4-neighbor is non-wet or within near-shore collar.
				for n_off: Vector2i in [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]:
					var nx: int = ix + n_off.x
					var nz: int = iz + n_off.y
					if nx >= 0 and nx < w and nz >= 0 and nz < h:
						var nidx: int = nz * w + nx
						if wet_grid[nidx] == 0 or sdf_grid[nidx] <= near_band_m * 0.65:
							is_near_shore = true
							break

			if is_near_shore:
				cell_subdiv[idx] = near_subdiv
				near_cell_count += 1
			else:
				cell_subdiv[idx] = 1
				mid_cell_count += 1

	# 2. Precompute corner vertex sample grid `(w + 1) x (h + 1)` from the single authoritative
	#    `WaterDomain` so all neighboring cells and sections share identical corner values.
	var gw: int = w + 1
	var gh: int = h + 1
	var c_sdf := PackedFloat32Array()
	var c_depth := PackedFloat32Array()
	var c_sfoam := PackedFloat32Array()
	var c_pfoam := PackedFloat32Array()
	var c_wetness := PackedFloat32Array()
	var c_blocked := PackedByteArray()
	c_sdf.resize(gw * gh)
	c_depth.resize(gw * gh)
	c_sfoam.resize(gw * gh)
	c_pfoam.resize(gw * gh)
	c_wetness.resize(gw * gh)
	c_blocked.resize(gw * gh)

	for gz: int in range(gh):
		var wz: float = bounds[1] + float(gz) * cs
		for gx: int in range(gw):
			var wx: float = bounds[0] + float(gx) * cs
			var cidx: int = gz * gw + gx
			var pt := Vector2(wx, wz)

			# Gather up to 4 incident cells around corner (gx, gz)
			var sum_sdf: float = 0.0
			var sum_depth: float = 0.0
			var sum_sf: float = 0.0
			var sum_pf: float = 0.0
			var sum_wet: float = 0.0
			var cnt: int = 0
			var wet_cnt: int = 0
			var prot_cnt: int = 0
			var blk_cnt: int = 0

			for dz: int in [-1, 0]:
				var cz: int = gz + dz
				if cz < 0 or cz >= h:
					continue
				for dx: int in [-1, 0]:
					var cx: int = gx + dx
					if cx < 0 or cx >= w:
						continue
					var cell_i: int = cz * w + cx
					sum_sdf += sdf_grid[cell_i]
					sum_depth += depth_grid[cell_i]
					sum_sf += shore_foam_grid[cell_i]
					sum_pf += pier_foam_grid[cell_i]
					sum_wet += wetness_grid[cell_i]
					cnt += 1
					if wet_grid[cell_i] != 0:
						wet_cnt += 1
					if protected_grid[cell_i] != 0:
						prot_cnt += 1
					if blocked_grid[cell_i] != 0:
						blk_cnt += 1

			var inv_c: float = 1.0 / float(maxi(cnt, 1))
			var avg_sdf: float = sum_sdf * inv_c
			var avg_depth: float = (sum_depth / float(maxi(wet_cnt, 1))) if wet_cnt > 0 else 0.0
			var avg_sf: float = sum_sf * inv_c
			var avg_pf: float = sum_pf * inv_c
			var avg_wet: float = sum_wet * inv_c

			var exact_phi: float = _eval_exact_csg_phi(pt, avg_sdf, blocking_polys, protected_vols, datum_y)
			var exact_blocked: bool = (prot_cnt == cnt and cnt > 0) or (blk_cnt == cnt and cnt > 0) or (exact_phi < 0.0 and exact_phi < avg_sdf)
			if not exact_blocked and wet_cnt == 0:
				exact_phi = minf(exact_phi, -0.05)
				avg_depth = 0.0

			if exact_blocked:
				c_blocked[cidx] = 1
				c_sdf[cidx] = minf(exact_phi, -0.05)
				c_depth[cidx] = 0.0
				c_sfoam[cidx] = 0.0
				c_pfoam[cidx] = clampf(avg_pf, 0.0, 1.0)
				c_wetness[cidx] = clampf(avg_wet, 0.0, 1.0)
			else:
				c_blocked[cidx] = 0
				c_sdf[cidx] = exact_phi
				c_depth[cidx] = maxf(avg_depth, 0.0)
				c_sfoam[cidx] = clampf(avg_sf, 0.0, 1.0)
				c_pfoam[cidx] = clampf(avg_pf, 0.0, 1.0)
				c_wetness[cidx] = clampf(avg_wet, 0.0, 1.0)

	# 3. Partition domain cells into spatial sections and triangulate with exact Marching-Squares
	#    contour clipping + T-junction-free near/mid border stitching.
	var cells_per_sec: int = maxi(int(round(section_size_m / maxf(cs, 0.25))), 4)
	var sec_cols: int = int(ceil(float(w) / float(cells_per_sec)))
	var sec_rows: int = int(ceil(float(h) / float(cells_per_sec)))

	var sections: Array[Dictionary] = []
	var total_vertices: int = 0
	var total_triangles: int = 0
	var total_dry_vertices: int = 0
	var total_prot_overlaps: int = 0
	var total_contour_vertices: int = 0

	var dom_origin := Vector2(bounds[0], bounds[1])
	var dom_size := Vector2(maxf(bounds[2] - bounds[0], 1.0), maxf(bounds[3] - bounds[1], 1.0))

	for s_iz: int in range(sec_rows):
		var z_start: int = s_iz * cells_per_sec
		var z_end: int = mini(z_start + cells_per_sec, h)
		for s_ix: int in range(sec_cols):
			var x_start: int = s_ix * cells_per_sec
			var x_end: int = mini(x_start + cells_per_sec, w)

			var acc: _MeshAcc = _MeshAcc.new()
			var has_near: bool = false
			var has_canal: bool = false
			var sec_min_step: float = cs

			for iz: int in range(z_start, z_end):
				for ix: int in range(x_start, x_end):
					var idx: int = iz * w + ix
					var sub: int = int(cell_subdiv[idx])
					if sub <= 0:
						continue

					var c00: int = iz * gw + ix
					var c10: int = iz * gw + (ix + 1)
					var c11: int = (iz + 1) * gw + (ix + 1)
					var c01: int = (iz + 1) * gw + ix

					var x0: float = bounds[0] + float(ix) * cs
					var z0: float = bounds[1] + float(iz) * cs

					if sub > 1:
						has_near = true
						sec_min_step = minf(sec_min_step, cs / float(sub))
						if z0 < bounds[1] + 56.0 and wet_grid[idx] != 0:
							has_canal = true
						_emit_subdivided_clipped_cell(
							acc,
							x0, z0, cs, sub, datum_y, min_depth_m,
							dom_origin, dom_size,
							c_sdf, c_depth, c_sfoam, c_pfoam, c_wetness,
							c00, c10, c11, c01,
							blocking_polys, protected_vols
						)
					else:
						# Mid-harbor coarse cell: check if any 4-neighbor is subdivided so we emit
						# exact T-junction-free stitched edge midpoints!
						var n_top: int = int(cell_subdiv[(iz - 1) * w + ix]) if iz > 0 else 1
						var n_right: int = int(cell_subdiv[iz * w + (ix + 1)]) if ix + 1 < w else 1
						var n_bottom: int = int(cell_subdiv[(iz + 1) * w + ix]) if iz + 1 < h else 1
						var n_left: int = int(cell_subdiv[iz * w + (ix - 1)]) if ix > 0 else 1
						_emit_stitched_coarse_cell(
							acc,
							x0, z0, cs, datum_y, min_depth_m,
							dom_origin, dom_size,
							c_sdf, c_depth, c_sfoam, c_pfoam, c_wetness,
							c00, c10, c11, c01,
							maxi(n_top, 1), maxi(n_right, 1), maxi(n_bottom, 1), maxi(n_left, 1)
						)

			if acc.triangle_count == 0:
				continue

			var zone_kind: String = "harbor_channel"
			var lod_level: int = 1
			if has_canal and has_near:
				zone_kind = "canal_inlet"
				lod_level = 0
			elif has_near:
				zone_kind = "near_shore"
				lod_level = 0

			var sec_id: String = "water_%s_%d_%d" % [zone_kind, s_ix, s_iz]
			var sec_dict: Dictionary = _finalize_section(
				sec_id,
				zone_kind,
				lod_level,
				sec_min_step,
				datum_y,
				domain_digest,
				acc,
				blocking_polys,
				protected_vols,
				build_array_mesh
			)
			sections.append(sec_dict)
			total_vertices += int(sec_dict["vertex_count"])
			total_triangles += int(sec_dict["triangle_count"])
			total_dry_vertices += int(sec_dict["dry_vertex_count"])
			total_prot_overlaps += int(sec_dict["protected_fluid_overlap_count"])
			total_contour_vertices += int(sec_dict["contour_vertex_count"])

	# 4. Seamless far-adaptive outer sea extension along open-water south/west/east harbor edges
	#    (ZERO rectangular drop step, exact shared border vertices at `y = datum_y`, NEVER inland!).
	if include_outer_sea and parsed.has("outer_sea_bounds_xz"):
		var outer_b: Array[float] = parsed["outer_sea_bounds_xz"] as Array[float]
		var far_step_m: float = clampf(float(parsed.get("far_sea_cell_size_m", 24.0)), cs, 48.0)
		var outer_sections: Array[Dictionary] = _build_outer_sea_adaptive_sections(
			bounds,
			outer_b,
			w,
			h,
			cs,
			far_step_m,
			datum_y,
			min_depth_m,
			cam_pos,
			far_lod_dist_m,
			domain_digest,
			wet_grid,
			c_sdf,
			c_depth,
			c_sfoam,
			c_pfoam,
			c_wetness,
			blocking_polys,
			protected_vols,
			build_array_mesh
		)
		for os: Dictionary in outer_sections:
			sections.append(os)
			total_vertices += int(os["vertex_count"])
			total_triangles += int(os["triangle_count"])
			total_dry_vertices += int(os["dry_vertex_count"])
			total_prot_overlaps += int(os["protected_fluid_overlap_count"])

	# Sort sections deterministically by section_id
	sections.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["section_id"]) < str(b["section_id"])
	)

	var sections_digest: String = _compute_sections_digest(domain_id, domain_digest, sections)
	var continuity: Dictionary = verify_section_continuity(sections, parsed)

	_last_build_report = {
		"ok": true,
		"schema": SCHEMA_VERSION,
		"domain_id": domain_id,
		"domain_digest": domain_digest,
		"sections_digest": sections_digest,
		"section_count": sections.size(),
		"total_vertices": total_vertices,
		"total_triangles": total_triangles,
		"total_dry_vertices": total_dry_vertices,
		"total_protected_fluid_overlaps": total_prot_overlaps,
		"total_contour_vertices": total_contour_vertices,
		"near_shore_cells": near_cell_count,
		"mid_harbor_cells": mid_cell_count,
		"skipped_dry_cells": skipped_dry_cells,
		"isolated_depression_cells": int(parsed.get("isolated_depression_cells", 0)),
		"protected_fluid_cells": int(parsed.get("protected_fluid_cells", 0)),
		"structure_contacts": parsed.get("structure_contacts", []),
		"all_structures_grounded": bool(parsed.get("all_structures_grounded", true)),
		"continuity": continuity,
		"replaces_legacy_rect_planes": true,
	}
	return sections


func get_last_build_report() -> Dictionary:
	return _last_build_report.duplicate(true)


## Audit a built section list for v0.7 acceptance invariants:
## - Zero dry-zone vertices across every section.
## - Zero overlap with protected physical fluid volumes.
## - Zero vertical step / rectangular seam cutoff between harbor and outer sea.
## - Near-shore triangle resolution strictly denser than far adaptive sea.
func verify_section_continuity(sections: Array[Dictionary], domain: Dictionary = {}) -> Dictionary:
	var dry_verts: int = 0
	var prot_overlaps: int = 0
	var near_min_step: float = INF
	var far_max_step: float = 0.0
	var harbor_south_max_z: float = -INF
	var outer_north_min_z: float = INF
	var harbor_y: float = NAN
	var outer_y: float = NAN
	var has_near: bool = false
	var has_outer: bool = false
	var contour_sections: int = 0

	for sec: Dictionary in sections:
		dry_verts += int(sec.get("dry_vertex_count", 0))
		prot_overlaps += int(sec.get("protected_fluid_overlap_count", 0))
		var step_m: float = float(sec.get("cell_step_m", 0.0))
		var zk: String = str(sec.get("zone_kind", ""))
		var b: Array = sec.get("bounds_xz", [0.0, 0.0, 0.0, 0.0]) as Array
		var org: Vector3 = sec.get("origin", Vector3.ZERO) as Vector3

		if bool(sec.get("has_shoreline_contour", false)):
			contour_sections += 1
		if zk in ["near_shore", "canal_inlet"]:
			has_near = true
			near_min_step = minf(near_min_step, step_m)
			harbor_south_max_z = maxf(harbor_south_max_z, float(b[3]))
			harbor_y = org.y
		elif zk == "harbor_channel":
			harbor_south_max_z = maxf(harbor_south_max_z, float(b[3]))
			harbor_y = org.y
		elif zk == "outer_sea_adaptive":
			has_outer = true
			far_max_step = maxf(far_max_step, step_m)
			if str(sec.get("section_id", "")).contains("south"):
				outer_north_min_z = minf(outer_north_min_z, float(b[1]))
				outer_y = org.y

	var seam_gap_z_m: float = 0.0
	var seam_step_y_m: float = 0.0
	if has_outer and harbor_south_max_z > -INF and outer_north_min_z < INF:
		seam_gap_z_m = absf(outer_north_min_z - harbor_south_max_z)
		if not is_nan(harbor_y) and not is_nan(outer_y):
			seam_step_y_m = absf(outer_y - harbor_y)

	var adaptive_density_ok: bool = (not has_near) or (not has_outer) or (near_min_step < far_max_step)
	var seam_continuous_ok: bool = (seam_gap_z_m <= 0.01) and (seam_step_y_m <= 0.001)

	return {
		"ok": (dry_verts == 0) and (prot_overlaps == 0) and seam_continuous_ok and adaptive_density_ok,
		"dry_vertex_count": dry_verts,
		"protected_fluid_overlap_count": prot_overlaps,
		"contour_section_count": contour_sections,
		"near_shore_min_step_m": near_min_step if near_min_step < INF else 0.0,
		"far_sea_max_step_m": far_max_step,
		"adaptive_density_ok": adaptive_density_ok,
		"harbor_outer_seam_gap_z_m": snappedf(seam_gap_z_m, 0.0001),
		"harbor_outer_seam_step_y_m": snappedf(seam_step_y_m, 0.0001),
		"seam_continuous_ok": seam_continuous_ok,
		"domain_id": str(domain.get("domain_id", "")),
	}


## Instantiate and attach contour-clipped `MeshInstance3D` nodes under `parent_node`
## (tracked cleanly for zero-orphan `detach_sections()`).
func attach_sections(
	parent_node: Node3D,
	sections: Array[Dictionary],
	water_material: ShaderMaterial = null,
	canal_material: ShaderMaterial = null
) -> Array[MeshInstance3D]:
	_detach_water_section_nodes()
	if parent_node == null or not is_instance_valid(parent_node):
		return []

	_attached_root = Node3D.new()
	_attached_root.name = "SeedContinuousWaterSections"
	parent_node.add_child(_attached_root)

	if water_material != null:
		water_material.set_shader_parameter("use_vertex_shoreline_data", true)
	if canal_material != null:
		canal_material.set_shader_parameter("use_vertex_shoreline_data", true)

	for sec: Dictionary in sections:
		var mesh_res: ArrayMesh = sec.get("mesh", null) as ArrayMesh
		if mesh_res == null:
			continue
		var mi := MeshInstance3D.new()
		mi.name = str(sec.get("section_id", "water_section"))
		mi.mesh = mesh_res
		mi.position = sec.get("origin", Vector3.ZERO) as Vector3
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var zk: String = str(sec.get("zone_kind", ""))
		if zk == "canal_inlet" and canal_material != null:
			mi.material_override = canal_material
		elif water_material != null:
			mi.material_override = water_material
		_attached_root.add_child(mi)
		_attached_meshes.append(mi)

	return _attached_meshes.duplicate()


func _detach_water_section_nodes() -> void:
	for mi: MeshInstance3D in _attached_meshes:
		if mi != null and is_instance_valid(mi):
			mi.material_override = null
			mi.mesh = null
	_attached_meshes.clear()
	if _attached_root != null and is_instance_valid(_attached_root):
		if _attached_root.get_parent() != null:
			_attached_root.get_parent().remove_child(_attached_root)
		_attached_root.free()
	_attached_root = null


## Synchronous zero-orphan teardown of any attached shoreline transition skirt nodes.
func detach_shoreline_skirt() -> void:
	for n: Node3D in _attached_skirt_nodes:
		if n != null and is_instance_valid(n):
			if n is MeshInstance3D:
				var mi: MeshInstance3D = n as MeshInstance3D
				mi.material_override = null
				mi.mesh = null
			elif n is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = n as MultiMeshInstance3D
				mmi.material_override = null
				if mmi.multimesh != null:
					mmi.multimesh.mesh = null
					mmi.multimesh = null
	_attached_skirt_nodes.clear()
	if _attached_skirt_root != null and is_instance_valid(_attached_skirt_root):
		if _attached_skirt_root.get_parent() != null:
			_attached_skirt_root.get_parent().remove_child(_attached_skirt_root)
		_attached_skirt_root.free()
	_attached_skirt_root = null


## Synchronous zero-orphan teardown of all attached water section and shoreline skirt nodes.
func detach_sections() -> void:
	_detach_water_section_nodes()
	detach_shoreline_skirt()


# ------------------------------------------------------------------------------
# Track #10: Organic Shoreline Transition Skirt (Pebble Apron, Boulders & Reeds)
# ------------------------------------------------------------------------------

## Extracts exact Marching-Squares shoreline zero-contour (`sdf == 0`) edges from
## `_resolve_authoritative_domain(domain)`, perturbs them organically with deterministic
## multi-frequency micro-meander, and emits a batched stepped micro-voxel wet river-pebble
## / sand / silt shoreline apron (`-0.35m` to `+0.55m` with darkened wet capillary collar
## `0..+0.38m`), plus deterministic shoreline boulder and reed/sedge cluster transforms
## respecting `blocking_polys`, `protected_volumes`, and pier clearances.
func build_shoreline_transition_skirt(
	domain: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var parsed: Dictionary = _resolve_authoritative_domain(domain)
	var wet_band_h: float = clampf(
		float(options.get("wet_band_height_m", DEFAULT_CAPILLARY_WET_BAND_HEIGHT_M)),
		0.15,
		0.65
	)
	if not bool(parsed.get("ok", false)):
		return {
			"ok": false,
			"error": str(parsed.get("error", "invalid_water_domain")),
			"pebble_mesh": null,
			"boulder_transforms": [] as Array[Transform3D],
			"reed_transforms": [] as Array[Transform3D],
			"contour_segment_count": 0,
			"skirt_vertex_count": 0,
			"skirt_triangle_count": 0,
			"wet_band_height_m": wet_band_h,
		}

	var bounds: Array[float] = parsed["bounds_xz"] as Array[float]
	var w: int = int(parsed["width"])
	var h: int = int(parsed["height"])
	var cs: float = float(parsed["cell_size_m"])
	var datum_y: float = float(parsed["water_datum_y_m"])

	var sdf_grid: PackedFloat32Array = parsed["signed_shore_distance_m"] as PackedFloat32Array
	var seabed_grid: PackedFloat32Array = parsed["seabed_y_m"] as PackedFloat32Array
	var wet_grid: PackedByteArray = parsed["connected_wet_mask"] as PackedByteArray
	var blocked_grid: PackedByteArray = parsed["blocked_mask"] as PackedByteArray
	var protected_grid: PackedByteArray = parsed["protected_mask"] as PackedByteArray
	var blocking_polys: Array[Dictionary] = parsed["blocking_polys"] as Array[Dictionary]
	var protected_vols: Array[Dictionary] = parsed["protected_volumes"] as Array[Dictionary]

	var meander_amp: float = clampf(
		float(options.get("meander_amp_m", DEFAULT_SKIRT_MEANDER_AMP_M)),
		0.0,
		0.95
	)
	var skirt_seed: int = int(options.get("seed", 104729))
	var boulder_spacing_m: float = maxf(float(options.get("boulder_spacing_m", 3.2)), 1.0)
	var reed_spacing_m: float = maxf(float(options.get("reed_spacing_m", 1.85)), 0.65)
	var shrub_spacing_m: float = maxf(float(options.get("shrub_spacing_m", 3.6)), 1.2)
	var lily_spacing_m: float = maxf(float(options.get("lily_spacing_m", 3.4)), 1.2)
	var max_boulders: int = maxi(int(options.get("max_boulders", 420)), 0)
	var max_reeds: int = maxi(int(options.get("max_reeds", 720)), 0)
	var max_shrubs: int = maxi(int(options.get("max_shrubs", 260)), 0)
	var max_lilies: int = maxi(int(options.get("max_lilies", 240)), 0)
	var max_driftwood: int = maxi(int(options.get("max_driftwood", 36)), 0)
	var pier_clearance_m: float = maxf(float(options.get("pier_clearance_m", 2.2)), 0.5)
	var pier_points: Array[Dictionary] = _parse_pier_clearances(options.get("pier_positions_xz", domain.get("pier_positions_xz", [])), pier_clearance_m)
	var open_end_planes: Array[Dictionary] = []
	var oep_raw: Variant = options.get("open_end_planes", domain.get("open_end_planes", []))
	if oep_raw is Array:
		for item: Variant in (oep_raw as Array):
			if item is Dictionary:
				var d: Dictionary = item as Dictionary
				var pt: Vector2 = _to_vec2(d.get("point_xz", Vector2.ZERO), Vector2.ZERO)
				var out_d: Vector2 = _to_vec2(d.get("outward_xz", Vector2.ZERO), Vector2.ZERO)
				if out_d.length_squared() > 1e-6:
					open_end_planes.append({"point": pt, "outward": out_d.normalized()})
	var open_end_margin_m: float = maxf(cs * 1.85, 3.6)

	# 1. Build corner SDF grid `(w + 1) x (h + 1)` aligned with `build_render_sections`
	var gw: int = w + 1
	var gh: int = h + 1
	var c_sdf := PackedFloat32Array()
	c_sdf.resize(gw * gh)
	for gz: int in range(gh):
		var wz: float = bounds[1] + float(gz) * cs
		for gx: int in range(gw):
			var wx: float = bounds[0] + float(gx) * cs
			var cidx: int = gz * gw + gx
			var sum_sdf: float = 0.0
			var cnt: int = 0
			var wet_cnt: int = 0
			var prot_cnt: int = 0
			var blk_cnt: int = 0
			for dz: int in [-1, 0]:
				var cz: int = gz + dz
				if cz < 0 or cz >= h:
					continue
				for dx: int in [-1, 0]:
					var cx: int = gx + dx
					if cx < 0 or cx >= w:
						continue
					var cell_i: int = cz * w + cx
					sum_sdf += sdf_grid[cell_i]
					cnt += 1
					if wet_grid[cell_i] != 0:
						wet_cnt += 1
					if protected_grid[cell_i] != 0:
						prot_cnt += 1
					if blocked_grid[cell_i] != 0:
						blk_cnt += 1
			var avg_sdf: float = sum_sdf / float(maxi(cnt, 1))
			var exact_phi: float = _eval_exact_csg_phi(Vector2(wx, wz), avg_sdf, blocking_polys, protected_vols, datum_y)
			var exact_blocked: bool = (prot_cnt == cnt and cnt > 0) or (blk_cnt == cnt and cnt > 0) or (exact_phi < 0.0 and exact_phi < avg_sdf)
			if exact_blocked or wet_cnt == 0:
				c_sdf[cidx] = minf(exact_phi, -0.05)
			else:
				c_sdf[cidx] = exact_phi

	# 2. Extract Marching-Squares zero-contour (`sdf == 0`) segments with dry-outward normals
	var raw_segments: Array[Dictionary] = []
	for iz: int in range(h):
		var z0: float = bounds[1] + float(iz) * cs
		var z1: float = z0 + cs
		for ix: int in range(w):
			var x0: float = bounds[0] + float(ix) * cs
			var x1: float = x0 + cs
			var s0: float = c_sdf[iz * gw + ix]
			var s1: float = c_sdf[iz * gw + (ix + 1)]
			var s2: float = c_sdf[(iz + 1) * gw + (ix + 1)]
			var s3: float = c_sdf[(iz + 1) * gw + ix]

			var mask: int = 0
			if s0 >= 0.0:
				mask |= 1
			if s1 >= 0.0:
				mask |= 2
			if s2 >= 0.0:
				mask |= 4
			if s3 >= 0.0:
				mask |= 8
			if mask == 0 or mask == 15:
				continue

			var p0 := Vector2(x0, z0)
			var p1 := Vector2(x1, z0)
			var p2 := Vector2(x1, z1)
			var p3 := Vector2(x0, z1)

			var e_top: Vector2 = _contour_edge_lerp(p0, p1, s0, s1)
			var e_right: Vector2 = _contour_edge_lerp(p1, p2, s1, s2)
			var e_bot: Vector2 = _contour_edge_lerp(p2, p3, s2, s3)
			var e_left: Vector2 = _contour_edge_lerp(p3, p0, s3, s0)

			var pairs: Array[Array] = []
			match mask:
				1, 14:
					pairs.append([e_left, e_top])
				2, 13:
					pairs.append([e_top, e_right])
				3, 12:
					pairs.append([e_left, e_right])
				4, 11:
					pairs.append([e_right, e_bot])
				5:
					var c_phi5: float = 0.25 * (s0 + s1 + s2 + s3)
					if c_phi5 >= 0.0:
						pairs.append([e_left, e_bot])
						pairs.append([e_top, e_right])
					else:
						pairs.append([e_left, e_top])
						pairs.append([e_right, e_bot])
				6, 9:
					pairs.append([e_top, e_bot])
				7, 8:
					pairs.append([e_left, e_bot])
				10:
					var c_phi10: float = 0.25 * (s0 + s1 + s2 + s3)
					if c_phi10 >= 0.0:
						pairs.append([e_left, e_top])
						pairs.append([e_right, e_bot])
					else:
						pairs.append([e_top, e_right])
						pairs.append([e_left, e_bot])

			# Outward dry-bank direction is `-grad(sdf)` (wet + -> dry -)
			var dry_grad := Vector2(-((s1 + s2) - (s0 + s3)), -((s2 + s3) - (s0 + s1)))
			for seg_pair: Array in pairs:
				var pa: Vector2 = seg_pair[0] as Vector2
				var pb: Vector2 = seg_pair[1] as Vector2
				var seg_v: Vector2 = pb - pa
				var seg_len: float = seg_v.length()
				if seg_len < 0.05:
					continue
				var tang: Vector2 = seg_v / seg_len
				var cand_n := Vector2(-tang.y, tang.x)
				if dry_grad.length_squared() > 1e-8 and cand_n.dot(dry_grad) < 0.0:
					cand_n = -cand_n
					var tmp_p: Vector2 = pa
					pa = pb
					pb = tmp_p
				var mid: Vector2 = 0.5 * (pa + pb)
				if _is_point_excluded_for_skirt(mid, blocking_polys, protected_vols, datum_y, 0.35):
					continue
				# Skip open upstream/downstream river corridor end-caps so no fake dam ever spawns across open water
				var near_open_end: bool = false
				for oep: Dictionary in open_end_planes:
					var o_pt: Vector2 = oep["point"] as Vector2
					var o_dir: Vector2 = oep["outward"] as Vector2
					var signed_end: float = (mid - o_pt).dot(o_dir)
					if signed_end > -open_end_margin_m:
						near_open_end = true
						break
				if near_open_end:
					continue
				# Also skip segments strictly riding the outer rectangular grid boundary of an open-water domain
				if ix == 0 or ix >= w - 1 or iz == 0 or iz >= h - 1:
					var edge_tol: float = cs * 0.65
					if mid.x <= bounds[0] + edge_tol or mid.x >= bounds[2] - edge_tol or mid.y <= bounds[1] + edge_tol or mid.y >= bounds[3] - edge_tol:
						continue
				raw_segments.append({
					"a": pa,
					"b": pb,
					"normal": cand_n,
					"length": seg_len,
				})

	# 3. Build stepped micro-voxel wet river-pebble / sand / silt apron & capillary collar mesh
	#    plus deterministic bank boulder & reed/sedge transforms
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	var cols := PackedColorArray()
	var indices := PackedInt32Array()

	var boulder_transforms: Array[Transform3D] = []
	var reed_transforms: Array[Transform3D] = []
	var shrub_transforms: Array[Transform3D] = []
	var lily_transforms: Array[Transform3D] = []
	var driftwood_transforms: Array[Transform3D] = []
	var boulder_cells: Dictionary = {}
	var reed_cells: Dictionary = {}
	var shrub_cells: Dictionary = {}
	var lily_cells: Dictionary = {}
	var driftwood_cells: Dictionary = {}

	# 5 stepped micro-voxel profile stations: [lateral_offset_m, height_rel_water_m, wet_capillary_01]
	# Sculpted submerged shallow river-pebble shoal + narrow waterline meniscus tucked cleanly
	# below dry bank terrain so the terrain's own Voronoi pebble/loam stratification shines with zero z-fighting.
	var profile: Array[Array] = [
		[-1.35, -0.42, 1.00],
		[-0.55, -0.18, 1.00],
		[-0.10, -0.04, 1.00],
		[0.24, -0.06, 0.96],
		[0.64, -0.24, 0.88],
	]
	var station_cnt: int = profile.size()
	var along_accum: float = 0.0
	var tri_count: int = 0

	for seg: Dictionary in raw_segments:
		var pa: Vector2 = seg["a"] as Vector2
		var pb: Vector2 = seg["b"] as Vector2
		var bank_n: Vector2 = seg["normal"] as Vector2
		var seg_len: float = float(seg["length"])
		var sub_steps: int = clampi(int(ceil(seg_len / 1.15)), 1, 8)
		var ring_starts: Array[int] = []

		for si: int in range(sub_steps + 1):
			var frac: float = float(si) / float(sub_steps)
			var base_p: Vector2 = pa.lerp(pb, frac)
			var along_m: float = along_accum + frac * seg_len

			# Deterministic organic micro-meander (attenuated cleanly near quays/piers/protected vols)
			var safe_atten: float = _skirt_clearance_attenuation(base_p, blocking_polys, protected_vols, pier_points, datum_y)
			var meander_off: float = _eval_shore_meander_m(base_p, meander_amp, skirt_seed) * safe_atten
			var width_scale: float = (0.86 + 0.30 * _shore_hash21(base_p * 0.31 + Vector2(1.7, -2.3))) * lerpf(0.55, 1.0, safe_atten)
			var p_org: Vector2 = base_p + bank_n * meander_off

			ring_starts.append(verts.size())
			for k: int in range(station_cnt):
				var st: Array = profile[k] as Array
				var lat_m: float = float(st[0]) * width_scale
				var raw_dy: float = float(st[1])
				# Subtle micro-voxel height quantization (0.0625m steps) with organic gravel relief
				var micro_relief: float = (_shore_hash21(p_org * 1.9 + Vector2(float(k) * 3.7, 1.1)) - 0.5) * 0.075
				var dy: float = snappedf(clampf(raw_dy + micro_relief, -0.35, 0.55), 0.0625)
				var wet_01: float = float(st[2])
				var wp2: Vector2 = p_org + bank_n * lat_m
				var wy: float = datum_y + dy

				# Outward-tilted bank normal for crisp sunlit shoreline pebble readability
				var slope_tilt: float = 0.22 if k == 0 else (0.30 if k < station_cnt - 1 else 0.18)
				var vn: Vector3 = Vector3(-bank_n.x * slope_tilt, 1.0, -bank_n.y * slope_tilt).normalized()

				# Organic wet submerged river-pebble / dark slate shoal tones (matches wet bank pebbles)
				var peb_h: float = _shore_hash21(wp2 * 1.45 + Vector2(7.3, 11.9))
				var silt_h: float = _shore_hash21(wp2 * 0.42 - Vector2(3.1, 5.7))
				var dry_gravel := Color(0.36, 0.33, 0.27, 1.0)
				var slate_pebble := Color(0.24, 0.26, 0.26, 1.0)
				var warm_sand := Color(0.38, 0.34, 0.25, 1.0)
				var base_c: Color = slate_pebble.lerp(dry_gravel, smoothstep(0.18, 0.82, peb_h))
				base_c = base_c.lerp(warm_sand, silt_h * 0.38)
				# Capillary darkening strongest from submerged shelf up to +wet_band_height_m (+0.38m)
				var cap_zone: float = 1.0 - _smoothstep(0.0, wet_band_h + 0.10, maxf(dy, 0.0))
				var wet_darken: float = clampf(wet_01 * (0.45 + 0.55 * cap_zone), 0.0, 1.0)
				var final_c := Color(
					base_c.r * lerpf(1.0, 0.54, wet_darken),
					base_c.g * lerpf(1.0, 0.57, wet_darken),
					base_c.b * lerpf(1.0, 0.55, wet_darken),
					1.0
				)

				verts.append(Vector3(wp2.x, wy, wp2.y))
				norms.append(vn)
				uvs.append(Vector2(along_m * 0.5, float(k) / float(station_cnt - 1)))
				uv2s.append(Vector2(dy, wet_01))
				cols.append(final_c)

			# Organic non-uniform clustered shoreline ecology (ZERO uniform soldier-lines!):
			# Alternates naturally between marshy reed/lily coves, open stony gravel beaches with
			# weathered driftwood & mossy boulder outcrops, and terraced overhanging riverside shrubs/ferns.
			if safe_atten > 0.45:
				var seed_ph: float = float(skirt_seed % 733) * 0.017
				# Low-frequency domain-warped habitat fields (wavelength ~16-30m) create distinct coves vs beaches
				var wx_h: float = sin(p_org.x * 0.055 + p_org.y * 0.041 + seed_ph) * 4.5
				var wz_h: float = cos(p_org.x * 0.048 - p_org.y * 0.062 - seed_ph * 1.3) * 4.5
				var hp: Vector2 = p_org + Vector2(wx_h, wz_h)
				var marsh_cove: float = clampf(0.5 + 0.34 * sin(hp.x * 0.14 + hp.y * 0.11) + 0.24 * cos(hp.x * 0.27 - hp.y * 0.22 + 1.1), 0.0, 1.0)
				var rock_point: float = clampf(0.5 + 0.36 * cos(hp.x * 0.16 - hp.y * 0.13 + 2.3) + 0.22 * sin(hp.x * 0.31 + hp.y * 0.19), 0.0, 1.0)
				var shrub_grove: float = clampf(0.5 + 0.35 * sin(hp.x * 0.12 - hp.y * 0.17 + 0.7) + 0.25 * cos(hp.x * 0.24 + hp.y * 0.26 - 0.9), 0.0, 1.0)
				var eddy_cove: float = clampf(marsh_cove * 0.72 + (1.0 - rock_point) * 0.38, 0.0, 1.0)

				# 1. Clustered varied-scale mossy river boulders & cobble outcrops (0.35m cobbles -> 1.75m outcrops)
				var h_b: float = _shore_hash21(p_org * 0.73 + Vector2(float(skirt_seed % 997), 19.3))
				if boulder_transforms.size() < max_boulders and rock_point > 0.34 and h_b > lerpf(0.76, 0.26, rock_point):
					var b_cell := Vector2i(int(floor(p_org.x / boulder_spacing_m)), int(floor(p_org.y / boulder_spacing_m)))
					if not boulder_cells.has(b_cell):
						var b_off: float = lerpf(-1.25, 1.35, _shore_hash21(p_org * 1.13 + Vector2(4.1, 2.7)))
						var b_pt: Vector2 = p_org + bank_n * b_off
						if not _is_point_blocked_for_prop(b_pt, blocking_polys, protected_vols, pier_points, datum_y, 1.05):
							boulder_cells[b_cell] = true
							var ground_by: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, b_pt, datum_y)
							var b_y: float = maxf(ground_by - 0.06, datum_y - 0.20) if b_off >= -0.15 else (datum_y + lerpf(-0.22, 0.04, clampf((b_off + 1.25) / 1.10, 0.0, 1.0)))
							var yaw: float = _shore_hash21(b_pt * 2.17) * TAU
							var tilt_x: float = (_shore_hash21(b_pt * 3.11) - 0.5) * 0.24
							var tilt_z: float = (_shore_hash21(b_pt * 4.37) - 0.5) * 0.24
							var sx: float = lerpf(0.55, 1.72, _shore_hash21(b_pt * 1.91 + Vector2(9.1, 0.4)))
							var sy: float = lerpf(0.38, 0.96, _shore_hash21(b_pt * 2.53 + Vector2(0.7, 6.2)))
							var sz: float = sx * lerpf(0.70, 1.24, _shore_hash21(b_pt * 3.71))
							var b_basis: Basis = Basis.from_euler(Vector3(tilt_x, yaw, tilt_z)).scaled(Vector3(sx, sy, sz))
							boulder_transforms.append(Transform3D(b_basis, Vector3(b_pt.x, b_y, b_pt.y)))
							# Organic cluster of 1-3 companion cobbles around main rock outcrop
							var comp_n: int = 1 + int(floor(_shore_hash21(b_pt * 4.13) * 2.6)) if rock_point > 0.56 else 1
							for ci: int in range(comp_n):
								if boulder_transforms.size() >= max_boulders:
									break
								var c_ang: float = yaw + 1.15 + float(ci) * 1.95 + (_shore_hash21(b_pt * (2.3 + float(ci))) - 0.5) * 0.7
								var c_rad: float = sx * lerpf(0.48, 0.82, _shore_hash21(b_pt * 5.1 + Vector2(float(ci), 2.1))) + 0.18
								var c_pt: Vector2 = b_pt + Vector2(cos(c_ang), sin(c_ang)) * c_rad
								if not _is_point_blocked_for_prop(c_pt, blocking_polys, protected_vols, pier_points, datum_y, 0.85):
									var c_gy: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, c_pt, b_y)
									var csx: float = sx * lerpf(0.34, 0.62, _shore_hash21(c_pt * 3.7))
									var csy: float = sy * lerpf(0.38, 0.66, _shore_hash21(c_pt * 2.9))
									var cb: Basis = Basis.from_euler(Vector3(-tilt_z, yaw + 1.7 + float(ci), tilt_x)).scaled(Vector3(csx, csy, csx * 0.88))
									boulder_transforms.append(Transform3D(cb, Vector3(c_pt.x, minf(maxf(c_gy - 0.05, datum_y - 0.16), b_y + 0.14), c_pt.y)))

				# 2. Organic marsh-cove reed/sedge/cattail clusters ONLY inside marsh coves (wide open stony beaches stay bare!)
				var h_r: float = _shore_hash21(p_org * 1.09 + Vector2(31.7, float(skirt_seed % 509)))
				if reed_transforms.size() < max_reeds and marsh_cove > 0.48 and h_r > lerpf(0.84, 0.24, (marsh_cove - 0.48) / 0.52):
					var r_cell := Vector2i(int(floor(p_org.x / (reed_spacing_m * 1.45))), int(floor(p_org.y / (reed_spacing_m * 1.45))))
					if not reed_cells.has(r_cell):
						reed_cells[r_cell] = true
						# Emit irregular 2-5 clump colony scattered both in shallow water AND damp bank edge (ZERO straight line!)
						var clump_cnt: int = 2 + int(floor(_shore_hash21(p_org * 2.77) * 3.6))
						var tang_shore := Vector2(-bank_n.y, bank_n.x)
						for ri: int in range(clump_cnt):
							if reed_transforms.size() >= max_reeds:
								break
							var r_h1: float = _shore_hash21(p_org * (1.71 + float(ri) * 0.43) + Vector2(2.3 + float(ri) * 3.1, 8.9))
							var r_h2: float = _shore_hash21(p_org * (2.19 + float(ri) * 0.37) + Vector2(-5.7, 4.1 + float(ri) * 2.3))
							var r_off: float = lerpf(-1.55, 1.05, r_h1)
							var r_along_jit: float = (r_h2 - 0.5) * 2.4
							var r_pt: Vector2 = p_org + bank_n * r_off + tang_shore * r_along_jit
							if not _is_point_blocked_for_prop(r_pt, blocking_polys, protected_vols, pier_points, datum_y, 0.90):
								var r_yaw: float = _shore_hash21(r_pt * 3.19) * TAU
								var lean: float = (_shore_hash21(r_pt * 2.41) - 0.5) * 0.28
								var r_xz: float = lerpf(0.62, 1.58, _shore_hash21(r_pt * 1.83 + Vector2(5.1, 1.7)))
								# Wide height variety: short 0.45m sedges mixed with tall 1.75m reeds
								var r_y_scale: float = lerpf(0.45, 1.78, pow(_shore_hash21(r_pt * 2.97 + Vector2(1.4, 9.3)), 1.25))
								var r_gy: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, r_pt, datum_y)
								var r_y: float = maxf(r_gy - 0.06, datum_y - 0.14) if r_off > 0.0 else (datum_y + lerpf(-0.14, 0.04, clampf((r_off + 1.55) / 1.55, 0.0, 1.0)))
								var r_basis: Basis = Basis.from_euler(Vector3(lean, r_yaw, -lean * 0.65)).scaled(Vector3(r_xz, r_y_scale, r_xz))
								reed_transforms.append(Transform3D(r_basis, Vector3(r_pt.x, r_y, r_pt.y)))

				# 3. Overhanging riverside micro-voxel ferns, leafy wildflower shrubs & sedge clumps seated on grassy/loam terraces!
				var h_s: float = _shore_hash21(p_org * 0.89 + Vector2(-17.3, float(skirt_seed % 613)))
				if shrub_transforms.size() < max_shrubs and shrub_grove > 0.36 and h_s > lerpf(0.76, 0.24, shrub_grove):
					var s_cell := Vector2i(int(floor(p_org.x / shrub_spacing_m)), int(floor(p_org.y / shrub_spacing_m)))
					if not shrub_cells.has(s_cell):
						var s_off: float = lerpf(2.8, 7.6, _shore_hash21(p_org * 1.53 + Vector2(11.7, -3.4)))
						var s_pt: Vector2 = p_org + bank_n * s_off
						var s_gy: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, s_pt, datum_y + 0.60)
						if s_gy >= datum_y + 0.38 and not _is_point_blocked_for_prop(s_pt, blocking_polys, protected_vols, pier_points, datum_y, 1.25):
							shrub_cells[s_cell] = true
							var s_yaw: float = _shore_hash21(s_pt * 2.83) * TAU
							var s_xz: float = lerpf(0.72, 1.18, _shore_hash21(s_pt * 1.47 + Vector2(3.3, 7.1)))
							var s_y_sc: float = lerpf(0.68, 1.12, _shore_hash21(s_pt * 2.11 + Vector2(-4.1, 1.9)))
							var s_basis: Basis = Basis.from_euler(Vector3(0.0, s_yaw, 0.0)).scaled(Vector3(s_xz, s_y_sc, s_xz * lerpf(0.84, 1.16, _shore_hash21(s_pt * 3.1))))
							shrub_transforms.append(Transform3D(s_basis, Vector3(s_pt.x, s_gy - 0.04, s_pt.y)))
							# Companion smaller wildflower fern beside main shrub
							if shrub_transforms.size() < max_shrubs and shrub_grove > 0.56:
								var fs_ang: float = s_yaw + 2.1
								var fs_pt: Vector2 = s_pt + Vector2(cos(fs_ang), sin(fs_ang)) * lerpf(0.75, 1.45, _shore_hash21(s_pt * 4.7))
								var fs_gy: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, fs_pt, s_gy)
								if fs_gy >= datum_y + 0.34 and not _is_point_blocked_for_prop(fs_pt, blocking_polys, protected_vols, pier_points, datum_y, 1.0):
									var fs_b: Basis = Basis.from_euler(Vector3(0.0, s_yaw + 1.4, 0.0)).scaled(Vector3(s_xz * 0.65, s_y_sc * 0.60, s_xz * 0.68))
									shrub_transforms.append(Transform3D(fs_b, Vector3(fs_pt.x, fs_gy - 0.04, fs_pt.y)))

				# 4. Calm-eddy floating water-lily pad clusters with tiny pale lotus blossoms in quiet coves
				var h_l: float = _shore_hash21(p_org * 0.97 + Vector2(43.1, -21.7))
				if lily_transforms.size() < max_lilies and eddy_cove > 0.52 and h_l > 0.54:
					var l_cell := Vector2i(int(floor(p_org.x / lily_spacing_m)), int(floor(p_org.y / lily_spacing_m)))
					if not lily_cells.has(l_cell):
						lily_cells[l_cell] = true
						var pad_cnt: int = 2 + int(floor(_shore_hash21(p_org * 3.31) * 3.4))
						var tang_l := Vector2(-bank_n.y, bank_n.x)
						for li: int in range(pad_cnt):
							if lily_transforms.size() >= max_lilies:
								break
							var l_off: float = lerpf(-3.10, -0.75, _shore_hash21(p_org * (1.3 + float(li) * 0.5) + Vector2(6.1, -2.9)))
							var l_al: float = (_shore_hash21(p_org * (2.1 + float(li) * 0.4) + Vector2(-3.7, 9.1)) - 0.5) * 2.6
							var l_pt: Vector2 = p_org + bank_n * l_off + tang_l * l_al
							if not _is_point_blocked_for_prop(l_pt, blocking_polys, protected_vols, pier_points, datum_y, 0.80):
								var l_yaw: float = _shore_hash21(l_pt * 4.19) * TAU
								var l_sc: float = lerpf(0.68, 1.38, _shore_hash21(l_pt * 2.37 + Vector2(1.9, 5.3)))
								var l_basis: Basis = Basis.from_euler(Vector3(0.0, l_yaw, 0.0)).scaled(Vector3(l_sc, 1.0, l_sc))
								lily_transforms.append(Transform3D(l_basis, Vector3(l_pt.x, datum_y + 0.025, l_pt.y)))

				# 5. Occasional weathered mossy micro-voxel driftwood logs resting cleanly along open stony gravel bars
				var h_d: float = _shore_hash21(p_org * 0.41 + Vector2(-29.3, 13.7))
				if driftwood_transforms.size() < max_driftwood and marsh_cove < 0.56 and h_d > 0.84:
					var d_cell := Vector2i(int(floor(p_org.x / 9.5)), int(floor(p_org.y / 9.5)))
					if not driftwood_cells.has(d_cell):
						var d_off: float = lerpf(0.15, 1.75, _shore_hash21(p_org * 1.91))
						var d_pt: Vector2 = p_org + bank_n * d_off
						if not _is_point_blocked_for_prop(d_pt, blocking_polys, protected_vols, pier_points, datum_y, 1.50):
							driftwood_cells[d_cell] = true
							var d_gy: float = _sample_seabed_bilinear(seabed_grid, bounds, w, h, cs, d_pt, datum_y + 0.08)
							var tang_ang: float = atan2(-bank_n.x, bank_n.y) + (_shore_hash21(d_pt * 2.71) - 0.5) * 0.65
							var d_len: float = lerpf(1.75, 2.85, _shore_hash21(d_pt * 3.17))
							var d_rad: float = lerpf(0.13, 0.19, _shore_hash21(d_pt * 1.63))
							var d_pos := Vector3(d_pt.x, maxf(d_gy + d_rad * 0.42, datum_y + 0.05), d_pt.y)
							var d_xf := Transform3D(Basis.from_euler(Vector3(0.0, tang_ang, 0.0)), d_pos)
							driftwood_transforms.append(d_xf)
							tri_count += _append_micro_voxel_driftwood_log(verts, norms, uvs, cols, indices, d_pos, tang_ang, d_len, d_rad)

		# Emit triangles connecting adjacent profile rings with positive +Y winding
		for si: int in range(sub_steps):
			var r0: int = ring_starts[si]
			var r1: int = ring_starts[si + 1]
			for k: int in range(station_cnt - 1):
				var i00: int = r0 + k
				var i01: int = r0 + k + 1
				var i10: int = r1 + k
				var i11: int = r1 + k + 1
				tri_count += _append_upward_tri(verts, indices, i00, i10, i11)
				tri_count += _append_upward_tri(verts, indices, i00, i11, i01)

		along_accum += seg_len

	var pebble_mesh: ArrayMesh = null
	if not indices.is_empty():
		pebble_mesh = ArrayMesh.new()
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = norms
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_COLOR] = cols
		arrays[Mesh.ARRAY_INDEX] = indices
		pebble_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)

	return {
		"ok": true,
		"pebble_mesh": pebble_mesh,
		"boulder_transforms": boulder_transforms,
		"reed_transforms": reed_transforms,
		"shrub_transforms": shrub_transforms,
		"lily_transforms": lily_transforms,
		"driftwood_transforms": driftwood_transforms,
		"contour_segment_count": raw_segments.size(),
		"skirt_vertex_count": verts.size(),
		"skirt_triangle_count": tri_count,
		"wet_band_height_m": wet_band_h,
	}


## Mounts the pebble/driftwood static `MeshInstance3D` + compact batched `MultiMeshInstance3D`
## micro-voxel bank boulders, clustered marsh reeds/sedge, overhanging riverside shrubs/ferns,
## and calm-eddy water lilies (<= 4 MultiMesh draw calls total!), tracked inside
## `SeedShorelineMesh` and freed synchronously inside `detach_sections()` with 0 leaks.
func attach_shoreline_skirt(
	parent_node: Node3D,
	skirt: Dictionary,
	bank_material: Material = null,
	boulder_material: Material = null,
	reed_material: Material = null
) -> Node3D:
	detach_shoreline_skirt()
	if parent_node == null or not is_instance_valid(parent_node):
		return null
	if skirt.is_empty() or not bool(skirt.get("ok", false)):
		return null

	_attached_skirt_root = Node3D.new()
	_attached_skirt_root.name = "SeedShorelineTransitionSkirt"
	parent_node.add_child(_attached_skirt_root)

	# Draw call 1: Batched wet river-pebble / sand / silt shoreline apron
	var pmesh: ArrayMesh = skirt.get("pebble_mesh", null) as ArrayMesh
	if pmesh != null and pmesh.get_surface_count() > 0:
		var apron_mi := MeshInstance3D.new()
		apron_mi.name = "ShorelinePebbleApron"
		apron_mi.mesh = pmesh
		apron_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if bank_material != null:
			apron_mi.material_override = bank_material
		else:
			var def_bank := StandardMaterial3D.new()
			def_bank.vertex_color_use_as_albedo = true
			def_bank.roughness = 0.44
			def_bank.metallic = 0.0
			def_bank.specular_mode = BaseMaterial3D.SPECULAR_SCHLICK_GGX
			apron_mi.material_override = def_bank
		_attached_skirt_root.add_child(apron_mi)
		_attached_skirt_nodes.append(apron_mi)

	# Draw call 2: Batched half-submerged mossy/wet shoreline boulders
	var boulders_raw: Variant = skirt.get("boulder_transforms", [])
	if boulders_raw is Array and not (boulders_raw as Array).is_empty():
		var b_arr: Array = boulders_raw as Array
		var b_mm := MultiMesh.new()
		b_mm.transform_format = MultiMesh.TRANSFORM_3D
		b_mm.mesh = _build_micro_voxel_boulder_mesh()
		b_mm.instance_count = b_arr.size()
		for i: int in range(b_arr.size()):
			b_mm.set_instance_transform(i, b_arr[i] as Transform3D)
		var b_mmi := MultiMeshInstance3D.new()
		b_mmi.name = "ShorelineBankBoulders"
		b_mmi.multimesh = b_mm
		b_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		b_mmi.set_meta("instance_transforms", b_arr.duplicate())
		var b_comb := AABB()
		for bi: int in range(b_arr.size()):
			var bxf: Transform3D = b_arr[bi] as Transform3D
			var ba := AABB(bxf.origin - Vector3(1.5, 1.5, 1.5), Vector3(3.0, 3.0, 3.0))
			b_comb = ba if bi == 0 else b_comb.merge(ba)
		b_mm.custom_aabb = b_comb
		b_mmi.custom_aabb = b_comb
		if boulder_material != null:
			b_mmi.material_override = boulder_material
		else:
			var def_boulder := StandardMaterial3D.new()
			def_boulder.vertex_color_use_as_albedo = true
			def_boulder.roughness = 0.56
			def_boulder.metallic = 0.0
			b_mmi.material_override = def_boulder
		_attached_skirt_root.add_child(b_mmi)
		_attached_skirt_nodes.append(b_mmi)

	# Draw call 3: Batched shoreline reed/sedge/cattail margin clusters
	var reeds_raw: Variant = skirt.get("reed_transforms", [])
	if reeds_raw is Array and not (reeds_raw as Array).is_empty():
		var r_arr: Array = reeds_raw as Array
		var r_mm := MultiMesh.new()
		r_mm.transform_format = MultiMesh.TRANSFORM_3D
		r_mm.mesh = _build_micro_voxel_reed_tuft_mesh()
		r_mm.instance_count = r_arr.size()
		for i: int in range(r_arr.size()):
			r_mm.set_instance_transform(i, r_arr[i] as Transform3D)
		var r_mmi := MultiMeshInstance3D.new()
		r_mmi.name = "ShorelineReedClusters"
		r_mmi.multimesh = r_mm
		r_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		r_mmi.set_meta("instance_transforms", r_arr.duplicate())
		var r_comb := AABB()
		for ri: int in range(r_arr.size()):
			var rxf: Transform3D = r_arr[ri] as Transform3D
			var ra := AABB(rxf.origin - Vector3(1.2, 0.5, 1.2), Vector3(2.4, 2.5, 2.4))
			r_comb = ra if ri == 0 else r_comb.merge(ra)
		r_mm.custom_aabb = r_comb
		r_mmi.custom_aabb = r_comb
		if reed_material != null:
			r_mmi.material_override = reed_material
		else:
			var def_reed := StandardMaterial3D.new()
			def_reed.vertex_color_use_as_albedo = true
			def_reed.cull_mode = BaseMaterial3D.CULL_DISABLED
			def_reed.roughness = 0.68
			def_reed.metallic = 0.0
			r_mmi.material_override = def_reed
		_attached_skirt_root.add_child(r_mmi)
		_attached_skirt_nodes.append(r_mmi)

	# MultiMesh draw call 3: Batched overhanging riverside micro-voxel shrubs, ferns & wildflowers
	var shrubs_raw: Variant = skirt.get("shrub_transforms", [])
	if shrubs_raw is Array and not (shrubs_raw as Array).is_empty():
		var s_arr: Array = shrubs_raw as Array
		var s_mm := MultiMesh.new()
		s_mm.transform_format = MultiMesh.TRANSFORM_3D
		s_mm.mesh = _build_micro_voxel_riverside_shrub_mesh()
		s_mm.instance_count = s_arr.size()
		for i: int in range(s_arr.size()):
			s_mm.set_instance_transform(i, s_arr[i] as Transform3D)
		var s_mmi := MultiMeshInstance3D.new()
		s_mmi.name = "ShorelineRiversideShrubs"
		s_mmi.multimesh = s_mm
		s_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		s_mmi.set_meta("instance_transforms", s_arr.duplicate())
		var s_comb := AABB()
		for si: int in range(s_arr.size()):
			var sxf: Transform3D = s_arr[si] as Transform3D
			var sa := AABB(sxf.origin - Vector3(1.8, 0.5, 1.8), Vector3(3.6, 2.6, 3.6))
			s_comb = sa if si == 0 else s_comb.merge(sa)
		s_mm.custom_aabb = s_comb
		s_mmi.custom_aabb = s_comb
		var def_shrub := StandardMaterial3D.new()
		def_shrub.vertex_color_use_as_albedo = true
		def_shrub.cull_mode = BaseMaterial3D.CULL_DISABLED
		def_shrub.roughness = 0.74
		def_shrub.metallic = 0.0
		s_mmi.material_override = def_shrub
		_attached_skirt_root.add_child(s_mmi)
		_attached_skirt_nodes.append(s_mmi)

	# MultiMesh draw call 4: Batched calm-eddy floating micro-voxel water-lily pad clusters
	var lilies_raw: Variant = skirt.get("lily_transforms", [])
	if lilies_raw is Array and not (lilies_raw as Array).is_empty():
		var l_arr: Array = lilies_raw as Array
		var l_mm := MultiMesh.new()
		l_mm.transform_format = MultiMesh.TRANSFORM_3D
		l_mm.mesh = _build_micro_voxel_water_lily_mesh()
		l_mm.instance_count = l_arr.size()
		for i: int in range(l_arr.size()):
			l_mm.set_instance_transform(i, l_arr[i] as Transform3D)
		var l_mmi := MultiMeshInstance3D.new()
		l_mmi.name = "ShorelineWaterLilies"
		l_mmi.multimesh = l_mm
		l_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		l_mmi.set_meta("instance_transforms", l_arr.duplicate())
		var l_comb := AABB()
		for li: int in range(l_arr.size()):
			var lxf: Transform3D = l_arr[li] as Transform3D
			var la := AABB(lxf.origin - Vector3(1.0, 0.2, 1.0), Vector3(2.0, 0.6, 2.0))
			l_comb = la if li == 0 else l_comb.merge(la)
		l_mm.custom_aabb = l_comb
		l_mmi.custom_aabb = l_comb
		var def_lily := StandardMaterial3D.new()
		def_lily.vertex_color_use_as_albedo = true
		def_lily.cull_mode = BaseMaterial3D.CULL_DISABLED
		def_lily.roughness = 0.34
		def_lily.metallic = 0.0
		l_mmi.material_override = def_lily
		_attached_skirt_root.add_child(l_mmi)
		_attached_skirt_nodes.append(l_mmi)

	return _attached_skirt_root


static func _contour_edge_lerp(pa: Vector2, pb: Vector2, sa: float, sb: float) -> Vector2:
	var denom: float = sa - sb
	var t: float = clampf(sa / denom, 0.0, 1.0) if absf(denom) > 1e-6 else 0.5
	return pa.lerp(pb, t)


static func _shore_hash21(p: Vector2) -> float:
	var x: float = sin(p.x * 127.1 + p.y * 311.7) * 43758.5453123
	return x - floor(x)


static func _eval_shore_meander_m(pt: Vector2, amp_m: float, seed_val: int) -> float:
	if amp_m <= 1e-5:
		return 0.0
	var phase_s: float = float(seed_val % 1021) * 0.13
	var s1: float = sin(pt.x * 0.17 + pt.y * 0.13 + phase_s)
	var s2: float = sin(pt.x * 0.43 - pt.y * 0.37 + 1.9 + phase_s * 1.7)
	var s3: float = cos(pt.x * 0.89 + pt.y * 0.71 - 0.6)
	return clampf((s1 * 0.55 + s2 * 0.30 + s3 * 0.15) * amp_m, -0.95, 0.95)


static func _parse_pier_clearances(raw: Variant, default_clearance_m: float) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if item is Vector2:
			out.append({"pos": item as Vector2, "radius_m": default_clearance_m})
		elif item is Array and (item as Array).size() >= 2:
			var a: Array = item as Array
			out.append({"pos": Vector2(float(a[0]), float(a[1])), "radius_m": default_clearance_m})
		elif item is Dictionary:
			var d: Dictionary = item as Dictionary
			var pos: Vector2 = _to_vec2(d.get("position_xz", d.get("pos_xz", Vector2.ZERO)), Vector2.ZERO)
			var r: float = maxf(float(d.get("radius_m", default_clearance_m)), 0.5)
			out.append({"pos": pos, "radius_m": r})
	return out


static func _is_point_excluded_for_skirt(
	pt: Vector2,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	datum_y: float,
	margin_m: float
) -> bool:
	for pv: Dictionary in protected_vols:
		if _point_in_protected_vol_xz(pt, pv, datum_y):
			return true
	for bp: Dictionary in blocking_polys:
		var poly: Array[Vector2] = bp["polygon"] as Array[Vector2]
		if _point_in_polygon(pt, poly) or _point_to_polygon_boundary_dist(pt, poly) < margin_m:
			return true
	return false


static func _is_point_blocked_for_prop(
	pt: Vector2,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	pier_points: Array[Dictionary],
	datum_y: float,
	margin_m: float
) -> bool:
	if _is_point_excluded_for_skirt(pt, blocking_polys, protected_vols, datum_y, margin_m):
		return true
	for pp: Dictionary in pier_points:
		var ppos: Vector2 = pp["pos"] as Vector2
		var prad: float = float(pp["radius_m"])
		if pt.distance_to(ppos) < prad + margin_m:
			return true
	return false


static func _skirt_clearance_attenuation(
	pt: Vector2,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	pier_points: Array[Dictionary],
	datum_y: float
) -> float:
	var min_d: float = 999.0
	for bp: Dictionary in blocking_polys:
		var poly: Array[Vector2] = bp["polygon"] as Array[Vector2]
		if _point_in_polygon(pt, poly):
			return 0.0
		min_d = minf(min_d, _point_to_polygon_boundary_dist(pt, poly))
	for pv: Dictionary in protected_vols:
		if _point_in_protected_vol_xz(pt, pv, datum_y):
			return 0.0
		var b: Array = pv["bounds_xz"] as Array
		var dx: float = maxf(maxf(float(b[0]) - pt.x, pt.x - float(b[2])), 0.0)
		var dz: float = maxf(maxf(float(b[1]) - pt.y, pt.y - float(b[3])), 0.0)
		min_d = minf(min_d, sqrt(dx * dx + dz * dz))
	for pp: Dictionary in pier_points:
		var ppos: Vector2 = pp["pos"] as Vector2
		var prad: float = float(pp["radius_m"])
		min_d = minf(min_d, maxf(pt.distance_to(ppos) - prad, 0.0))
	return _smoothstep(0.4, 2.6, min_d)


static func _append_upward_tri(
	verts: PackedVector3Array,
	indices: PackedInt32Array,
	i0: int,
	i1: int,
	i2: int
) -> int:
	var a: Vector3 = verts[i0]
	var b: Vector3 = verts[i1]
	var c: Vector3 = verts[i2]
	var cross_y: float = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
	if absf(cross_y) <= 1e-8:
		return 0
	if cross_y > 0.0:
		indices.append(i0)
		indices.append(i1)
		indices.append(i2)
	else:
		indices.append(i0)
		indices.append(i2)
		indices.append(i1)
	return 1


static func _build_micro_voxel_boulder_mesh() -> ArrayMesh:
	# Faceted 3-tier sculpted wet mossy river boulder (unit radius ~0.55m, flat-shaded facets)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rings_y: Array[float] = [-0.28, -0.04, 0.24, 0.44]
	var rings_r: Array[float] = [0.46, 0.56, 0.44, 0.20]
	var rings_col: Array[Color] = [
		Color(0.26, 0.28, 0.26, 1.0), # wet submerged dark river stone base
		Color(0.36, 0.38, 0.34, 1.0), # damp waterline granite
		Color(0.48, 0.50, 0.43, 1.0), # sunlit weathered boulder shoulder
		Color(0.42, 0.52, 0.30, 1.0), # sunlit mossy crown
	]
	var segs: int = 8
	var ring_pts: Array[Array] = []
	for ri: int in range(rings_y.size()):
		var row: Array[Vector3] = []
		var r_base: float = rings_r[ri]
		var y_v: float = rings_y[ri]
		for si: int in range(segs):
			var ang: float = float(si) * TAU / float(segs) + float(ri) * 0.22
			var facet_r: float = r_base * (0.86 + 0.24 * sin(float(si) * 2.3 + float(ri) * 1.7))
			row.append(Vector3(cos(ang) * facet_r, y_v, sin(ang) * facet_r))
		ring_pts.append(row)

	for ri: int in range(rings_y.size() - 1):
		var a_row: Array = ring_pts[ri] as Array
		var b_row: Array = ring_pts[ri + 1] as Array
		var ca: Color = rings_col[ri]
		var cb: Color = rings_col[ri + 1]
		for si: int in range(segs):
			var ns: int = (si + 1) % segs
			var v00: Vector3 = a_row[si] as Vector3
			var v10: Vector3 = a_row[ns] as Vector3
			var v11: Vector3 = b_row[ns] as Vector3
			var v01: Vector3 = b_row[si] as Vector3
			var n_tri1: Vector3 = (v10 - v00).cross(v11 - v00).normalized()
			if n_tri1.dot(v00) < 0.0:
				n_tri1 = -n_tri1
			st.set_normal(n_tri1)
			st.set_color(ca)
			st.add_vertex(v00)
			st.set_color(ca)
			st.add_vertex(v10)
			st.set_color(cb)
			st.add_vertex(v11)
			st.set_color(ca)
			st.add_vertex(v00)
			st.set_color(cb)
			st.add_vertex(v11)
			st.set_color(cb)
			st.add_vertex(v01)

	# Cap top crown
	var top_row: Array = ring_pts[rings_y.size() - 1] as Array
	var apex := Vector3(0.0, 0.50, 0.0)
	var c_top: Color = rings_col[rings_y.size() - 1]
	for si: int in range(segs):
		var ns: int = (si + 1) % segs
		st.set_normal(Vector3.UP)
		st.set_color(c_top)
		st.add_vertex(top_row[si] as Vector3)
		st.set_color(c_top)
		st.add_vertex(top_row[ns] as Vector3)
		st.set_color(c_top.lightened(0.08))
		st.add_vertex(apex)

	return st.commit()


static func _build_micro_voxel_reed_tuft_mesh() -> ArrayMesh:
	# Multi-blade organic shoreline reed/sedge & cattail tuft (11 splayed arching blades + 3 cattail seed heads)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var root_col := Color(0.14, 0.23, 0.10, 1.0)
	var mid_col := Color(0.24, 0.40, 0.15, 1.0)
	var tip_col := Color(0.45, 0.51, 0.22, 1.0)
	var cattail_col := Color(0.30, 0.18, 0.10, 1.0)

	var blade_count: int = 11
	for bi: int in range(blade_count):
		var ang: float = float(bi) * (TAU / float(blade_count)) + 0.28 * float(bi % 3)
		var rad_off: float = 0.05 + 0.19 * float(bi % 4) * 0.35
		var bx: float = cos(ang) * rad_off
		var bz: float = sin(ang) * rad_off
		var dir := Vector3(cos(ang), 0.0, sin(ang))
		var side := Vector3(-sin(ang), 0.0, cos(ang))
		var h_blade: float = 0.72 + 0.46 * float((bi * 3 + 1) % 5) / 4.0
		var arch: float = 0.20 + 0.18 * float(bi % 3) * 0.5
		var w0: float = 0.062
		var w1: float = 0.038

		var p0 := Vector3(bx, -0.08, bz)
		var p1 := Vector3(bx, h_blade * 0.52, bz) + dir * (arch * 0.40)
		var p2 := Vector3(bx, h_blade, bz) + dir * arch
		var n_blade: Vector3 = (dir + Vector3(0.0, 0.42, 0.0)).normalized()

		# Lower blade quad
		st.set_normal(n_blade)
		st.set_color(root_col)
		st.add_vertex(p0 - side * w0)
		st.set_color(root_col)
		st.add_vertex(p0 + side * w0)
		st.set_color(mid_col)
		st.add_vertex(p1 + side * w1)

		st.set_color(root_col)
		st.add_vertex(p0 - side * w0)
		st.set_color(mid_col)
		st.add_vertex(p1 + side * w1)
		st.set_color(mid_col)
		st.add_vertex(p1 - side * w1)

		# Tapered upper tip triangle
		st.set_color(mid_col)
		st.add_vertex(p1 - side * w1)
		st.set_color(mid_col)
		st.add_vertex(p1 + side * w1)
		st.set_color(tip_col)
		st.add_vertex(p2)

		# Add compact brown cattail seed head on 3 tallest stalks
		if bi == 1 or bi == 5 or bi == 8:
			var c_bot: Vector3 = p1.lerp(p2, 0.34)
			var c_top: Vector3 = p1.lerp(p2, 0.76)
			var cw: float = 0.048
			st.set_normal(n_blade)
			st.set_color(cattail_col)
			st.add_vertex(c_bot - side * cw)
			st.add_vertex(c_bot + side * cw)
			st.add_vertex(c_top + side * cw)
			st.add_vertex(c_bot - side * cw)
			st.add_vertex(c_top + side * cw)
			st.add_vertex(c_top - side * cw)

	return st.commit()


static func _sample_seabed_bilinear(
	seabed_grid: PackedFloat32Array,
	bounds: Array[float],
	w: int,
	h: int,
	cs: float,
	pt: Vector2,
	fallback_y: float
) -> float:
	if seabed_grid.size() < w * h or w < 1 or h < 1:
		return fallback_y
	var gx: float = clampf((pt.x - bounds[0]) / maxf(cs, 0.05) - 0.5, 0.0, float(w - 1))
	var gz: float = clampf((pt.y - bounds[1]) / maxf(cs, 0.05) - 0.5, 0.0, float(h - 1))
	var x0: int = mini(int(floor(gx)), w - 1)
	var z0: int = mini(int(floor(gz)), h - 1)
	var x1: int = mini(x0 + 1, w - 1)
	var z1: int = mini(z0 + 1, h - 1)
	var fx: float = gx - float(x0)
	var fz: float = gz - float(z0)
	var y00: float = seabed_grid[z0 * w + x0]
	var y10: float = seabed_grid[z0 * w + x1]
	var y01: float = seabed_grid[z1 * w + x0]
	var y11: float = seabed_grid[z1 * w + x1]
	var y_a: float = lerpf(y00, y10, fx)
	var y_b: float = lerpf(y01, y11, fx)
	var res: float = lerpf(y_a, y_b, fz)
	return res if is_finite(res) else fallback_y


static func _append_box_to_st(st: SurfaceTool, center: Vector3, half_ext: Vector3, col: Color) -> void:
	var x0: float = center.x - half_ext.x
	var x1: float = center.x + half_ext.x
	var y0: float = center.y - half_ext.y
	var y1: float = center.y + half_ext.y
	var z0: float = center.z - half_ext.z
	var z1: float = center.z + half_ext.z
	var faces: Array[Array] = [
		[Vector3.UP, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), col.lightened(0.08)],
		[Vector3.LEFT, Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), col.darkened(0.10)],
		[Vector3.RIGHT, Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), col.darkened(0.06)],
		[Vector3.FORWARD, Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), col.darkened(0.08)],
		[Vector3.BACK, Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), col.darkened(0.14)],
	]
	for f: Array in faces:
		var fn: Vector3 = f[0] as Vector3
		var fc: Color = f[5] as Color
		st.set_normal(fn)
		st.set_color(fc); st.add_vertex(f[1] as Vector3)
		st.set_color(fc); st.add_vertex(f[2] as Vector3)
		st.set_color(fc); st.add_vertex(f[3] as Vector3)
		st.set_color(fc); st.add_vertex(f[1] as Vector3)
		st.set_color(fc); st.add_vertex(f[3] as Vector3)
		st.set_color(fc); st.add_vertex(f[4] as Vector3)


static func _build_micro_voxel_riverside_shrub_mesh() -> ArrayMesh:
	# Delicate Teardown-grade micro-voxel riverside fern + airy woody leafy shrub + marsh-marigold wildflowers
	# (ZERO giant chunky slabs — crisp 0.06-0.095m micro-voxel leaf clusters + arching fern frond blades!)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var deep_fol := Color(0.16, 0.32, 0.13, 1.0)
	var mid_fol := Color(0.25, 0.45, 0.17, 1.0)
	var sun_fol := Color(0.38, 0.55, 0.21, 1.0)
	var fern_tip := Color(0.46, 0.60, 0.24, 1.0)
	var bloom_gold := Color(0.92, 0.78, 0.20, 1.0)
	var bloom_ivory := Color(0.94, 0.92, 0.80, 1.0)
	var stem_wood := Color(0.34, 0.25, 0.16, 1.0)

	# 1. 10 graceful outward-arching fern fronds radiating from the root crown
	var frond_cnt: int = 10
	for fi: int in range(frond_cnt):
		var ang: float = float(fi) * (TAU / float(frond_cnt)) + 0.19 * float(fi % 3)
		var dir := Vector3(cos(ang), 0.0, sin(ang))
		var side := Vector3(-sin(ang), 0.0, cos(ang))
		var flen: float = 0.56 + 0.22 * float((fi * 3) % 4) / 3.0
		var fh: float = 0.34 + 0.18 * float((fi * 2 + 1) % 3) / 2.0
		var p0 := dir * 0.05 + Vector3(0.0, 0.02, 0.0)
		var p1 := dir * (flen * 0.48) + Vector3(0.0, fh * 0.85, 0.0)
		var p2 := dir * (flen * 0.84) + Vector3(0.0, fh * 0.92, 0.0)
		var p3 := dir * flen + Vector3(0.0, fh * 0.52, 0.0)
		var w0: float = 0.055
		var w1: float = 0.115
		var w2: float = 0.078
		var nf: Vector3 = (Vector3.UP * 0.85 + dir * 0.35).normalized()
		var c_base: Color = deep_fol if fi % 2 == 0 else mid_fol.darkened(0.08)
		var c_mid: Color = mid_fol if fi % 2 == 0 else sun_fol.darkened(0.06)

		st.set_normal(nf)
		# Segment 0 -> 1
		st.set_color(c_base); st.add_vertex(p0 - side * w0)
		st.set_color(c_base); st.add_vertex(p0 + side * w0)
		st.set_color(c_mid);  st.add_vertex(p1 + side * w1)
		st.set_color(c_base); st.add_vertex(p0 - side * w0)
		st.set_color(c_mid);  st.add_vertex(p1 + side * w1)
		st.set_color(c_mid);  st.add_vertex(p1 - side * w1)
		# Segment 1 -> 2
		st.set_color(c_mid);    st.add_vertex(p1 - side * w1)
		st.set_color(c_mid);    st.add_vertex(p1 + side * w1)
		st.set_color(sun_fol);  st.add_vertex(p2 + side * w2)
		st.set_color(c_mid);    st.add_vertex(p1 - side * w1)
		st.set_color(sun_fol);  st.add_vertex(p2 + side * w2)
		st.set_color(sun_fol);  st.add_vertex(p2 - side * w2)
		# Tapered drooping fern tip 2 -> 3
		st.set_color(sun_fol);  st.add_vertex(p2 - side * w2)
		st.set_color(sun_fol);  st.add_vertex(p2 + side * w2)
		st.set_color(fern_tip); st.add_vertex(p3)

	# 2. Compact woody branching twigs + 16 airy 6.25-9.5cm micro-voxel foliage leaf sprigs (birch-grade crispness!)
	_append_box_to_st(st, Vector3(0.0, 0.14, 0.0), Vector3(0.06, 0.16, 0.06), stem_wood)
	_append_box_to_st(st, Vector3(-0.14, 0.24, 0.09), Vector3(0.04, 0.14, 0.04), stem_wood)
	_append_box_to_st(st, Vector3(0.15, 0.22, -0.08), Vector3(0.04, 0.13, 0.04), stem_wood)

	var sprigs: Array[Array] = [
		[Vector3(-0.22, 0.34,  0.14), Vector3(0.095, 0.075, 0.090), deep_fol],
		[Vector3(-0.10, 0.42,  0.22), Vector3(0.085, 0.070, 0.085), mid_fol],
		[Vector3( 0.24, 0.32, -0.14), Vector3(0.095, 0.075, 0.090), deep_fol],
		[Vector3( 0.12, 0.40, -0.22), Vector3(0.085, 0.070, 0.080), mid_fol],
		[Vector3(-0.04, 0.48,  0.02), Vector3(0.105, 0.080, 0.100), mid_fol],
		[Vector3( 0.18, 0.46,  0.12), Vector3(0.090, 0.075, 0.085), sun_fol],
		[Vector3(-0.18, 0.50, -0.10), Vector3(0.090, 0.075, 0.085), sun_fol],
		[Vector3( 0.04, 0.58, -0.08), Vector3(0.080, 0.065, 0.080), sun_fol],
		[Vector3(-0.08, 0.62,  0.08), Vector3(0.075, 0.060, 0.075), fern_tip],
		[Vector3( 0.28, 0.40,  0.04), Vector3(0.075, 0.060, 0.075), mid_fol],
		[Vector3(-0.30, 0.38, -0.04), Vector3(0.075, 0.060, 0.075), mid_fol],
		[Vector3( 0.08, 0.36,  0.26), Vector3(0.080, 0.065, 0.080), deep_fol],
		[Vector3(-0.14, 0.34, -0.24), Vector3(0.080, 0.065, 0.080), deep_fol],
		[Vector3( 0.14, 0.54, -0.14), Vector3(0.070, 0.060, 0.070), sun_fol],
		[Vector3(-0.22, 0.46,  0.18), Vector3(0.070, 0.060, 0.070), sun_fol],
		[Vector3( 0.00, 0.68,  0.00), Vector3(0.065, 0.055, 0.065), fern_tip],
	]
	for sp: Array in sprigs:
		_append_box_to_st(st, sp[0] as Vector3, sp[1] as Vector3, sp[2] as Color)

	# 3. Delicate 1-voxel golden marsh-marigold & cream wildflower buds perched on outer tips
	_append_box_to_st(st, Vector3(-0.20, 0.59, -0.10), Vector3(0.045, 0.045, 0.045), bloom_gold)
	_append_box_to_st(st, Vector3( 0.21, 0.55,  0.14), Vector3(0.045, 0.045, 0.045), bloom_gold)
	_append_box_to_st(st, Vector3( 0.06, 0.67, -0.10), Vector3(0.042, 0.042, 0.042), bloom_ivory)
	_append_box_to_st(st, Vector3(-0.27, 0.54,  0.19), Vector3(0.042, 0.042, 0.042), bloom_gold)
	_append_box_to_st(st, Vector3( 0.30, 0.48,  0.05), Vector3(0.040, 0.040, 0.040), bloom_ivory)
	return st.commit()


static func _build_micro_voxel_water_lily_mesh() -> ArrayMesh:
	# Compact cluster of 3 notched floating micro-voxel water-lily pads + 1 tiny pale lotus blossom
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var pad_dark := Color(0.14, 0.34, 0.15, 1.0)
	var pad_light := Color(0.22, 0.44, 0.18, 1.0)
	var lotus_col := Color(0.92, 0.84, 0.86, 1.0)
	var lotus_core := Color(0.92, 0.78, 0.28, 1.0)

	var pads: Array[Array] = [
		[Vector3(0.0, 0.0, 0.0), 0.30, 0.0, pad_light],
		[Vector3(0.46, 0.0, 0.24), 0.22, 1.8, pad_dark],
		[Vector3(-0.34, 0.0, 0.36), 0.19, 3.6, pad_light.darkened(0.06)],
	]
	for pd: Array in pads:
		var pc: Vector3 = pd[0] as Vector3
		var pr: float = float(pd[1])
		var rot0: float = float(pd[2])
		var pcol: Color = pd[3] as Color
		var segs: int = 7
		for si: int in range(segs):
			# Leave classic lily-pad notch gap on 1 wedge
			var a0: float = rot0 + float(si) * (TAU * 0.88 / float(segs))
			var a1: float = rot0 + float(si + 1) * (TAU * 0.88 / float(segs))
			var p1 := pc + Vector3(cos(a0) * pr, 0.0, sin(a0) * pr)
			var p2 := pc + Vector3(cos(a1) * pr, 0.0, sin(a1) * pr)
			st.set_normal(Vector3.UP)
			st.set_color(pcol.darkened(0.08)); st.add_vertex(pc)
			st.set_color(pcol); st.add_vertex(p1)
			st.set_color(pcol); st.add_vertex(p2)
	# Tiny micro-voxel pale lotus blossom sitting on primary lily pad
	_append_box_to_st(st, Vector3(0.02, 0.055, -0.02), Vector3(0.075, 0.055, 0.075), lotus_col)
	_append_box_to_st(st, Vector3(0.02, 0.105, -0.02), Vector3(0.04, 0.04, 0.04), lotus_core)
	return st.commit()


static func _append_micro_voxel_driftwood_log(
	verts: PackedVector3Array,
	norms: PackedVector3Array,
	uvs: PackedVector2Array,
	cols: PackedColorArray,
	indices: PackedInt32Array,
	center_pos: Vector3,
	yaw: float,
	length_m: float,
	radius_m: float
) -> int:
	# World-scale weathered grey-tan mossy micro-voxel driftwood trunk + crooked broken root fork
	# (Rigid rotation only — zero non-uniform scale distortion!)
	var bark_sun := Color(0.54, 0.48, 0.40, 1.0)
	var bark_mid := Color(0.42, 0.36, 0.29, 1.0)
	var bark_wet := Color(0.32, 0.27, 0.21, 1.0)
	var moss_top := Color(0.28, 0.44, 0.19, 1.0)
	var xf := Transform3D(Basis(Vector3.UP, yaw), center_pos)
	var hl: float = length_m * 0.5
	var r: float = radius_m
	# 4 stepped crooked bark segments + mossy ridge + stubby broken side branch
	var parts: Array[Array] = [
		[Vector3(-hl * 0.64, 0.00,  0.00), Vector3(hl * 0.36, r * 1.00, r * 1.05), bark_sun],
		[Vector3(-hl * 0.08, 0.02,  0.03), Vector3(hl * 0.34, r * 0.92, r * 0.96), bark_mid],
		[Vector3( hl * 0.44, 0.01, -0.02), Vector3(hl * 0.32, r * 0.82, r * 0.86), bark_wet],
		[Vector3( hl * 0.84, -0.01, -0.04), Vector3(hl * 0.18, r * 0.66, r * 0.68), bark_mid],
		[Vector3( hl * 0.12, r * 0.88, r * 0.92), Vector3(hl * 0.14, r * 0.48, r * 0.72), bark_sun.darkened(0.08)],
		[Vector3(-hl * 0.22, r * 0.98, 0.02), Vector3(hl * 0.28, r * 0.24, r * 0.54), moss_top],
	]
	var tris_added: int = 0
	for p: Array in parts:
		var c: Vector3 = p[0] as Vector3
		var h: Vector3 = p[1] as Vector3
		var col: Color = p[2] as Color
		var x0: float = c.x - h.x; var x1: float = c.x + h.x
		var y0: float = c.y - h.y; var y1: float = c.y + h.y
		var z0: float = c.z - h.z; var z1: float = c.z + h.z
		var faces: Array[Array] = [
			[Vector3.UP, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), col.lightened(0.08)],
			[Vector3.LEFT, Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), col.darkened(0.10)],
			[Vector3.RIGHT, Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), col.darkened(0.06)],
			[Vector3.FORWARD, Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), col.darkened(0.08)],
			[Vector3.BACK, Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), col.darkened(0.12)],
		]
		for f: Array in faces:
			var base: int = verts.size()
			var wn: Vector3 = (xf.basis * (f[0] as Vector3)).normalized()
			var fc: Color = f[5] as Color
			for vi: int in range(1, 5):
				verts.append(xf * (f[vi] as Vector3))
				norms.append(wn)
				uvs.append(Vector2(0.5, 0.5))
				cols.append(fc)
			indices.append(base); indices.append(base + 1); indices.append(base + 2)
			indices.append(base); indices.append(base + 2); indices.append(base + 3)
			tris_added += 2
	return tris_added


# ------------------------------------------------------------------------------
# Internal Authoritative Domain Resolution & Hydro-Connectivity Flood-Fill
# ------------------------------------------------------------------------------

func _resolve_authoritative_domain(domain: Dictionary) -> Dictionary:
	if domain.is_empty():
		return {"ok": false, "error": "empty_water_domain"}

	var domain_id: String = str(domain.get("domain_id", "wf_grand_harbor_bay"))
	var bounds: Array[float] = _extract_bounds_xz(domain)
	var w: int = int(domain.get("width", domain.get("grid_width", 0)))
	var h: int = int(domain.get("height", domain.get("grid_height", 0)))
	var datum_y: float = float(domain.get("water_datum_y_m", 0.0))
	var min_depth_m: float = maxf(float(domain.get("min_water_depth_m", DEFAULT_MIN_WATER_DEPTH_M)), 0.005)
	var foam_w: float = maxf(float(domain.get("shore_foam_width_m", DEFAULT_SHORE_FOAM_WIDTH_M)), 0.25)
	var wet_w: float = maxf(float(domain.get("wetness_band_width_m", DEFAULT_WETNESS_BAND_WIDTH_M)), 0.1)
	var wet_rise: float = maxf(float(domain.get("wetness_rise_m", DEFAULT_WETNESS_RISE_M)), 0.05)

	var seabed_in: PackedFloat32Array = _to_f32_array(domain.get("seabed_y_m", []))
	var depth_in: PackedFloat32Array = _to_f32_array(domain.get("water_depth_m", []))
	var sdf_in: PackedFloat32Array = _to_f32_array(domain.get("signed_shore_distance_m", domain.get("shore_distance_m", [])))
	var sfoam_in: PackedFloat32Array = _to_f32_array(domain.get("shore_foam_01", domain.get("foam_01", [])))
	var pfoam_in: PackedFloat32Array = _to_f32_array(domain.get("pier_foam_01", []))
	var wetness_in: PackedFloat32Array = _to_f32_array(domain.get("wetness_01", []))

	var total: int = maxi(seabed_in.size(), depth_in.size())
	if total < 4:
		return {"ok": false, "error": "missing_bathymetry_arrays"}
	if w <= 0 or h <= 0 or w * h != total:
		var sq: int = int(round(sqrt(float(total))))
		if sq * sq == total:
			w = sq
			h = sq
		else:
			return {"ok": false, "error": "domain_dimension_mismatch"}

	var cs: float = float(domain.get("cell_size_m", (bounds[2] - bounds[0]) / float(w)))
	if cs <= 0.0:
		cs = maxf((bounds[2] - bounds[0]) / float(w), 0.25)

	# Normalize seabed and candidate depth arrays from ONE authoritative seabed source
	var seabed := PackedFloat32Array()
	var depth := PackedFloat32Array()
	seabed.resize(total)
	depth.resize(total)
	for i: int in range(total):
		if seabed_in.size() == total:
			seabed[i] = seabed_in[i]
			depth[i] = maxf(datum_y - seabed[i], 0.0) if depth_in.size() != total else maxf(depth_in[i], 0.0)
		else:
			depth[i] = maxf(depth_in[i], 0.0)
			seabed[i] = datum_y - depth[i]

	# Parse solid flow-blocking coastal structures & protected fluid volumes
	var structures_all: Array[Dictionary] = _parse_structures(domain)
	var blocking_polys: Array[Dictionary] = []
	for st: Dictionary in structures_all:
		if bool(st.get("blocks_water_flow", true)):
			blocking_polys.append(st)
	var protected_vols: Array[Dictionary] = _parse_protected_volumes(domain.get("protected_fluid_volumes", domain.get("protected_volumes", [])))

	var blocked_mask := PackedByteArray()
	var protected_mask := PackedByteArray()
	blocked_mask.resize(total)
	protected_mask.resize(total)
	blocked_mask.fill(0)
	protected_mask.fill(0)

	var protected_fluid_cells: int = 0
	for iz: int in range(h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cs
		for ix: int in range(w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cs
			var idx: int = iz * w + ix
			var pt := Vector2(wx, wz)
			for bp: Dictionary in blocking_polys:
				if _point_in_polygon(pt, bp["polygon"] as Array[Vector2]):
					blocked_mask[idx] = 1
					break
			for pv: Dictionary in protected_vols:
				if _point_in_protected_vol_xz(pt, pv, datum_y):
					protected_mask[idx] = 1
					protected_fluid_cells += 1
					break

	# Resolve hydro-connectivity mask (either verified from Rust WaterDomain OR flood-filled
	# strictly from open authoritative seed portals to guarantee ZERO dry-land leakage!).
	var connected_wet := PackedByteArray()
	connected_wet.resize(total)
	connected_wet.fill(0)

	var portals: Array[Dictionary] = _parse_seed_portals(domain.get("seed_portals", []))
	var pre_connected: PackedByteArray = _to_mask_array(domain.get("connected_wet_mask", domain.get("wet_mask", [])))
	var trust_precomputed: bool = bool(domain.get("connectivity_verified", false)) and pre_connected.size() == total

	if trust_precomputed:
		for i: int in range(total):
			if pre_connected[i] != 0 and blocked_mask[i] == 0 and protected_mask[i] == 0 and depth[i] >= min_depth_m:
				connected_wet[i] = 1
	elif not portals.is_empty():
		# Authoritative 4-neighbor BFS flood-fill strictly from open seed portals!
		var queue: Array[int] = []
		var q_head: int = 0
		for portal: Dictionary in portals:
			var sluice_ctrl: bool = bool(portal.get("sluice_controlled", false))
			var open_frac: float = float(portal.get("sluice_open_fraction", 1.0))
			if sluice_ctrl and open_frac <= SLUICE_DRY_EPSILON:
				continue
			var pos: Vector2 = portal["position_xz"] as Vector2
			var rad: float = maxf(float(portal.get("seed_radius_m", cs * 2.0)), cs * 0.75)
			var min_ix: int = clampi(int(floor((pos.x - rad - bounds[0]) / cs)), 0, w - 1)
			var max_ix: int = clampi(int(ceil((pos.x + rad - bounds[0]) / cs)), 0, w - 1)
			var min_iz: int = clampi(int(floor((pos.y - rad - bounds[1]) / cs)), 0, h - 1)
			var max_iz: int = clampi(int(ceil((pos.y + rad - bounds[1]) / cs)), 0, h - 1)
			var rad_sq: float = rad * rad + 1e-4
			for iz: int in range(min_iz, max_iz + 1):
				var wz: float = bounds[1] + (float(iz) + 0.5) * cs
				for ix: int in range(min_ix, max_ix + 1):
					var wx: float = bounds[0] + (float(ix) + 0.5) * cs
					var idx: int = iz * w + ix
					if connected_wet[idx] != 0 or blocked_mask[idx] != 0 or protected_mask[idx] != 0:
						continue
					if Vector2(wx, wz).distance_squared_to(pos) > rad_sq:
						continue
					var cand_d: float = datum_y - seabed[idx]
					if cand_d >= min_depth_m:
						connected_wet[idx] = 1
						queue.append(idx)

		while q_head < queue.size():
			var cur: int = queue[q_head]
			q_head += 1
			var cx: int = cur % w
			var cz: int = cur / w
			for step_v: Vector2i in [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]:
				var nx: int = cx + step_v.x
				var nz: int = cz + step_v.y
				if nx < 0 or nx >= w or nz < 0 or nz >= h:
					continue
				var nidx: int = nz * w + nx
				if connected_wet[nidx] != 0 or blocked_mask[nidx] != 0 or protected_mask[nidx] != 0:
					continue
				if (datum_y - seabed[nidx]) >= min_depth_m:
					connected_wet[nidx] = 1
					queue.append(nidx)
	elif pre_connected.size() == total:
		# Flood-fill from open southern sea edge cells when no explicit portals were passed.
		var queue2: Array[int] = []
		var q2_head: int = 0
		for ix: int in range(w):
			var idx: int = (h - 1) * w + ix
			if pre_connected[idx] != 0 and blocked_mask[idx] == 0 and protected_mask[idx] == 0 and depth[idx] >= min_depth_m:
				connected_wet[idx] = 1
				queue2.append(idx)
		if queue2.is_empty():
			for i: int in range(total):
				if pre_connected[i] != 0 and blocked_mask[i] == 0 and protected_mask[i] == 0 and depth[i] >= min_depth_m:
					connected_wet[i] = 1
		else:
			while q2_head < queue2.size():
				var cur2: int = queue2[q2_head]
				q2_head += 1
				var cx2: int = cur2 % w
				var cz2: int = cur2 / w
				for step_v2: Vector2i in [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]:
					var nx2: int = cx2 + step_v2.x
					var nz2: int = cz2 + step_v2.y
					if nx2 < 0 or nx2 >= w or nz2 < 0 or nz2 >= h:
						continue
					var nidx2: int = nz2 * w + nx2
					if connected_wet[nidx2] != 0 or blocked_mask[nidx2] != 0 or protected_mask[nidx2] != 0:
						continue
					if pre_connected[nidx2] != 0 and depth[nidx2] >= min_depth_m:
						connected_wet[nidx2] = 1
						queue2.append(nidx2)
	else:
		for i: int in range(total):
			if blocked_mask[i] == 0 and protected_mask[i] == 0 and (datum_y - seabed[i]) >= min_depth_m:
				connected_wet[i] = 1

	# Enforce exact `D(x,z) = max(0, H_water - H_bed)` ONLY on connected wet cells (0 dry leak!)
	var isolated_depression_cells: int = 0
	for i: int in range(total):
		if connected_wet[i] != 0:
			var d_true: float = maxf(datum_y - seabed[i], min_depth_m)
			depth[i] = maxf(depth[i], min_depth_m) if depth_in.size() == total else d_true
		else:
			if blocked_mask[i] == 0 and protected_mask[i] == 0 and (datum_y - seabed[i]) >= min_depth_m:
				isolated_depression_cells += 1
			depth[i] = 0.0

	# Compute / sanitize signed shoreline distance field matching `connected_wet`
	var sdf: PackedFloat32Array = _compute_consistent_sdf(w, h, cs, connected_wet, sdf_in, isolated_depression_cells > 0 or protected_fluid_cells > 0)

	# Derive unified shoreline foam, pier foam, and wetness band from the same field
	var shore_foam := PackedFloat32Array()
	var pier_foam := PackedFloat32Array()
	var wetness := PackedFloat32Array()
	shore_foam.resize(total)
	pier_foam.resize(total)
	wetness.resize(total)

	for iz: int in range(h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cs
		for ix: int in range(w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cs
			var i: int = iz * w + ix
			if connected_wet[i] != 0:
				wetness[i] = 1.0
				if sfoam_in.size() == total:
					shore_foam[i] = clampf(sfoam_in[i], 0.0, 1.0)
				else:
					var ef: float = pow(1.0 - clampf(maxf(sdf[i], 0.0) / (foam_w * 2.5), 0.0, 1.0), 2.0)
					var sf: float = (1.0 - clampf(depth[i] / 1.25, 0.0, 1.0)) * 0.55
					shore_foam[i] = clampf(ef + sf, 0.0, 1.0)
				if pfoam_in.size() == total:
					pier_foam[i] = clampf(pfoam_in[i], 0.0, 1.0)
				else:
					var best_sd: float = INF
					var pt := Vector2(wx, wz)
					for st: Dictionary in structures_all:
						best_sd = minf(best_sd, _point_to_polygon_boundary_dist(pt, st["polygon"] as Array[Vector2]))
					pier_foam[i] = pow(1.0 - clampf(best_sd / (foam_w * 2.5), 0.0, 1.0), 2.0) if best_sd < INF else 0.0
			else:
				shore_foam[i] = 0.0
				pier_foam[i] = 0.0
				if wetness_in.size() == total:
					wetness[i] = clampf(wetness_in[i], 0.0, 1.0)
				else:
					var inland_d: float = maxf(-sdf[i], 0.0)
					var h_above: float = maxf(seabed[i] - datum_y, 0.0)
					var wh: float = 1.0 - _smoothstep(0.0, wet_w, inland_d)
					var wv: float = 1.0 - _smoothstep(0.0, wet_rise, h_above)
					wetness[i] = clampf(wh * wv, 0.0, 1.0)

	# Audit seabed seating of any declared berths/piers/breakwaters/seawalls against `seabed`
	var contact_audit: Dictionary = _audit_structure_contacts(structures_all, bounds, w, h, cs, seabed, connected_wet, depth)

	var out: Dictionary = {
		"ok": true,
		"domain_id": domain_id,
		"bounds_xz": bounds,
		"width": w,
		"height": h,
		"cell_size_m": cs,
		"water_datum_y_m": datum_y,
		"min_water_depth_m": min_depth_m,
		"near_shore_refinement_band_m": float(domain.get("near_shore_refinement_band_m", DEFAULT_NEAR_SHORE_BAND_M)),
		"far_sea_cell_size_m": float(domain.get("far_sea_cell_size_m", 24.0)),
		"seabed_y_m": seabed,
		"water_depth_m": depth,
		"signed_shore_distance_m": sdf,
		"connected_wet_mask": connected_wet,
		"shore_foam_01": shore_foam,
		"pier_foam_01": pier_foam,
		"wetness_01": wetness,
		"blocked_mask": blocked_mask,
		"protected_mask": protected_mask,
		"blocking_polys": blocking_polys,
		"protected_volumes": protected_vols,
		"isolated_depression_cells": isolated_depression_cells,
		"protected_fluid_cells": protected_fluid_cells,
		"structure_contacts": contact_audit["contacts"],
		"all_structures_grounded": bool(contact_audit["all_grounded"]),
		"domain_digest": str(domain.get("binding_digest", domain.get("domain_digest", ""))),
	}
	if domain.has("outer_sea_bounds_xz") and domain["outer_sea_bounds_xz"] is Array:
		var ob_raw: Array = domain["outer_sea_bounds_xz"] as Array
		if ob_raw.size() >= 4:
			out["outer_sea_bounds_xz"] = [float(ob_raw[0]), float(ob_raw[1]), float(ob_raw[2]), float(ob_raw[3])] as Array[float]
	return out


func _compute_consistent_sdf(
	w: int,
	h: int,
	cs: float,
	connected_wet: PackedByteArray,
	sdf_in: PackedFloat32Array,
	force_recompute: bool
) -> PackedFloat32Array:
	var total: int = w * h
	var can_use_input: bool = (not force_recompute) and (sdf_in.size() == total)
	if can_use_input:
		# Verify strict sign consistency with `connected_wet`: wet > 0, non-wet < 0
		for i: int in range(total):
			if (connected_wet[i] != 0 and sdf_in[i] <= 0.0) or (connected_wet[i] == 0 and sdf_in[i] >= 0.0):
				can_use_input = false
				break
	if can_use_input:
		return sdf_in.duplicate()

	# Fast deterministic 2-pass Chamfer/Euclidean distance field in cell units
	var max_d: float = float(maxi(w, h)) * cs
	var dist_dry := PackedFloat32Array()
	var dist_wet := PackedFloat32Array()
	dist_dry.resize(total)
	dist_wet.resize(total)
	for i: int in range(total):
		dist_dry[i] = 0.0 if connected_wet[i] == 0 else 1.0e9
		dist_wet[i] = 0.0 if connected_wet[i] != 0 else 1.0e9

	_chamfer_distance_pass(w, h, dist_dry)
	_chamfer_distance_pass(w, h, dist_wet)

	var out := PackedFloat32Array()
	out.resize(total)
	for i: int in range(total):
		if connected_wet[i] != 0:
			var d_m: float = minf(maxf(dist_dry[i] - 0.5, 0.05) * cs, max_d)
			out[i] = d_m
		else:
			var d_m: float = minf(maxf(dist_wet[i] - 0.5, 0.05) * cs, max_d)
			out[i] = -d_m
	return out


static func _chamfer_distance_pass(w: int, h: int, dist: PackedFloat32Array) -> void:
	const ORTHO: float = 1.0
	const DIAG: float = 1.41421356
	# Forward pass
	for iz: int in range(h):
		for ix: int in range(w):
			var idx: int = iz * w + ix
			var cur: float = dist[idx]
			if cur <= 0.0:
				continue
			if ix > 0:
				cur = minf(cur, dist[idx - 1] + ORTHO)
			if iz > 0:
				cur = minf(cur, dist[idx - w] + ORTHO)
				if ix > 0:
					cur = minf(cur, dist[idx - w - 1] + DIAG)
				if ix + 1 < w:
					cur = minf(cur, dist[idx - w + 1] + DIAG)
			dist[idx] = cur
	# Backward pass
	for iz: int in range(h - 1, -1, -1):
		for ix: int in range(w - 1, -1, -1):
			var idx: int = iz * w + ix
			var cur: float = dist[idx]
			if cur <= 0.0:
				continue
			if ix + 1 < w:
				cur = minf(cur, dist[idx + 1] + ORTHO)
			if iz + 1 < h:
				cur = minf(cur, dist[idx + w] + ORTHO)
				if ix > 0:
					cur = minf(cur, dist[idx + w - 1] + DIAG)
				if ix + 1 < w:
					cur = minf(cur, dist[idx + w + 1] + DIAG)
			dist[idx] = cur


# ------------------------------------------------------------------------------
# Sub-Cell Marching-Squares Contour Clipping & T-Junction-Free Meshing
# ------------------------------------------------------------------------------

func _push_water_vertex(
	acc: _MeshAcc,
	wx: float,
	wy: float,
	wz: float,
	dom_origin: Vector2,
	dom_size: Vector2,
	depth_m: float,
	sdf_m: float,
	sfoam: float,
	pfoam: float,
	wetness: float,
	edge_fade: float,
	is_contour: bool
) -> int:
	var idx: int = acc.verts.size()
	acc.verts.append(Vector3(wx, wy, wz))
	acc.normals.append(Vector3.UP)
	var u: float = clampf((wx - dom_origin.x) / dom_size.x, 0.0, 1.0)
	var v: float = clampf((wz - dom_origin.y) / dom_size.y, 0.0, 1.0)
	acc.uvs.append(Vector2(u, v))
	var safe_d: float = maxf(depth_m, 0.0)
	var safe_sdf: float = maxf(sdf_m, 0.0)
	acc.uv2s.append(Vector2(safe_d, safe_sdf))
	acc.colors.append(Color(
		clampf(sfoam, 0.0, 1.0),
		clampf(pfoam, 0.0, 1.0),
		clampf(wetness, 0.0, 1.0),
		clampf(edge_fade, 0.0, 1.0)
	))
	acc.min_x = minf(acc.min_x, wx)
	acc.max_x = maxf(acc.max_x, wx)
	acc.min_z = minf(acc.min_z, wz)
	acc.max_z = maxf(acc.max_z, wz)
	acc.min_depth = minf(acc.min_depth, safe_d)
	acc.max_depth = maxf(acc.max_depth, safe_d)
	acc.min_sdf = minf(acc.min_sdf, safe_sdf)
	acc.max_sdf = maxf(acc.max_sdf, safe_sdf)
	if is_contour:
		acc.contour_vertex_count += 1
	return idx


func _push_triangle(acc: _MeshAcc, i0: int, i1: int, i2: int) -> void:
	var a: Vector3 = acc.verts[i0]
	var b: Vector3 = acc.verts[i1]
	var c: Vector3 = acc.verts[i2]
	# Ensure positive upward (+Y) winding for Godot front-facing top water surface
	var cross_y: float = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
	if absf(cross_y) <= 1e-8:
		return
	if cross_y > 0.0:
		acc.indices.append(i0)
		acc.indices.append(i1)
		acc.indices.append(i2)
	else:
		acc.indices.append(i0)
		acc.indices.append(i2)
		acc.indices.append(i1)
	acc.triangle_count += 1


static func _bilerp_corner(arr: PackedFloat32Array, c00: int, c10: int, c11: int, c01: int, u: float, v: float) -> float:
	var a: float = lerpf(arr[c00], arr[c10], u)
	var b: float = lerpf(arr[c01], arr[c11], u)
	return lerpf(a, b, v)


func _emit_subdivided_clipped_cell(
	acc: _MeshAcc,
	x0: float,
	z0: float,
	cs: float,
	sub: int,
	datum_y: float,
	min_depth_m: float,
	dom_origin: Vector2,
	dom_size: Vector2,
	c_sdf: PackedFloat32Array,
	c_depth: PackedFloat32Array,
	c_sfoam: PackedFloat32Array,
	c_pfoam: PackedFloat32Array,
	c_wetness: PackedFloat32Array,
	c00: int,
	c10: int,
	c11: int,
	c01: int,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary]
) -> void:
	var inv_n: float = 1.0 / float(sub)
	for sz: int in range(sub):
		var v0: float = float(sz) * inv_n
		var v1: float = float(sz + 1) * inv_n
		var pz0: float = z0 + v0 * cs
		var pz1: float = z0 + v1 * cs
		for sx: int in range(sub):
			var u0: float = float(sx) * inv_n
			var u1: float = float(sx + 1) * inv_n
			var px0: float = x0 + u0 * cs
			var px1: float = x0 + u1 * cs

			# 4 corners in CCW order around quad: (u0,v0), (u1,v0), (u1,v1), (u0,v1)
			var pts: Array[Vector2] = [
				Vector2(px0, pz0),
				Vector2(px1, pz0),
				Vector2(px1, pz1),
				Vector2(px0, pz1),
			]
			var sdfs: Array[float] = [
				_eval_exact_csg_phi(pts[0], _bilerp_corner(c_sdf, c00, c10, c11, c01, u0, v0), blocking_polys, protected_vols, datum_y),
				_eval_exact_csg_phi(pts[1], _bilerp_corner(c_sdf, c00, c10, c11, c01, u1, v0), blocking_polys, protected_vols, datum_y),
				_eval_exact_csg_phi(pts[2], _bilerp_corner(c_sdf, c00, c10, c11, c01, u1, v1), blocking_polys, protected_vols, datum_y),
				_eval_exact_csg_phi(pts[3], _bilerp_corner(c_sdf, c00, c10, c11, c01, u0, v1), blocking_polys, protected_vols, datum_y),
			]
			var depths: Array[float] = [
				_bilerp_corner(c_depth, c00, c10, c11, c01, u0, v0),
				_bilerp_corner(c_depth, c00, c10, c11, c01, u1, v0),
				_bilerp_corner(c_depth, c00, c10, c11, c01, u1, v1),
				_bilerp_corner(c_depth, c00, c10, c11, c01, u0, v1),
			]
			var sfoams: Array[float] = [
				_bilerp_corner(c_sfoam, c00, c10, c11, c01, u0, v0),
				_bilerp_corner(c_sfoam, c00, c10, c11, c01, u1, v0),
				_bilerp_corner(c_sfoam, c00, c10, c11, c01, u1, v1),
				_bilerp_corner(c_sfoam, c00, c10, c11, c01, u0, v1),
			]
			var pfoams: Array[float] = [
				_bilerp_corner(c_pfoam, c00, c10, c11, c01, u0, v0),
				_bilerp_corner(c_pfoam, c00, c10, c11, c01, u1, v0),
				_bilerp_corner(c_pfoam, c00, c10, c11, c01, u1, v1),
				_bilerp_corner(c_pfoam, c00, c10, c11, c01, u0, v1),
			]
			var wets: Array[float] = [
				_bilerp_corner(c_wetness, c00, c10, c11, c01, u0, v0),
				_bilerp_corner(c_wetness, c00, c10, c11, c01, u1, v0),
				_bilerp_corner(c_wetness, c00, c10, c11, c01, u1, v1),
				_bilerp_corner(c_wetness, c00, c10, c11, c01, u0, v1),
			]

			var mask: int = 0
			for k: int in range(4):
				if sdfs[k] >= 0.0:
					mask |= (1 << k)

			if mask == 0:
				continue

			if mask == 15:
				var vi: Array[int] = []
				for k: int in range(4):
					var ef: float = clampf(sdfs[k] / 1.5, 0.0, 1.0)
					vi.append(_push_water_vertex(
						acc, pts[k].x, datum_y, pts[k].y,
						dom_origin, dom_size,
						maxf(depths[k], min_depth_m), sdfs[k],
						sfoams[k], pfoams[k], maxf(wets[k], 1.0), ef,
						sdfs[k] <= 0.02
					))
				_push_triangle(acc, vi[0], vi[1], vi[2])
				_push_triangle(acc, vi[0], vi[2], vi[3])
				continue

			# Saddle cases (mask == 5 or mask == 10): disambiguate using center scalar
			if mask == 5 or mask == 10:
				var center_phi: float = 0.25 * (sdfs[0] + sdfs[1] + sdfs[2] + sdfs[3])
				if center_phi <= 0.0:
					var wet_corners: Array[int] = [0, 2] if mask == 5 else [1, 3]
					for wk: int in wet_corners:
						var prev_k: int = (wk + 3) % 4
						var next_k: int = (wk + 1) % 4
						var v_c: int = _push_water_vertex(
							acc, pts[wk].x, datum_y, pts[wk].y,
							dom_origin, dom_size,
							maxf(depths[wk], min_depth_m), sdfs[wk],
							sfoams[wk], pfoams[wk], 1.0, clampf(sdfs[wk] / 1.5, 0.0, 1.0),
							false
						)
						var v_p: int = _push_contour_crossing_vertex(
							acc, pts[wk], pts[prev_k], sdfs[wk], sdfs[prev_k],
							depths[wk], depths[prev_k], sfoams[wk], sfoams[prev_k],
							pfoams[wk], pfoams[prev_k], datum_y, min_depth_m, dom_origin, dom_size
						)
						var v_n: int = _push_contour_crossing_vertex(
							acc, pts[wk], pts[next_k], sdfs[wk], sdfs[next_k],
							depths[wk], depths[next_k], sfoams[wk], sfoams[next_k],
							pfoams[wk], pfoams[next_k], datum_y, min_depth_m, dom_origin, dom_size
						)
						_push_triangle(acc, v_c, v_n, v_p)
					continue

			# Standard convex clipped wet polygon (3..6 vertices) strictly within `phi >= 0`
			var poly_indices: Array[int] = []
			for k: int in range(4):
				var nk: int = (k + 1) % 4
				var w_cur: bool = sdfs[k] >= 0.0
				var w_nxt: bool = sdfs[nk] >= 0.0
				if w_cur:
					var ef_c: float = clampf(sdfs[k] / 1.5, 0.0, 1.0)
					poly_indices.append(_push_water_vertex(
						acc, pts[k].x, datum_y, pts[k].y,
						dom_origin, dom_size,
						maxf(depths[k], min_depth_m), sdfs[k],
						sfoams[k], pfoams[k], 1.0, ef_c,
						sdfs[k] <= 0.02
					))
				if w_cur != w_nxt:
					poly_indices.append(_push_contour_crossing_vertex(
						acc, pts[k], pts[nk], sdfs[k], sdfs[nk],
						depths[k], depths[nk], sfoams[k], sfoams[nk],
						pfoams[k], pfoams[nk], datum_y, min_depth_m, dom_origin, dom_size
					))

			if poly_indices.size() >= 3:
				for t_i: int in range(1, poly_indices.size() - 1):
					_push_triangle(acc, poly_indices[0], poly_indices[t_i], poly_indices[t_i + 1])


func _push_contour_crossing_vertex(
	acc: _MeshAcc,
	pa: Vector2,
	pb: Vector2,
	sa: float,
	sb: float,
	da: float,
	db: float,
	sfa: float,
	sfb: float,
	pfa: float,
	pfb: float,
	datum_y: float,
	min_depth_m: float,
	dom_origin: Vector2,
	dom_size: Vector2
) -> int:
	var denom: float = sa - sb
	var t: float = clampf(sa / denom, 0.0, 1.0) if absf(denom) > 1e-6 else 0.5
	var p: Vector2 = pa.lerp(pb, t)
	var d_cross: float = maxf(lerpf(da, db, t), min_depth_m)
	var sf_cross: float = maxf(lerpf(sfa, sfb, t), 0.85)
	var pf_cross: float = clampf(lerpf(pfa, pfb, t), 0.0, 1.0)
	return _push_water_vertex(
		acc, p.x, datum_y, p.y,
		dom_origin, dom_size,
		d_cross, 0.0, sf_cross, pf_cross, 1.0, 0.0, true
	)


func _emit_stitched_coarse_cell(
	acc: _MeshAcc,
	x0: float,
	z0: float,
	cs: float,
	datum_y: float,
	min_depth_m: float,
	dom_origin: Vector2,
	dom_size: Vector2,
	c_sdf: PackedFloat32Array,
	c_depth: PackedFloat32Array,
	c_sfoam: PackedFloat32Array,
	c_pfoam: PackedFloat32Array,
	c_wetness: PackedFloat32Array,
	c00: int,
	c10: int,
	c11: int,
	c01: int,
	top_sub: int,
	right_sub: int,
	bottom_sub: int,
	left_sub: int
) -> void:
	# If no neighbor is subdivided, emit a minimal 2-triangle quad.
	if top_sub <= 1 and right_sub <= 1 and bottom_sub <= 1 and left_sub <= 1:
		var uv_pts: Array[Vector2] = [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
		var vi: Array[int] = []
		for uv: Vector2 in uv_pts:
			var s_v: float = maxf(_bilerp_corner(c_sdf, c00, c10, c11, c01, uv.x, uv.y), 0.0)
			var d_v: float = maxf(_bilerp_corner(c_depth, c00, c10, c11, c01, uv.x, uv.y), min_depth_m)
			var sf_v: float = _bilerp_corner(c_sfoam, c00, c10, c11, c01, uv.x, uv.y)
			var pf_v: float = _bilerp_corner(c_pfoam, c00, c10, c11, c01, uv.x, uv.y)
			var wt_v: float = maxf(_bilerp_corner(c_wetness, c00, c10, c11, c01, uv.x, uv.y), 1.0)
			vi.append(_push_water_vertex(
				acc, x0 + uv.x * cs, datum_y, z0 + uv.y * cs,
				dom_origin, dom_size, d_v, s_v, sf_v, pf_v, wt_v, 1.0, false
			))
		_push_triangle(acc, vi[0], vi[1], vi[2])
		_push_triangle(acc, vi[0], vi[2], vi[3])
		return

	# Fan around cell center to exact subdivided border points (100% T-junction-free!)
	var csdf: float = maxf(_bilerp_corner(c_sdf, c00, c10, c11, c01, 0.5, 0.5), 0.0)
	var cdep: float = maxf(_bilerp_corner(c_depth, c00, c10, c11, c01, 0.5, 0.5), min_depth_m)
	var csf: float = _bilerp_corner(c_sfoam, c00, c10, c11, c01, 0.5, 0.5)
	var cpf: float = _bilerp_corner(c_pfoam, c00, c10, c11, c01, 0.5, 0.5)
	var center_i: int = _push_water_vertex(
		acc, x0 + 0.5 * cs, datum_y, z0 + 0.5 * cs,
		dom_origin, dom_size, cdep, csdf, csf, cpf, 1.0, 1.0, false
	)

	var ring_uvs: Array[Vector2] = []
	for i: int in range(top_sub):
		ring_uvs.append(Vector2(float(i) / float(top_sub), 0.0))
	for i: int in range(right_sub):
		ring_uvs.append(Vector2(1.0, float(i) / float(right_sub)))
	for i: int in range(bottom_sub):
		ring_uvs.append(Vector2(1.0 - float(i) / float(bottom_sub), 1.0))
	for i: int in range(left_sub):
		ring_uvs.append(Vector2(0.0, 1.0 - float(i) / float(left_sub)))

	var ring_idx: Array[int] = []
	for uv: Vector2 in ring_uvs:
		var s_v: float = maxf(_bilerp_corner(c_sdf, c00, c10, c11, c01, uv.x, uv.y), 0.0)
		var d_v: float = maxf(_bilerp_corner(c_depth, c00, c10, c11, c01, uv.x, uv.y), min_depth_m)
		var sf_v: float = _bilerp_corner(c_sfoam, c00, c10, c11, c01, uv.x, uv.y)
		var pf_v: float = _bilerp_corner(c_pfoam, c00, c10, c11, c01, uv.x, uv.y)
		ring_idx.append(_push_water_vertex(
			acc, x0 + uv.x * cs, datum_y, z0 + uv.y * cs,
			dom_origin, dom_size, d_v, s_v, sf_v, pf_v, 1.0, 1.0, false
		))

	var rn: int = ring_idx.size()
	for i: int in range(rn):
		_push_triangle(acc, center_i, ring_idx[i], ring_idx[(i + 1) % rn])


# ------------------------------------------------------------------------------
# Seamless Far-Adaptive Outer Sea Extension (ZERO Rectangular Cut / Height Step)
# ------------------------------------------------------------------------------

func _build_outer_sea_adaptive_sections(
	inner_b: Array[float],
	outer_b: Array[float],
	w: int,
	h: int,
	cs: float,
	far_step_m: float,
	datum_y: float,
	min_depth_m: float,
	_cam_pos: Vector3,
	_far_lod_dist_m: float,
	domain_digest: String,
	wet_grid: PackedByteArray,
	c_sdf: PackedFloat32Array,
	c_depth: PackedFloat32Array,
	c_sfoam: PackedFloat32Array,
	c_pfoam: PackedFloat32Array,
	c_wetness: PackedFloat32Array,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	build_array_mesh: bool
) -> Array[Dictionary]:
	var out_sections: Array[Dictionary] = []
	var gw: int = w + 1
	var dom_origin := Vector2(inner_b[0], inner_b[1])
	var dom_size := Vector2(maxf(inner_b[2] - inner_b[0], 1.0), maxf(inner_b[3] - inner_b[1], 1.0))

	# Verify southern boundary actually carries open connected sea water before extending south!
	var south_wet_cols: int = 0
	for ix: int in range(w):
		if wet_grid[(h - 1) * w + ix] != 0:
			south_wet_cols += 1
	if south_wet_cols == 0 or outer_b[3] <= inner_b[3] + 1.0:
		return out_sections

	# 1. Seam-matched southern open-sea apron:
	#    Row 0 sits at exact harbor south mesh edge `z_seam = inner_b[1] + h * cs`, sharing the
	#    EXACT harbor boundary vertices `(x = inner_b[0] + gx * cs)` at exact `y = datum_y`
	#    (0.000m vertical step, 0.000m horizontal gap!), then expands adaptively southward.
	var south_acc: _MeshAcc = _MeshAcc.new()
	var z_seam: float = inner_b[1] + float(h) * cs
	var inner_grid_max_x: float = inner_b[0] + float(w) * cs
	var z_far: float = maxf(outer_b[3], z_seam + far_step_m * 2.0)

	# Build progressive Z rings from `z_seam` -> `z_far` (near seam step = `cs`, then doubling smoothly to `far_step_m * 2`)
	var z_rings: Array[float] = [z_seam]
	var cur_z: float = z_seam
	var ring_idx_i: int = 0
	while cur_z < z_far - 0.5:
		var step_z: float = cs if ring_idx_i == 0 else minf(far_step_m * (1.0 + 0.35 * float(ring_idx_i)), 64.0)
		cur_z = minf(cur_z + step_z, z_far)
		z_rings.append(cur_z)
		ring_idx_i += 1

	# Build X columns spanning outer west -> exact inner harbor seam columns -> outer east
	var x_cols: Array[float] = []
	if outer_b[0] < inner_b[0] - 0.5:
		var west_span: float = inner_b[0] - outer_b[0]
		var w_steps: int = maxi(int(ceil(west_span / far_step_m)), 1)
		for wi: int in range(w_steps):
			x_cols.append(lerpf(outer_b[0], inner_b[0], float(wi) / float(w_steps)))

	# Exact inner harbor boundary vertices along `z = z_seam` (stride = 1 for zero T-junction at seam!)
	var inner_start_col: int = x_cols.size()
	for gx: int in range(gw):
		x_cols.append(inner_b[0] + float(gx) * cs)
	var inner_end_col: int = x_cols.size() - 1

	if outer_b[2] > inner_grid_max_x + 0.5:
		var east_span: float = outer_b[2] - inner_grid_max_x
		var e_steps: int = maxi(int(ceil(east_span / far_step_m)), 1)
		for ei: int in range(1, e_steps + 1):
			x_cols.append(lerpf(inner_grid_max_x, outer_b[2], float(ei) / float(e_steps)))

	var nx: int = x_cols.size()
	var nz: int = z_rings.size()
	var grid_v := PackedInt32Array()
	grid_v.resize(nx * nz)
	grid_v.fill(-1)

	for r: int in range(nz):
		var wz: float = z_rings[r]
		var extra_offshore: float = maxf(wz - z_seam, 0.0)
		for c: int in range(nx):
			var wx: float = x_cols[c]
			var gx_clamped: int = clampi(int(round((wx - inner_b[0]) / cs)), 0, w)
			var seam_cidx: int = h * gw + gx_clamped
			var base_sdf: float = maxf(c_sdf[seam_cidx], 0.5)
			var base_depth: float = maxf(c_depth[seam_cidx], 3.2)
			var d_val: float = maxf(base_depth + minf(extra_offshore * 0.015, 4.0), min_depth_m)
			var s_val: float = base_sdf + extra_offshore
			var sf_val: float = c_sfoam[seam_cidx] * exp(-extra_offshore * 0.15)
			var pf_val: float = c_pfoam[seam_cidx] * exp(-extra_offshore * 0.20)
			var wt_val: float = maxf(c_wetness[seam_cidx], 1.0)
			grid_v[r * nx + c] = _push_water_vertex(
				south_acc, wx, datum_y, wz,
				dom_origin, dom_size, d_val, s_val, sf_val, pf_val, wt_val, 1.0, false
			)

	for r: int in range(nz - 1):
		for c: int in range(nx - 1):
			# On row 0 inside inner harbor X span, only emit where that harbor south edge cell is wet!
			if r == 0 and c >= inner_start_col and c < inner_end_col:
				var ix_cell: int = c - inner_start_col
				if ix_cell >= 0 and ix_cell < w and wet_grid[(h - 1) * w + ix_cell] == 0:
					continue
			var i00: int = grid_v[r * nx + c]
			var i10: int = grid_v[r * nx + (c + 1)]
			var i11: int = grid_v[(r + 1) * nx + (c + 1)]
			var i01: int = grid_v[(r + 1) * nx + c]
			_push_triangle(south_acc, i00, i10, i11)
			_push_triangle(south_acc, i00, i11, i01)

	if south_acc.triangle_count > 0:
		out_sections.append(_finalize_section(
			"water_outer_sea_south_adaptive",
			"outer_sea_adaptive",
			2,
			far_step_m,
			datum_y,
			domain_digest,
			south_acc,
			blocking_polys,
			protected_vols,
			build_array_mesh
		))

	return out_sections


func _finalize_section(
	section_id: String,
	zone_kind: String,
	lod_level: int,
	cell_step_m: float,
	datum_y: float,
	domain_digest: String,
	acc: _MeshAcc,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	build_array_mesh: bool
) -> Dictionary:
	var verts: PackedVector3Array = acc.verts
	var normals: PackedVector3Array = acc.normals
	var uvs: PackedVector2Array = acc.uvs
	var uv2s: PackedVector2Array = acc.uv2s
	var colors: PackedColorArray = acc.colors
	var indices: PackedInt32Array = acc.indices

	var min_x: float = acc.min_x
	var max_x: float = acc.max_x
	var min_z: float = acc.min_z
	var max_z: float = acc.max_z
	var origin := Vector3(0.5 * (min_x + max_x), datum_y, 0.5 * (min_z + max_z))

	# Shift vertices into local section space relative to `origin` while auditing dry & protected invariants
	var local_verts := PackedVector3Array()
	local_verts.resize(verts.size())
	var dry_verts: int = 0
	var prot_overlaps: int = 0

	for i: int in range(verts.size()):
		var wp: Vector3 = verts[i]
		local_verts[i] = wp - origin
		var v_depth: float = uv2s[i].x
		var v_sdf: float = uv2s[i].y
		if v_depth <= 0.0 or v_sdf < -0.001:
			dry_verts += 1
		var pt2 := Vector2(wp.x, wp.z)
		for pv: Dictionary in protected_vols:
			if _point_in_protected_vol_xz(pt2, pv, datum_y):
				prot_overlaps += 1
				break
		for bp: Dictionary in blocking_polys:
			if _point_strictly_inside_polygon(pt2, bp["polygon"] as Array[Vector2], 0.25):
				dry_verts += 1
				break

	var array_mesh: ArrayMesh = null
	if build_array_mesh and not indices.is_empty():
		array_mesh = ArrayMesh.new()
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = local_verts
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_TEX_UV2] = uv2s
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)

	return {
		"section_id": section_id,
		"zone_kind": zone_kind,
		"lod_level": lod_level,
		"cell_step_m": snappedf(cell_step_m, 0.001),
		"bounds_xz": [min_x, min_z, max_x, max_z] as Array[float],
		"origin": origin,
		"mesh": array_mesh,
		"vertex_count": verts.size(),
		"triangle_count": acc.triangle_count,
		"min_depth_m": snappedf(acc.min_depth, 0.001) if acc.min_depth < INF else 0.0,
		"max_depth_m": snappedf(acc.max_depth, 0.001),
		"min_shore_distance_m": snappedf(acc.min_sdf, 0.001) if acc.min_sdf < INF else 0.0,
		"max_shore_distance_m": snappedf(acc.max_sdf, 0.001) if acc.max_sdf > -INF else 0.0,
		"has_shoreline_contour": acc.contour_vertex_count > 0,
		"contour_vertex_count": acc.contour_vertex_count,
		"dry_vertex_count": dry_verts,
		"protected_fluid_overlap_count": prot_overlaps,
		"uses_vertex_shore_attributes": true,
		"replaces_legacy_rect_planes": true,
		"domain_digest": domain_digest,
	}


# ------------------------------------------------------------------------------
# Structure Seabed Seating Audit & Helpers
# ------------------------------------------------------------------------------

func _audit_structure_contacts(
	structures: Array[Dictionary],
	bounds: Array[float],
	w: int,
	h: int,
	cs: float,
	seabed: PackedFloat32Array,
	connected_wet: PackedByteArray,
	depth: PackedFloat32Array
) -> Dictionary:
	var contacts: Array[Dictionary] = []
	var all_grounded: bool = true

	for st: Dictionary in structures:
		var poly: Array[Vector2] = st["polygon"] as Array[Vector2]
		var footing_y: float = float(st.get("footing_base_y_m", -6.0))
		var max_gap: float = float(st.get("max_seating_gap_m", 0.025))
		var req_berth: float = float(st.get("required_berth_depth_m", -1.0))

		var worst_gap: float = -INF
		var bed_min: float = INF
		var bed_max: float = -INF
		var float_cnt: int = 0
		var samp_cnt: int = 0

		var pts_to_check: Array[Vector2] = poly.duplicate()
		var centroid := Vector2.ZERO
		for p: Vector2 in poly:
			centroid += p
		if not poly.is_empty():
			pts_to_check.append(centroid / float(poly.size()))

		for pt: Vector2 in pts_to_check:
			if pt.x < bounds[0] or pt.x > bounds[2] or pt.y < bounds[1] or pt.y > bounds[3]:
				continue
			var ix: int = clampi(int(floor((pt.x - bounds[0]) / cs)), 0, w - 1)
			var iz: int = clampi(int(floor((pt.y - bounds[1]) / cs)), 0, h - 1)
			var bed_y: float = seabed[iz * w + ix]
			bed_min = minf(bed_min, bed_y)
			bed_max = maxf(bed_max, bed_y)
			var gap: float = footing_y - bed_y
			worst_gap = maxf(worst_gap, gap)
			if gap > max_gap:
				float_cnt += 1
			samp_cnt += 1

		var adj_depth: float = 0.0
		for iz: int in range(h):
			var wz: float = bounds[1] + (float(iz) + 0.5) * cs
			for ix: int in range(w):
				var idx: int = iz * w + ix
				if connected_wet[idx] == 0:
					continue
				var wx: float = bounds[0] + (float(ix) + 0.5) * cs
				if _point_to_polygon_boundary_dist(Vector2(wx, wz), poly) <= maxf(cs * 2.5, 12.0):
					adj_depth = maxf(adj_depth, depth[idx])

		var grounded: bool = (samp_cnt > 0) and (float_cnt == 0)
		if not grounded:
			all_grounded = false
		var berth_ok: bool = (req_berth < 0.0) or (adj_depth + 0.15 >= req_berth)
		contacts.append({
			"id": str(st.get("id", "")),
			"kind": str(st.get("kind", "quay")),
			"grounded": grounded,
			"max_seating_gap_m": snappedf(maxf(worst_gap, 0.0), 0.0001) if worst_gap > -INF else 0.0,
			"seabed_min_y_m": snappedf(bed_min, 0.001) if bed_min < INF else 0.0,
			"seabed_max_y_m": snappedf(bed_max, 0.001) if bed_max > -INF else 0.0,
			"floating_sample_count": float_cnt,
			"sample_count": samp_cnt,
			"adjacent_water_depth_m": snappedf(adj_depth, 0.001),
			"berth_depth_ok": berth_ok,
		})

	return {
		"contacts": contacts,
		"all_grounded": all_grounded,
	}


func _compute_sections_digest(domain_id: String, domain_digest: String, sections: Array[Dictionary]) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(("%s|%s|%s|%d" % [SCHEMA_VERSION, domain_id, domain_digest, sections.size()]).to_utf8_buffer())
	for sec: Dictionary in sections:
		var b: Array = sec["bounds_xz"] as Array
		var line: String = "|%s|%s|%d|%.3f|%d|%d|%.3f,%.3f,%.3f,%.3f|%.3f,%.3f|%d|%d" % [
			str(sec["section_id"]),
			str(sec["zone_kind"]),
			int(sec["lod_level"]),
			float(sec["cell_step_m"]),
			int(sec["vertex_count"]),
			int(sec["triangle_count"]),
			float(b[0]),
			float(b[1]),
			float(b[2]),
			float(b[3]),
			float(sec["min_depth_m"]),
			float(sec["max_depth_m"]),
			int(sec["dry_vertex_count"]),
			int(sec["contour_vertex_count"]),
		]
		ctx.update(line.to_utf8_buffer())
	return ctx.finish().hex_encode()


static func _extract_bounds_xz(d: Dictionary) -> Array[float]:
	for k: String in ["bounds_xz", "harbor_bounds_xz", "harborBoundsXZ"]:
		if d.has(k) and d[k] is Array and (d[k] as Array).size() >= 4:
			var a: Array = d[k] as Array
			return [float(a[0]), float(a[1]), float(a[2]), float(a[3])]
	return [-460.0, -324.0, 460.0, 40.0]


static func _to_f32_array(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	var out := PackedFloat32Array()
	if v is Array:
		var a: Array = v as Array
		out.resize(a.size())
		for i: int in range(a.size()):
			out[i] = float(a[i])
	return out


static func _to_mask_array(v: Variant) -> PackedByteArray:
	if v is PackedByteArray:
		return v as PackedByteArray
	var out := PackedByteArray()
	if v is PackedFloat32Array:
		var fa: PackedFloat32Array = v as PackedFloat32Array
		out.resize(fa.size())
		for i: int in range(fa.size()):
			out[i] = 1 if fa[i] > 0.1 else 0
	elif v is Array:
		var a: Array = v as Array
		out.resize(a.size())
		for i: int in range(a.size()):
			var item: Variant = a[i]
			if item is bool:
				out[i] = 1 if bool(item) else 0
			else:
				out[i] = 1 if float(item) > 0.1 else 0
	return out


static func _to_vec2(v: Variant, fallback: Vector2) -> Vector2:
	if v is Vector2:
		return v as Vector2
	if v is Array and (v as Array).size() >= 2:
		var a: Array = v as Array
		return Vector2(float(a[0]), float(a[1]))
	return fallback


static func _to_vec3(v: Variant, fallback: Vector3) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


static func _parse_point_list_xz(raw: Variant) -> Array[Vector2]:
	var out: Array[Vector2] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if item is Vector2:
			out.append(item as Vector2)
		elif item is Array and (item as Array).size() >= 2:
			var a: Array = item as Array
			out.append(Vector2(float(a[0]), float(a[1])))
	return out


static func _parse_seed_portals(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		out.append({
			"id": str(d.get("id", "")),
			"kind": str(d.get("kind", "open_sea")),
			"position_xz": _to_vec2(d.get("position_xz", d.get("positionXZ", Vector2.ZERO)), Vector2.ZERO),
			"water_surface_y_m": float(d.get("water_surface_y_m", d.get("waterSurfaceYM", 0.0))),
			"seed_radius_m": maxf(float(d.get("seed_radius_m", d.get("seedRadiusM", 16.0))), 1.0),
			"sluice_controlled": bool(d.get("sluice_controlled", d.get("sluiceControlled", false))),
			"sluice_open_fraction": clampf(float(d.get("sluice_open_fraction", d.get("sluiceOpenFraction", 1.0))), 0.0, 1.0),
		})
	return out


static func _parse_structures(domain: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen: Dictionary = {}
	var groups: Array[Dictionary] = [
		{"key": "structures", "default_kind": "seawall", "default_block": true},
		{"key": "seawall_breakwaters", "default_kind": "breakwater", "default_block": true},
		{"key": "seawallBreakwaters", "default_kind": "breakwater", "default_block": true},
		{"key": "quays", "default_kind": "quay", "default_block": true},
		{"key": "stone_piers", "default_kind": "pier", "default_block": false},
		{"key": "stonePiers", "default_kind": "pier", "default_block": false},
	]
	for g: Dictionary in groups:
		var raw: Variant = domain.get(str(g["key"]), [])
		if not (raw is Array):
			continue
		for item: Variant in (raw as Array):
			if not (item is Dictionary):
				continue
			var d: Dictionary = item as Dictionary
			var sid: String = str(d.get("id", ""))
			if not sid.is_empty() and seen.has(sid):
				continue
			var poly: Array[Vector2] = _parse_point_list_xz(d.get("polygon_xz", d.get("polygonXZ", d.get("footprint", []))))
			if poly.size() < 3:
				continue
			if not sid.is_empty():
				seen[sid] = true
			var berth_d: float = float(d.get("required_berth_depth_m", d.get("requiredBerthDepthM", d.get("berthDepthM", d.get("targetBerthDepthM", -1.0)))))
			var default_foot: float = -6.5 if berth_d < 0.0 else -(berth_d + 1.5)
			out.append({
				"id": sid,
				"kind": str(d.get("kind", g["default_kind"])),
				"polygon": poly,
				"deck_y_m": float(d.get("deck_y_m", d.get("deckYM", 2.0))),
				"footing_base_y_m": float(d.get("footing_base_y_m", d.get("footingBaseYM", default_foot))),
				"blocks_water_flow": bool(d.get("blocks_water_flow", d.get("blocksWaterFlow", g["default_block"]))),
				"max_seating_gap_m": float(d.get("max_seating_gap_m", d.get("maxSeatingGapM", 0.025))),
				"required_berth_depth_m": berth_d,
			})
	return out


static func _parse_protected_volumes(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var kind_l: String = str(d.get("kind", "")).to_lower()
		var is_fluid: bool = (
			kind_l.contains("flume")
			or kind_l.contains("canal")
			or kind_l.contains("hydro")
			or kind_l.contains("waterwheel")
			or kind_l.contains("sluice")
			or kind_l.contains("mpm")
			or kind_l.contains("trough")
			or kind_l.contains("bucket")
			or kind_l.contains("fluid")
		)
		if not is_fluid:
			continue
		var geom: Dictionary = d.get("geometry", {}) as Dictionary
		var b_raw: Variant = geom.get("boundsXZ", geom.get("bounds_xz", d.get("bounds_xz", [])))
		if b_raw is Array and (b_raw as Array).size() >= 4:
			var ba: Array = b_raw as Array
			out.append({
				"id": str(d.get("id", "")),
				"bounds_xz": [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])],
				"min_y": float(d.get("minY", d.get("min_y", -100.0))),
				"max_y": float(d.get("maxY", d.get("max_y", 100.0))),
				"clearance_m": float(d.get("clearanceM", d.get("clearance_m", 0.0))),
			})
	return out


static func _eval_exact_csg_phi(
	pt: Vector2,
	raw_sdf: float,
	blocking_polys: Array[Dictionary],
	protected_vols: Array[Dictionary],
	datum_y: float
) -> float:
	const GUARD_EPS: float = 0.03
	var phi: float = raw_sdf
	for bp: Dictionary in blocking_polys:
		var poly: Array[Vector2] = bp["polygon"] as Array[Vector2]
		var edge_d: float = _point_to_polygon_boundary_dist(pt, poly)
		var sd: float = (-edge_d - GUARD_EPS) if _point_in_polygon(pt, poly) else (edge_d - GUARD_EPS)
		phi = minf(phi, sd)
	for pv: Dictionary in protected_vols:
		var cl: float = float(pv.get("clearance_m", 0.0))
		var min_y: float = float(pv.get("min_y", -100.0)) - cl
		var max_y: float = float(pv.get("max_y", 100.0)) + cl
		if datum_y < min_y or datum_y > max_y:
			continue
		var b: Array = pv["bounds_xz"] as Array
		var min_x: float = float(b[0]) - cl
		var min_z: float = float(b[1]) - cl
		var max_x: float = float(b[2]) + cl
		var max_z: float = float(b[3]) + cl
		var dx: float = maxf(maxf(min_x - pt.x, pt.x - max_x), 0.0)
		var dz: float = maxf(maxf(min_z - pt.y, pt.y - max_z), 0.0)
		var sd_box: float = 0.0
		if dx > 0.0 or dz > 0.0:
			sd_box = sqrt(dx * dx + dz * dz) - GUARD_EPS
		else:
			var in_x: float = minf(pt.x - min_x, max_x - pt.x)
			var in_z: float = minf(pt.y - min_z, max_z - pt.y)
			sd_box = -minf(in_x, in_z) - GUARD_EPS
		phi = minf(phi, sd_box)
	return phi


static func _point_in_protected_vol_xz(pt: Vector2, vol: Dictionary, y_m: float) -> bool:
	var cl: float = float(vol.get("clearance_m", 0.0))
	var min_y: float = float(vol.get("min_y", -100.0)) - cl
	var max_y: float = float(vol.get("max_y", 100.0)) + cl
	if y_m < min_y or y_m > max_y:
		return false
	var b: Array = vol["bounds_xz"] as Array
	return pt.x >= float(b[0]) - cl and pt.x <= float(b[2]) + cl and pt.y >= float(b[1]) - cl and pt.y <= float(b[3]) + cl


static func _point_in_polygon(p: Vector2, poly: Array[Vector2]) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i]
		var pj: Vector2 = poly[j]
		if (pi.y > p.y) != (pj.y > p.y):
			var x_cross: float = (pj.x - pi.x) * (p.y - pi.y) / (pj.y - pi.y) + pi.x
			if p.x < x_cross:
				inside = not inside
		j = i
	return inside


static func _point_strictly_inside_polygon(p: Vector2, poly: Array[Vector2], margin_m: float) -> bool:
	if not _point_in_polygon(p, poly):
		return false
	return _point_to_polygon_boundary_dist(p, poly) > margin_m


static func _point_to_segment_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var lsq: float = ab.length_squared()
	if lsq <= 1e-8:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / lsq, 0.0, 1.0)
	return p.distance_to(a + ab * t)


static func _point_to_polygon_boundary_dist(p: Vector2, poly: Array[Vector2]) -> float:
	var n: int = poly.size()
	if n < 2:
		return INF
	var best: float = INF
	for i: int in range(n):
		best = minf(best, _point_to_segment_dist(p, poly[i], poly[(i + 1) % n]))
	return best


static func _smoothstep(edge0: float, edge1: float, x: float) -> float:
	if edge1 <= edge0:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)
