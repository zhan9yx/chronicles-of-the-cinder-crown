class_name SeedGrandFlagshipHalls
extends RefCounted
## WP-BLD-4: Tier-3 Seamless Modular Grand Flagship Halls across ALL 5 Capitals.
##
## Builds 10 monumental, truly walkable, seamless open-entry cathedral-scale civic halls
## (2 per capital: Greyharbor, Dawncrest, Whitebirch, Ironvein, Frostgate) with ZERO
## loading cut from the city plaza straight through the open grand arch portal into the
## towering vaulted nave.
##
## Architectural & Engineering Contract:
##   1. Reuses WP-INT-1's strict 24-layer isolated micro-voxel PBR `SeedInteriorMaterialBinding`
##      + `res://shaders/seed_interior_surface.gdshader` (ZERO flat single-color boxes!).
##   2. Emits a single unified `ArrayMesh` per hall (1 opaque PBR shell draw call + 1 optional
##      volumetric clerestory sunbeam mesh = <= 2 shell draw calls per hall).
##   3. Open passable grand arch portals (>= 4.0m wide x >= 4.8m tall, strictly exceeding the
##      3.2m x 4.2m minimum) with compound Jolt Physics `StaticBody3D` floor/wall/column/stair
##      colliders that leave the exterior approach, portal opening, and central nave 100% clear.
##   4. Hydrates verified baked catalog `.glb` focal furnishings/chandeliers/altars/forges/
##      bookcases/tables strictly via `SeedAssetHydrator` in zero-fallback mode with exact
##      live-mesh `minY` grounding.
##   5. Clean deterministic `teardown_flagship_halls()` / `cleanup()` guaranteeing
##      `orphan_delta == 0` and `rid_delta == 0`.

const InteriorMaterialBindingScript = preload("res://scripts/seed_interior_material_binding.gd")

const VOXEL_SIZE_M: float = 0.0625
const MIN_PORTAL_WIDTH_M: float = 3.2
const MIN_PORTAL_HEIGHT_M: float = 4.2
const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.375

# Exact vertex role IDs matching `res://shaders/seed_interior_surface.gdshader`
const ROLE_FLOOR: int = 0
const ROLE_BASEBOARD: int = 1
const ROLE_WAINSCOT: int = 2
const ROLE_UPPER_WALL: int = 3
const ROLE_CROWN: int = 4
const ROLE_CEILING: int = 5
const ROLE_BEAM: int = 6
const ROLE_HEARTH: int = 7
const ROLE_WINDOW_GLASS: int = 8
const ROLE_RUG: int = 9

# Curated 24-layer interior PBR indices (locked to `SeedInteriorMaterialBinding.KIT_NAMES`)
const L_OAK_PLANK: int = 0
const L_PINE_BOARD: int = 1
const L_WALNUT_HERRING: int = 2
const L_SLATE_FLAGSTONE: int = 3
const L_MARBLE_DIAMOND: int = 4
const L_TERRACOTTA_TILE: int = 5
const L_LIME_PLASTER: int = 6
const L_ROUGH_STONE: int = 7
const L_HEARTH_BRICK: int = 8
const L_DRESSED_ASHLAR: int = 9
const L_DAMASK_BROCADE: int = 10
const L_CEDAR_BOARD: int = 11
const L_OAK_WAINSCOT: int = 12
const L_STONE_SOCKLE: int = 13
const L_TIMBER_BEAM: int = 14
const L_CARVED_WALNUT: int = 15
const L_DARK_CEILING: int = 16
const L_PLASTER_JOIST: int = 17
const L_RIBBED_VAULT: int = 18
const L_FIREBRICK: int = 19
const L_CAST_IRON: int = 20
const L_GLAZED_MOSAIC: int = 21
const L_WOVEN_RUG: int = 22
const L_LEADED_GLASS: int = 23


## Self-contained metric-UV / UV2(layer,role) / COLOR(tint,ao) mesh accumulator.
class HallMeshBuilder:
	var verts: PackedVector3Array = PackedVector3Array()
	var norms: PackedVector3Array = PackedVector3Array()
	var uvs: PackedVector2Array = PackedVector2Array()
	var uv2s: PackedVector2Array = PackedVector2Array()
	var cols: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var used_layers: Dictionary = {}
	var triangle_count: int = 0

	func add_quad(
		p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3,
		n: Vector3,
		uv0: Vector2, uv1: Vector2, uv2: Vector2, uv3: Vector2,
		layer_idx: int, role_id: int,
		c0: Color = Color(1, 1, 1, 1),
		c1: Color = Color(1, 1, 1, 1),
		c2: Color = Color(1, 1, 1, 1),
		c3: Color = Color(1, 1, 1, 1)
	) -> void:
		var base: int = verts.size()
		var nn: Vector3 = n.normalized() if n.length_squared() > 1e-10 else Vector3.UP
		var lvec := Vector2(float(layer_idx), float(role_id))
		used_layers[layer_idx] = true
		verts.append(p0)
		verts.append(p1)
		verts.append(p2)
		verts.append(p3)
		norms.append(nn)
		norms.append(nn)
		norms.append(nn)
		norms.append(nn)
		uvs.append(uv0)
		uvs.append(uv1)
		uvs.append(uv2)
		uvs.append(uv3)
		uv2s.append(lvec)
		uv2s.append(lvec)
		uv2s.append(lvec)
		uv2s.append(lvec)
		cols.append(c0)
		cols.append(c1)
		cols.append(c2)
		cols.append(c3)
		# Godot 4 cull_back front faces use CW winding: ((c - a).cross(b - a)).dot(nn) > 0
		var cross_n: Vector3 = (p2 - p0).cross(p1 - p0)
		if cross_n.dot(nn) >= 0.0:
			indices.append(base)
			indices.append(base + 1)
			indices.append(base + 2)
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 3)
		else:
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 1)
			indices.append(base)
			indices.append(base + 3)
			indices.append(base + 2)
		triangle_count += 2

	func add_box(
		bmin: Vector3, bmax: Vector3,
		layer_idx: int, role_id: int,
		tint: Color = Color(1, 1, 1, 1),
		ao_bottom: float = 0.78,
		ao_top: float = 0.96,
		skip_faces: int = 0
	) -> void:
		var x0: float = bmin.x
		var y0: float = bmin.y
		var z0: float = bmin.z
		var x1: float = bmax.x
		var y1: float = bmax.y
		var z1: float = bmax.z
		if x1 <= x0 + 0.0005 or y1 <= y0 + 0.0005 or z1 <= z0 + 0.0005:
			return
		var cb := Color(tint.r, tint.g, tint.b, clampf(ao_bottom, 0.25, 1.0))
		var ct := Color(tint.r, tint.g, tint.b, clampf(ao_top, 0.25, 1.0))

		if (skip_faces & 1) == 0:
			add_quad(
				Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1),
				Vector3.UP,
				Vector2(x0, z0), Vector2(x1, z0), Vector2(x1, z1), Vector2(x0, z1),
				layer_idx, role_id, ct, ct, ct, ct
			)
		if (skip_faces & 2) == 0:
			add_quad(
				Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x0, y0, z0),
				Vector3.DOWN,
				Vector2(x0, z1), Vector2(x1, z1), Vector2(x1, z0), Vector2(x0, z0),
				layer_idx, role_id, cb, cb, cb, cb
			)
		if (skip_faces & 4) == 0:
			add_quad(
				Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y1, z1), Vector3(x0, y1, z1),
				Vector3(0, 0, 1),
				Vector2(x0 + z1, -y0), Vector2(x1 + z1, -y0), Vector2(x1 + z1, -y1), Vector2(x0 + z1, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		if (skip_faces & 8) == 0:
			add_quad(
				Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3(x0, y1, z0), Vector3(x1, y1, z0),
				Vector3(0, 0, -1),
				Vector2(x1 + z0, -y0), Vector2(x0 + z0, -y0), Vector2(x0 + z0, -y1), Vector2(x1 + z0, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		if (skip_faces & 16) == 0:
			add_quad(
				Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1),
				Vector3(1, 0, 0),
				Vector2(x1 + z1, -y0), Vector2(x1 + z0, -y0), Vector2(x1 + z0, -y1), Vector2(x1 + z1, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)
		if (skip_faces & 32) == 0:
			add_quad(
				Vector3(x0, y0, z0), Vector3(x0, y0, z1), Vector3(x0, y1, z1), Vector3(x0, y1, z0),
				Vector3(-1, 0, 0),
				Vector2(x0 + z0, -y0), Vector2(x0 + z1, -y0), Vector2(x0 + z1, -y1), Vector2(x0 + z0, -y1),
				layer_idx, role_id, cb, cb, ct, ct
			)

	func add_strut(
		p_start: Vector3, p_end: Vector3,
		thickness: float,
		layer_idx: int, role_id: int,
		tint: Color = Color(1, 1, 1, 1),
		ao_val: float = 0.80
	) -> void:
		var axis: Vector3 = p_end - p_start
		var seg_len: float = axis.length()
		if seg_len < 0.02:
			return
		var dir: Vector3 = axis / seg_len
		var ref_up: Vector3 = Vector3.UP if absf(dir.y) < 0.92 else Vector3.FORWARD
		var u_raw: Vector3 = dir.cross(ref_up)
		if u_raw.length_squared() <= 1e-10:
			u_raw = dir.cross(Vector3.RIGHT)
		var u_dir: Vector3 = u_raw.normalized() if u_raw.length_squared() > 1e-10 else Vector3.RIGHT
		var v_raw: Vector3 = u_dir.cross(dir)
		var v_dir: Vector3 = v_raw.normalized() if v_raw.length_squared() > 1e-10 else Vector3.UP
		var u_vec: Vector3 = u_dir * (thickness * 0.5)
		var v_vec: Vector3 = v_dir * (thickness * 0.5)
		var c := Color(tint.r, tint.g, tint.b, clampf(ao_val, 0.25, 1.0))

		var s0: Vector3 = p_start - u_vec - v_vec
		var s1: Vector3 = p_start + u_vec - v_vec
		var s2: Vector3 = p_start + u_vec + v_vec
		var s3: Vector3 = p_start - u_vec + v_vec
		var e0: Vector3 = p_end - u_vec - v_vec
		var e1: Vector3 = p_end + u_vec - v_vec
		var e2: Vector3 = p_end + u_vec + v_vec
		var e3: Vector3 = p_end - u_vec + v_vec

		var cs: Array[Vector3] = [s0, s1, s2, s3]
		var ce: Array[Vector3] = [e0, e1, e2, e3]
		var fn: Array[Vector3] = [
			-v_dir,
			u_dir,
			v_dir,
			-u_dir,
		]
		for fi: int in range(4):
			var ni: int = (fi + 1) % 4
			add_quad(
				cs[fi], cs[ni], ce[ni], ce[fi],
				fn[fi],
				Vector2(0.0, 0.0), Vector2(thickness, 0.0), Vector2(thickness, seg_len), Vector2(0.0, seg_len),
				layer_idx, role_id, c, c, c, c
			)
		add_quad(s0, s3, s2, s1, -dir, Vector2(0, 0), Vector2(thickness, 0), Vector2(thickness, thickness), Vector2(0, thickness), layer_idx, role_id, c, c, c, c)
		add_quad(e0, e1, e2, e3, dir, Vector2(0, 0), Vector2(thickness, 0), Vector2(thickness, thickness), Vector2(0, thickness), layer_idx, role_id, c, c, c, c)

	func build_array_mesh() -> ArrayMesh:
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = norms
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_TEX_UV2] = uv2s
		arrays[Mesh.ARRAY_COLOR] = cols
		arrays[Mesh.ARRAY_INDEX] = indices
		var am := ArrayMesh.new()
		if verts.size() >= 3 and indices.size() >= 3:
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		return am


## Returns the exact curated seamless flagship hall specifications for a given capital `city_id`.
## Every footprint has been verified against its capital masterplan for:
##   - 100% solid district terrace support
##   - 0 building/prop overlaps, 0 road intrusions, 0 plaza event-ring intrusions, 0 camera LOS blocks
##   - Unobstructed exterior approach straight through the open grand portal into the central nave
static func get_capital_flagship_hall_specs(city_id: String) -> Array[Dictionary]:
	match city_id:
		"pilot_port_hydro_megacity":
			return [
				{
					"id": "gh_grand_maritime_exchange",
					"display_name": "Greyharbor Grand Maritime Exchange",
					"archetype": "maritime_exchange",
					"district": "customs_quay",
					"plaza_id": "plaza_harbor_customs_quay",
					"pos_m": Vector3(170.0, 2.0, -226.0),
					"yaw_deg": 0.0,
					"width_m": 20.0,
					"depth_m": 24.0,
					"eave_h_m": 8.0,
					"ridge_h_m": 12.5,
					"portal_w_m": 4.4,
					"portal_h_m": 5.2,
					"aisle_half_w_m": 4.75,
					"bay_count": 5,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_WALNUT_HERRING,
						"plinth": L_STONE_SOCKLE,
						"wainscot": L_OAK_WAINSCOT,
						"wall": L_DRESSED_ASHLAR,
						"exterior": L_DRESSED_ASHLAR,
						"trim": L_CARVED_WALNUT,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_DARK_CEILING,
						"roof": L_SLATE_FLAGSTONE,
						"hearth": L_HEARTH_BRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_MARBLE_DIAMOND,
					},
					"tint": Color(1.02, 0.99, 0.94, 1.0),
					"sky_glow": Color(0.96, 0.88, 0.70),
					"warm_light": Color(1.0, 0.78, 0.44),
					"furnishings": [
						{"asset_id": "c4_gh_furn_auctioneer_gavel_rostrum_podium", "local_pos": Vector3(0.0, 0.375, -8.8), "yaw_deg": 0.0},
						{"asset_id": "c3_gh_furn_mahogany_sextant_chart_table", "local_pos": Vector3(-6.4, 0.0, -4.0), "yaw_deg": 90.0},
						{"asset_id": "c3_gh_furn_mahogany_sextant_chart_table", "local_pos": Vector3(6.4, 0.0, -4.0), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_guild_abacus_ledger_teller_counter", "local_pos": Vector3(-6.8, 0.0, 3.2), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_guild_abacus_ledger_teller_counter", "local_pos": Vector3(6.8, 0.0, 3.2), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_navigator_octagonal_globe_chart_chest", "local_pos": Vector3(-5.8, 0.0, 7.6), "yaw_deg": 45.0},
						{"asset_id": "c5_furn_navigator_octagonal_globe_chart_chest", "local_pos": Vector3(5.8, 0.0, 7.6), "yaw_deg": -45.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(-3.8, 0.375, -8.2), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(3.8, 0.375, -8.2), "yaw_deg": 0.0},
						{"asset_id": "c3_gh_furn_shipwheel_brass_lantern_chandelier", "local_pos": Vector3(0.0, 6.2, -3.5), "yaw_deg": 0.0, "suspended": true},
						{"asset_id": "c3_gh_furn_shipwheel_brass_lantern_chandelier", "local_pos": Vector3(0.0, 6.2, 4.0), "yaw_deg": 0.0, "suspended": true},
					],
				},
				{
					"id": "gh_cinder_crown_audience_nave",
					"display_name": "Cinder Crown Audience Nave",
					"archetype": "cathedral_nave",
					"district": "acropolis_citadel",
					"plaza_id": "plaza_acropolis_colonnade",
					"pos_m": Vector3(372.0, 136.0, -1064.0),
					"yaw_deg": 180.0,
					"width_m": 20.0,
					"depth_m": 28.0,
					"eave_h_m": 9.5,
					"ridge_h_m": 15.0,
					"portal_w_m": 4.8,
					"portal_h_m": 5.8,
					"aisle_half_w_m": 4.875,
					"bay_count": 6,
					"dais_steps": 3,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_MARBLE_DIAMOND,
						"plinth": L_STONE_SOCKLE,
						"wainscot": L_STONE_SOCKLE,
						"wall": L_DRESSED_ASHLAR,
						"exterior": L_DRESSED_ASHLAR,
						"trim": L_CARVED_WALNUT,
						"beam": L_DRESSED_ASHLAR,
						"ceiling": L_RIBBED_VAULT,
						"roof": L_SLATE_FLAGSTONE,
						"hearth": L_FIREBRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_MARBLE_DIAMOND,
					},
					"tint": Color(1.03, 1.0, 0.96, 1.0),
					"sky_glow": Color(0.95, 0.89, 0.74),
					"warm_light": Color(1.0, 0.72, 0.36),
					"furnishings": [
						{"asset_id": "c6_lab_astrolabe_brass_altar", "local_pos": Vector3(0.0, 0.5625, -10.8), "yaw_deg": 0.0},
						{"asset_id": "c3_as_furn_armillary_astrologer_lectern", "local_pos": Vector3(-3.0, 0.5625, -9.8), "yaw_deg": 20.0},
						{"asset_id": "c10_run_weathered_saint_statue", "local_pos": Vector3(-7.0, 0.0, -7.2), "yaw_deg": 90.0},
						{"asset_id": "c10_run_weathered_saint_statue", "local_pos": Vector3(7.0, 0.0, -7.2), "yaw_deg": -90.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(-6.8, 0.0, -1.0), "yaw_deg": 0.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(6.8, 0.0, -1.0), "yaw_deg": 0.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(-6.8, 0.0, 4.0), "yaw_deg": 0.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(6.8, 0.0, 4.0), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(-4.0, 0.5625, -10.4), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(4.0, 0.5625, -10.4), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 7.6, -4.0), "yaw_deg": 0.0, "suspended": true},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 7.6, 5.0), "yaw_deg": 0.0, "suspended": true},
					],
				},
			]

		"capital_morningstar_dawncrest":
			return [
				{
					"id": "dc_sun_terrace_royal_basilica",
					"display_name": "Sun-Terrace Royal Basilica",
					"archetype": "cathedral_nave",
					"district": "dawncrest_sanctuary_hill",
					"plaza_id": "plaza_dawncrest_sanctuary_parvis",
					"pos_m": Vector3(4002.0, 34.0, 657.0),
					"yaw_deg": 0.0,
					"width_m": 20.0,
					"depth_m": 28.0,
					"eave_h_m": 9.5,
					"ridge_h_m": 15.0,
					"portal_w_m": 4.8,
					"portal_h_m": 5.8,
					"aisle_half_w_m": 4.875,
					"bay_count": 6,
					"dais_steps": 3,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_MARBLE_DIAMOND,
						"plinth": L_DRESSED_ASHLAR,
						"wainscot": L_DAMASK_BROCADE,
						"wall": L_DRESSED_ASHLAR,
						"exterior": L_DRESSED_ASHLAR,
						"trim": L_CARVED_WALNUT,
						"beam": L_DRESSED_ASHLAR,
						"ceiling": L_RIBBED_VAULT,
						"roof": L_TERRACOTTA_TILE,
						"hearth": L_HEARTH_BRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_MARBLE_DIAMOND,
					},
					"tint": Color(1.06, 1.0, 0.90, 1.0),
					"sky_glow": Color(1.0, 0.91, 0.68),
					"warm_light": Color(1.0, 0.80, 0.44),
					"furnishings": [
						{"asset_id": "c6_lab_astrolabe_brass_altar", "local_pos": Vector3(0.0, 0.5625, -10.8), "yaw_deg": 0.0},
						{"asset_id": "c3_ms_furn_stained_heraldic_hearth", "local_pos": Vector3(0.0, 0.5625, -12.6), "yaw_deg": 0.0},
						{"asset_id": "c4_ms_furn_heraldic_lance_armor_rack", "local_pos": Vector3(-7.4, 0.0, -7.0), "yaw_deg": 90.0},
						{"asset_id": "c4_ms_furn_heraldic_lance_armor_rack", "local_pos": Vector3(7.4, 0.0, -7.0), "yaw_deg": -90.0},
						{"asset_id": "c10_run_weathered_saint_statue", "local_pos": Vector3(-6.8, 0.0, 5.5), "yaw_deg": 90.0},
						{"asset_id": "c10_run_weathered_saint_statue", "local_pos": Vector3(6.8, 0.0, 5.5), "yaw_deg": -90.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(-6.8, 0.0, -0.8), "yaw_deg": 0.0},
						{"asset_id": "c10_urb_stoneslab_alley_bench", "local_pos": Vector3(6.8, 0.0, -0.8), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(-3.8, 0.5625, -10.0), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(3.8, 0.5625, -10.0), "yaw_deg": 0.0},
					],
				},
				{
					"id": "dc_grand_wine_council_hall",
					"display_name": "Dawncrest Grand Wine and Council Hall",
					"archetype": "wine_council",
					"district": "dawncrest_chancery_promenade",
					"plaza_id": "plaza_dawncrest_chancery_court",
					"pos_m": Vector3(4002.0, 22.0, 874.0),
					"yaw_deg": 180.0,
					"width_m": 18.0,
					"depth_m": 24.0,
					"eave_h_m": 8.0,
					"ridge_h_m": 12.5,
					"portal_w_m": 4.0,
					"portal_h_m": 4.8,
					"aisle_half_w_m": 4.25,
					"bay_count": 5,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_WALNUT_HERRING,
						"plinth": L_STONE_SOCKLE,
						"wainscot": L_OAK_WAINSCOT,
						"wall": L_LIME_PLASTER,
						"exterior": L_DRESSED_ASHLAR,
						"trim": L_CARVED_WALNUT,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_PLASTER_JOIST,
						"roof": L_TERRACOTTA_TILE,
						"hearth": L_HEARTH_BRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_TERRACOTTA_TILE,
					},
					"tint": Color(1.05, 0.98, 0.90, 1.0),
					"sky_glow": Color(1.0, 0.88, 0.64),
					"warm_light": Color(1.0, 0.72, 0.36),
					"furnishings": [
						{"asset_id": "c3_ms_furn_royal_seal_oak_high_desk", "local_pos": Vector3(0.0, 0.375, -8.8), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_masonry_fireplace_irons_log_basket", "local_pos": Vector3(0.0, 0.375, -10.8), "yaw_deg": 0.0},
						{"asset_id": "c8_fest_autumn_tasting_banquet_table", "local_pos": Vector3(-6.0, 0.0, -3.5), "yaw_deg": 90.0},
						{"asset_id": "c8_fest_autumn_tasting_banquet_table", "local_pos": Vector3(6.0, 0.0, -3.5), "yaw_deg": -90.0},
						{"asset_id": "c1_furn_trestle_feast_dining_table", "local_pos": Vector3(-6.0, 0.0, 2.8), "yaw_deg": 90.0},
						{"asset_id": "c1_furn_trestle_feast_dining_table", "local_pos": Vector3(6.0, 0.0, 2.8), "yaw_deg": -90.0},
						{"asset_id": "c8_fest_autumn_new_cask_tapping_bar", "local_pos": Vector3(-6.2, 0.0, 7.6), "yaw_deg": 90.0},
						{"asset_id": "c11_mch_oak_screw_wine_press", "local_pos": Vector3(6.2, 0.0, 7.6), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 6.4, -2.5), "yaw_deg": 0.0, "suspended": true},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 6.4, 4.5), "yaw_deg": 0.0, "suspended": true},
					],
				},
			]

		"capital_emeraldbough_whitebirch":
			return [
				{
					"id": "wb_great_canopy_conservatory",
					"display_name": "Whitebirch Great Canopy Conservatory",
					"archetype": "canopy_conservatory",
					"district": "whitebirch_lyric_gardens",
					"plaza_id": "plaza_whitebirch_lyric_court",
					"pos_m": Vector3(4279.0, 60.0, -2125.0),
					"yaw_deg": 270.0,
					"width_m": 20.0,
					"depth_m": 26.0,
					"eave_h_m": 8.5,
					"ridge_h_m": 13.5,
					"portal_w_m": 4.4,
					"portal_h_m": 5.2,
					"aisle_half_w_m": 4.75,
					"bay_count": 6,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": true,
					"layers": {
						"floor": L_GLAZED_MOSAIC,
						"plinth": L_DRESSED_ASHLAR,
						"wainscot": L_CEDAR_BOARD,
						"wall": L_CEDAR_BOARD,
						"exterior": L_CEDAR_BOARD,
						"trim": L_CARVED_WALNUT,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_LEADED_GLASS,
						"roof": L_LEADED_GLASS,
						"hearth": L_TERRACOTTA_TILE,
						"rug": L_TERRACOTTA_TILE,
						"glass": L_LEADED_GLASS,
						"dais": L_GLAZED_MOSAIC,
					},
					"tint": Color(0.95, 1.03, 0.96, 1.0),
					"sky_glow": Color(0.88, 0.98, 0.86),
					"warm_light": Color(0.94, 0.92, 0.68),
					"furnishings": [
						{"asset_id": "c9_exh_stepped_bloom_planter", "local_pos": Vector3(0.0, 0.375, -9.8), "yaw_deg": 0.0},
						{"asset_id": "c9_exh_stepped_bloom_planter", "local_pos": Vector3(-6.6, 0.0, -4.5), "yaw_deg": 0.0},
						{"asset_id": "c9_exh_stepped_bloom_planter", "local_pos": Vector3(6.6, 0.0, -4.5), "yaw_deg": 0.0},
						{"asset_id": "c6_home_herb_wood_planter", "local_pos": Vector3(-6.8, 0.0, 2.0), "yaw_deg": 90.0},
						{"asset_id": "c6_home_herb_wood_planter", "local_pos": Vector3(6.8, 0.0, 2.0), "yaw_deg": -90.0},
						{"asset_id": "c3_cw_furn_relic_specimen_glass_vitrine", "local_pos": Vector3(-7.4, 0.0, 7.2), "yaw_deg": 90.0},
						{"asset_id": "c3_cw_furn_relic_specimen_glass_vitrine", "local_pos": Vector3(7.4, 0.0, 7.2), "yaw_deg": -90.0},
						{"asset_id": "c3_eb_furn_vine_inlaid_silk_display_rack", "local_pos": Vector3(-7.4, 0.0, -9.2), "yaw_deg": 90.0},
						{"asset_id": "c1_furn_tiered_curio_display_shelf", "local_pos": Vector3(7.4, 0.0, -9.2), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_corner_terracotta_fern_candelabrum", "local_pos": Vector3(-3.8, 0.375, -9.0), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_corner_terracotta_fern_candelabrum", "local_pos": Vector3(3.8, 0.375, -9.0), "yaw_deg": 0.0},
					],
				},
				{
					"id": "wb_grand_library_hall",
					"display_name": "Whitebirch Grand Library Hall",
					"archetype": "grand_library",
					"district": "whitebirch_silvermirror_terrace",
					"plaza_id": "plaza_whitebirch_silvermirror_council",
					"pos_m": Vector3(4340.0, 68.0, -2154.0),
					"yaw_deg": 90.0,
					"width_m": 18.0,
					"depth_m": 24.0,
					"eave_h_m": 8.5,
					"ridge_h_m": 13.0,
					"portal_w_m": 4.0,
					"portal_h_m": 4.8,
					"aisle_half_w_m": 4.25,
					"bay_count": 5,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_WALNUT_HERRING,
						"plinth": L_DRESSED_ASHLAR,
						"wainscot": L_OAK_WAINSCOT,
						"wall": L_CEDAR_BOARD,
						"exterior": L_CEDAR_BOARD,
						"trim": L_CARVED_WALNUT,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_DARK_CEILING,
						"roof": L_CEDAR_BOARD,
						"hearth": L_HEARTH_BRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_MARBLE_DIAMOND,
					},
					"tint": Color(0.98, 1.0, 0.96, 1.0),
					"sky_glow": Color(0.98, 0.91, 0.74),
					"warm_light": Color(1.0, 0.82, 0.52),
					"furnishings": [
						{"asset_id": "c3_as_furn_armillary_astrologer_lectern", "local_pos": Vector3(0.0, 0.375, -8.8), "yaw_deg": 0.0},
						{"asset_id": "c6_home_hearthside_bookcase", "local_pos": Vector3(-7.0, 0.0, -6.4), "yaw_deg": 90.0},
						{"asset_id": "c6_home_hearthside_bookcase", "local_pos": Vector3(7.0, 0.0, -6.4), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_scholar_bookcase_scattered_scrolls", "local_pos": Vector3(-7.2, 0.0, 0.5), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_scholar_bookcase_scattered_scrolls", "local_pos": Vector3(7.2, 0.0, 0.5), "yaw_deg": -90.0},
						{"asset_id": "c3_as_furn_celestial_scroll_pigeonhole_rack", "local_pos": Vector3(-7.2, 0.0, 6.2), "yaw_deg": 90.0},
						{"asset_id": "c3_as_furn_celestial_scroll_pigeonhole_rack", "local_pos": Vector3(7.2, 0.0, 6.2), "yaw_deg": -90.0},
						{"asset_id": "c4_as_furn_illuminated_vellum_copyist_desk", "local_pos": Vector3(-5.2, 0.0, -2.8), "yaw_deg": 90.0},
						{"asset_id": "c4_as_furn_illuminated_vellum_copyist_desk", "local_pos": Vector3(5.2, 0.0, -2.8), "yaw_deg": -90.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(-3.6, 0.375, -8.4), "yaw_deg": 0.0},
						{"asset_id": "c1_furn_brass_six_arm_candelabra", "local_pos": Vector3(3.6, 0.375, -8.4), "yaw_deg": 0.0},
					],
				},
			]

		"capital_copperanvil_ironvein":
			return [
				{
					"id": "iv_ribbed_basalt_great_forge_hall",
					"display_name": "Ironvein Ribbed-Basalt Great Forge Hall",
					"archetype": "great_forge",
					"district": "ironvein_assay_foundry_plaza",
					"plaza_id": "plaza_ironvein_assay_foundry",
					"pos_m": Vector3(-4493.0, 128.0, -1691.0),
					"yaw_deg": 270.0,
					"width_m": 20.0,
					"depth_m": 26.0,
					"eave_h_m": 9.0,
					"ridge_h_m": 14.0,
					"portal_w_m": 4.8,
					"portal_h_m": 5.4,
					"aisle_half_w_m": 4.875,
					"bay_count": 6,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_SLATE_FLAGSTONE,
						"plinth": L_STONE_SOCKLE,
						"wainscot": L_CAST_IRON,
						"wall": L_ROUGH_STONE,
						"exterior": L_ROUGH_STONE,
						"trim": L_CAST_IRON,
						"beam": L_CAST_IRON,
						"ceiling": L_RIBBED_VAULT,
						"roof": L_CAST_IRON,
						"hearth": L_FIREBRICK,
						"rug": L_SLATE_FLAGSTONE,
						"glass": L_LEADED_GLASS,
						"dais": L_FIREBRICK,
					},
					"tint": Color(0.94, 0.90, 0.88, 1.0),
					"sky_glow": Color(1.0, 0.66, 0.30),
					"warm_light": Color(1.0, 0.46, 0.14),
					"furnishings": [
						{"asset_id": "c11_mch_twin_gear_bellows_forge", "local_pos": Vector3(0.0, 0.375, -10.2), "yaw_deg": 0.0},
						{"asset_id": "c11_mch_water_drop_forge_hammer", "local_pos": Vector3(-6.4, 0.0, -5.8), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_smithy_leather_bellows_coal_forge", "local_pos": Vector3(6.4, 0.0, -5.8), "yaw_deg": -90.0},
						{"asset_id": "c1_furn_dwarven_bellows_forge_anvil", "local_pos": Vector3(-6.4, 0.0, 1.5), "yaw_deg": 90.0},
						{"asset_id": "c1_furn_dwarven_bellows_forge_anvil", "local_pos": Vector3(6.4, 0.0, 1.5), "yaw_deg": -90.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(-4.0, 0.375, -9.2), "yaw_deg": 0.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(4.0, 0.375, -9.2), "yaw_deg": 0.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(-6.6, 0.0, 7.6), "yaw_deg": 0.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(6.6, 0.0, 7.6), "yaw_deg": 0.0},
					],
				},
				{
					"id": "iv_veinsilver_assay_guild_hall",
					"display_name": "Ironvein Veinsilver Assay and Guild Hall",
					"archetype": "assay_guild",
					"district": "ironvein_mint_armory_terrace",
					"plaza_id": "plaza_ironvein_mint_forecourt",
					"pos_m": Vector3(-4394.0, 136.0, -1829.0),
					"yaw_deg": 90.0,
					"width_m": 18.0,
					"depth_m": 22.0,
					"eave_h_m": 8.0,
					"ridge_h_m": 12.5,
					"portal_w_m": 4.0,
					"portal_h_m": 4.8,
					"aisle_half_w_m": 4.25,
					"bay_count": 5,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_SLATE_FLAGSTONE,
						"plinth": L_STONE_SOCKLE,
						"wainscot": L_STONE_SOCKLE,
						"wall": L_DRESSED_ASHLAR,
						"exterior": L_ROUGH_STONE,
						"trim": L_CAST_IRON,
						"beam": L_CAST_IRON,
						"ceiling": L_RIBBED_VAULT,
						"roof": L_SLATE_FLAGSTONE,
						"hearth": L_FIREBRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_MARBLE_DIAMOND,
					},
					"tint": Color(0.96, 0.94, 0.92, 1.0),
					"sky_glow": Color(1.0, 0.82, 0.50),
					"warm_light": Color(1.0, 0.64, 0.28),
					"furnishings": [
						{"asset_id": "c3_ca_furn_riveted_strongbox_vault_counter", "local_pos": Vector3(0.0, 0.375, -8.2), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_guild_abacus_ledger_teller_counter", "local_pos": Vector3(-6.2, 0.0, -3.0), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_guild_abacus_ledger_teller_counter", "local_pos": Vector3(6.2, 0.0, -3.0), "yaw_deg": -90.0},
						{"asset_id": "c11_trp_weight_balance_scale_bench", "local_pos": Vector3(-6.2, 0.0, 3.0), "yaw_deg": 90.0},
						{"asset_id": "c1_furn_clockwork_alchemical_workbench", "local_pos": Vector3(6.2, 0.0, 3.0), "yaw_deg": -90.0},
						{"asset_id": "c1_furn_ironwood_riveted_bar_counter", "local_pos": Vector3(-6.0, 0.0, 7.0), "yaw_deg": 90.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(-3.6, 0.375, -7.8), "yaw_deg": 0.0},
						{"asset_id": "c3_ca_furn_geothermal_slag_brazier_lamp", "local_pos": Vector3(3.6, 0.375, -7.8), "yaw_deg": 0.0},
					],
				},
			]

		"capital_ironthorn_frostgate":
			return [
				{
					"id": "fg_warlord_mead_hall",
					"display_name": "Ironthorn Sunken-Hearth Warlord Mead Hall",
					"archetype": "warlord_mead_hall",
					"district": "frostgate_hunters_ward",
					"plaza_id": "plaza_frostgate_hunters_court",
					"pos_m": Vector3(-1099.0, 216.0, -5541.0),
					"yaw_deg": 90.0,
					"width_m": 18.0,
					"depth_m": 26.0,
					"eave_h_m": 7.5,
					"ridge_h_m": 12.5,
					"portal_w_m": 4.0,
					"portal_h_m": 4.8,
					"aisle_half_w_m": 4.25,
					"bay_count": 6,
					"dais_steps": 2,
					"sunken_hearth": true,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_PINE_BOARD,
						"plinth": L_ROUGH_STONE,
						"wainscot": L_STONE_SOCKLE,
						"wall": L_OAK_PLANK,
						"exterior": L_ROUGH_STONE,
						"trim": L_TIMBER_BEAM,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_DARK_CEILING,
						"roof": L_SLATE_FLAGSTONE,
						"hearth": L_HEARTH_BRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_OAK_PLANK,
					},
					"tint": Color(0.98, 0.94, 0.90, 1.0),
					"sky_glow": Color(1.0, 0.76, 0.40),
					"warm_light": Color(1.0, 0.56, 0.20),
					"furnishings": [
						{"asset_id": "c1_furn_roasting_spit_tavern_hearth", "local_pos": Vector3(0.0, 0.375, -10.8), "yaw_deg": 0.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(-6.0, 0.0, -4.5), "yaw_deg": 90.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(6.0, 0.0, -4.5), "yaw_deg": -90.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(-6.0, 0.0, 2.5), "yaw_deg": 90.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(6.0, 0.0, 2.5), "yaw_deg": -90.0},
						{"asset_id": "c1_furn_octagonal_oak_ale_cask_rack", "local_pos": Vector3(-6.4, 0.0, 8.2), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_tavern_double_cask_tankard_rack", "local_pos": Vector3(6.4, 0.0, 8.2), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_heraldic_tapestry_polearm_rack", "local_pos": Vector3(-3.8, 0.375, -10.4), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_heraldic_tapestry_polearm_rack", "local_pos": Vector3(3.8, 0.375, -10.4), "yaw_deg": 0.0},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 5.8, -1.5), "yaw_deg": 0.0, "suspended": true},
						{"asset_id": "c5_furn_wrought_iron_wagonwheel_chandelier_stand", "local_pos": Vector3(0.0, 5.8, 5.0), "yaw_deg": 0.0, "suspended": true},
					],
				},
				{
					"id": "fg_bastion_assembly_hall",
					"display_name": "Ironthorn Bastion Assembly Hall",
					"archetype": "bastion_assembly",
					"district": "frostgate_magistrate_citadel",
					"plaza_id": "plaza_frostgate_magistrate_parade",
					"pos_m": Vector3(-967.0, 228.0, -5657.0),
					"yaw_deg": 0.0,
					"width_m": 20.0,
					"depth_m": 26.0,
					"eave_h_m": 8.5,
					"ridge_h_m": 13.5,
					"portal_w_m": 4.4,
					"portal_h_m": 5.2,
					"aisle_half_w_m": 4.75,
					"bay_count": 6,
					"dais_steps": 2,
					"sunken_hearth": false,
					"conservatory_skylight": false,
					"layers": {
						"floor": L_SLATE_FLAGSTONE,
						"plinth": L_ROUGH_STONE,
						"wainscot": L_STONE_SOCKLE,
						"wall": L_ROUGH_STONE,
						"exterior": L_ROUGH_STONE,
						"trim": L_CAST_IRON,
						"beam": L_TIMBER_BEAM,
						"ceiling": L_DARK_CEILING,
						"roof": L_SLATE_FLAGSTONE,
						"hearth": L_FIREBRICK,
						"rug": L_WOVEN_RUG,
						"glass": L_LEADED_GLASS,
						"dais": L_STONE_SOCKLE,
					},
					"tint": Color(0.95, 0.96, 1.0, 1.0),
					"sky_glow": Color(0.98, 0.82, 0.52),
					"warm_light": Color(1.0, 0.62, 0.24),
					"furnishings": [
						{"asset_id": "c8_war_purifying_brazier_array", "local_pos": Vector3(-4.0, 0.375, -9.8), "yaw_deg": 0.0},
						{"asset_id": "c8_war_purifying_brazier_array", "local_pos": Vector3(4.0, 0.375, -9.8), "yaw_deg": 0.0},
						{"asset_id": "c4_it_furn_castiron_potbelly_coal_stove", "local_pos": Vector3(-7.0, 0.0, -5.5), "yaw_deg": 90.0},
						{"asset_id": "c4_it_furn_castiron_potbelly_coal_stove", "local_pos": Vector3(7.0, 0.0, -5.5), "yaw_deg": -90.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(-6.6, 0.0, 1.5), "yaw_deg": 90.0},
						{"asset_id": "c3_it_furn_ironbound_pine_feast_bench_table", "local_pos": Vector3(6.6, 0.0, 1.5), "yaw_deg": -90.0},
						{"asset_id": "c4_ms_furn_heraldic_lance_armor_rack", "local_pos": Vector3(-7.4, 0.0, 7.8), "yaw_deg": 90.0},
						{"asset_id": "c5_furn_heraldic_tapestry_polearm_rack", "local_pos": Vector3(7.4, 0.0, 7.8), "yaw_deg": -90.0},
						{"asset_id": "c5_furn_entryway_cloak_lantern_boot_bench", "local_pos": Vector3(-5.8, 0.0, 10.2), "yaw_deg": 180.0},
						{"asset_id": "c5_furn_entryway_cloak_lantern_boot_bench", "local_pos": Vector3(5.8, 0.0, 10.2), "yaw_deg": 180.0},
					],
				},
			]

		_:
			return []


## Hydrates all seamless Grand Flagship Halls for a capital and mounts them under
## `parent/GrandFlagshipHalls`. Reuses `interior_binding` (24-layer PBR) and `asset_hydrator`
## (strict zero-fallback GLB loader).
static func hydrate_capital_flagship_halls(
	masterplan: Dictionary,
	parent: Node3D,
	interior_binding: RefCounted,
	asset_hydrator: RefCounted,
	options: Dictionary = {}
) -> Dictionary:
	var city_id: String = str(masterplan.get("cityId", ""))
	var specs: Array[Dictionary] = get_capital_flagship_hall_specs(city_id)
	var errors: Array[String] = []
	var missing_glbs: Array[String] = []
	var halls_report: Array[Dictionary] = []

	if specs.is_empty():
		return {
			"ok": true,
			"city_id": city_id,
			"hall_count": 0,
			"halls": [],
			"total_shell_draw_calls": 0,
			"total_triangles": 0,
			"hydrated_furnishings": 0,
			"missing_glbs": [],
			"interior_pbr_layers": 0,
			"interior_pbr_strict_verified": false,
			"errors": [],
		}

	var binding_ref: RefCounted = interior_binding
	var owns_binding: bool = false
	if binding_ref == null:
		binding_ref = InteriorMaterialBindingScript.new()
		owns_binding = true
		if not bool(binding_ref.call("load_strict")):
			errors.append("flagship_interior_binding_failed:%s" % str(binding_ref.get("last_error")))

	var strict_ok: bool = bool(binding_ref.get("strict_verified"))
	var pbr_layers: int = int(binding_ref.get("layer_count"))
	if not strict_ok or pbr_layers != 24:
		errors.append("flagship_interior_pbr_not_24_layer_strict (strict=%s layers=%d)" % [str(strict_ok), pbr_layers])

	var with_collision: bool = bool(options.get("with_collision", false))
	var with_lighting: bool = bool(options.get("with_lighting", true))
	var with_sunbeams: bool = bool(options.get("with_sunbeams", true))
	var fixture_lighting: Node = options.get("fixture_lighting", null) as Node

	var halls_root := Node3D.new()
	halls_root.name = "GrandFlagshipHalls"
	halls_root.set_meta("city_id", city_id)
	halls_root.set_meta("tier", "tier3_seamless_grand_hall")
	halls_root.set_meta("interior_pbr_layers", pbr_layers)
	halls_root.set_meta("interior_pbr_strict_verified", strict_ok)
	parent.add_child(halls_root)

	var total_shell_draws: int = 0
	var total_triangles: int = 0
	var total_furnishings: int = 0
	var local_aabb_cache: Dictionary = {}

	for spec: Dictionary in specs:
		var h_res: Dictionary = _build_single_flagship_hall(
			spec,
			halls_root,
			binding_ref,
			asset_hydrator,
			with_collision,
			with_lighting,
			with_sunbeams,
			local_aabb_cache,
			errors,
			missing_glbs,
			fixture_lighting
		)
		halls_report.append(h_res)
		total_shell_draws += int(h_res.get("shell_draw_calls", 0))
		total_triangles += int(h_res.get("triangles", 0))
		total_furnishings += int(h_res.get("hydrated_furnishings", 0))

	if owns_binding and binding_ref != null:
		binding_ref.set("interior_albedo_array", null)
		binding_ref.set("interior_normal_array", null)
		binding_ref.set("interior_ormh_array", null)

	var summary: Dictionary = {
		"ok": errors.is_empty() and missing_glbs.is_empty() and halls_report.size() == specs.size(),
		"city_id": city_id,
		"hall_count": halls_report.size(),
		"halls": halls_report,
		"total_shell_draw_calls": total_shell_draws,
		"total_triangles": total_triangles,
		"hydrated_furnishings": total_furnishings,
		"missing_glbs": missing_glbs,
		"missing_glb_count": missing_glbs.size(),
		"interior_pbr_layers": pbr_layers,
		"interior_pbr_strict_verified": strict_ok,
		"errors": errors,
	}
	halls_root.set_meta("flagship_halls_summary", summary)
	return summary


## Clean teardown helper called by `V5CapitalMasterplanHydrator.teardown_scene()`.
static func teardown_flagship_halls(scene_root: Node3D) -> void:
	if scene_root == null or not is_instance_valid(scene_root):
		return
	var halls_node: Node = scene_root.get_node_or_null("GrandFlagshipHalls")
	if halls_node != null and is_instance_valid(halls_node):
		scene_root.remove_child(halls_node)
		halls_node.free()


static func _snap(v: float) -> float:
	return round(v / VOXEL_SIZE_M) * VOXEL_SIZE_M


static func _on_pooled_focal_light_tree_entered(light_id: int) -> void:
	var obj: Object = instance_from_id(light_id)
	if not (obj is Light3D) or not is_instance_valid(obj):
		return
	var light := obj as Light3D
	if not light.is_inside_tree():
		return
	var tree: SceneTree = light.get_tree()
	if tree == null:
		return
	var pool: Node = tree.get_first_node_in_group(&"seed_fixture_lighting")
	if pool != null and is_instance_valid(pool) and pool.has_method("register_pooled_focal_light"):
		var prio: int = int(light.get_meta("pooled_focal_priority", 0))
		var rng_m: float = float(light.get_meta("pooled_focal_shadow_range_m", 28.0))
		pool.call("register_pooled_focal_light", light, prio, rng_m)


static func _route_focal_light_to_shadow_pool(
	light: Light3D,
	fixture_lighting: Node,
	priority: int,
	shadow_range_m: float
) -> void:
	if light == null or not is_instance_valid(light):
		return
	light.shadow_enabled = false
	light.set_meta("pooled_focal_shadow", true)
	light.set_meta("pooled_focal_priority", priority)
	light.set_meta("pooled_focal_shadow_range_m", shadow_range_m)
	light.add_to_group(&"seed_pooled_focal_light")
	if fixture_lighting != null and is_instance_valid(fixture_lighting) and fixture_lighting.has_method("register_pooled_focal_light"):
		fixture_lighting.call("register_pooled_focal_light", light, priority, shadow_range_m)
		return
	var cb := Callable(SeedGrandFlagshipHalls, "_on_pooled_focal_light_tree_entered").bind(light.get_instance_id())
	if not light.tree_entered.is_connected(cb):
		light.tree_entered.connect(cb)
	if light.is_inside_tree():
		_on_pooled_focal_light_tree_entered(light.get_instance_id())


static func _build_single_flagship_hall(
	spec: Dictionary,
	parent: Node3D,
	interior_binding: RefCounted,
	asset_hydrator: RefCounted,
	with_collision: bool,
	with_lighting: bool,
	with_sunbeams: bool,
	local_aabb_cache: Dictionary,
	out_errors: Array[String],
	out_missing: Array[String],
	fixture_lighting: Node = null
) -> Dictionary:
	var hid: String = str(spec["id"])
	var display_name: String = str(spec["display_name"])
	var pos_m: Vector3 = spec["pos_m"] as Vector3
	var yaw_deg: float = float(spec["yaw_deg"])
	var W: float = float(spec["width_m"])
	var D: float = float(spec["depth_m"])
	var H_eave: float = float(spec["eave_h_m"])
	var H_ridge: float = float(spec["ridge_h_m"])
	var portal_w: float = maxf(float(spec["portal_w_m"]), MIN_PORTAL_WIDTH_M + 0.4)
	var portal_h: float = maxf(float(spec["portal_h_m"]), MIN_PORTAL_HEIGHT_M + 0.4)
	var aisle_x: float = float(spec["aisle_half_w_m"])
	var bay_count: int = maxi(4, int(spec["bay_count"]))
	var dais_steps: int = clampi(int(spec.get("dais_steps", 2)), 0, 3)
	var has_sunken_hearth: bool = bool(spec.get("sunken_hearth", false))
	var is_conservatory: bool = bool(spec.get("conservatory_skylight", false))
	var layers: Dictionary = spec["layers"] as Dictionary
	var tint: Color = spec.get("tint", Color.WHITE) as Color

	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var wall_t: float = 0.625

	var hall_root := Node3D.new()
	hall_root.name = hid
	var yaw_rad: float = deg_to_rad(yaw_deg)
	var hall_xf := Transform3D(Basis(Vector3.UP, yaw_rad), pos_m)
	hall_root.transform = hall_xf
	parent.add_child(hall_root)

	var mb := HallMeshBuilder.new()
	var colliders: Array[Dictionary] = []
	var sunbeam_specs: Array[Dictionary] = []

	var l_floor: int = int(layers["floor"])
	var l_plinth: int = int(layers["plinth"])
	var l_wainscot: int = int(layers["wainscot"])
	var l_wall: int = int(layers["wall"])
	var l_ext: int = int(layers["exterior"])
	var l_trim: int = int(layers["trim"])
	var l_beam: int = int(layers["beam"])
	var l_ceil: int = int(layers["ceiling"])
	var l_roof: int = int(layers["roof"])
	var l_hearth: int = int(layers["hearth"])
	var l_rug: int = int(layers["rug"])
	var l_glass: int = int(layers["glass"])
	var l_dais: int = int(layers["dais"])

	# ========================================================================
	# 1 & 2. Foundation Plinth, Seamless Entry Apron, Walkable Floor, Sunken
	#        Hearth Pit (Frostgate Mead Hall) & Raised Rear Ceremonial Dais
	# ========================================================================
	var pit_y: float = -0.375
	var dais_top_y: float = float(dais_steps) * STAIR_RISER_M
	_emit_base_floor_and_dais(
		mb, colliders, W, D, wall_t, portal_w, aisle_x, dais_steps,
		has_sunken_hearth, layers, tint
	)

	# ========================================================================
	# 3. Front Facade (+Z) with MONUMENTAL OPEN PASSABLE GRAND ARCH PORTAL
	# ========================================================================
	var p_half: float = portal_w * 0.5
	var z_in_f: float = hd - wall_t
	var z_out_f: float = hd

	# Left solid front wall (-hw .. -p_half) & Right solid front wall (+p_half .. +hw)
	_emit_composite_wall_x(mb, -hw, -p_half, 0.0, H_eave, z_in_f, z_out_f, false, layers, tint)
	_emit_composite_wall_x(mb, p_half, hw, 0.0, H_eave, z_in_f, z_out_f, false, layers, tint)
	# Overhead portal header span above portal_h (portal_h .. H_eave)
	_emit_composite_wall_x(mb, -p_half, p_half, portal_h, H_eave, z_in_f, z_out_f, false, layers, tint)

	# Interior portal jamb returns & inner lintel (exterior columned portico + sculpted
	# archway + pediment are emitted in `_emit_monumental_exterior_facades`).
	# Strictly outside [-p_half, +p_half] and above portal_h so clear opening is >= portal_w x portal_h!
	mb.add_box(Vector3(-p_half - 0.6875, 0.0, z_in_f - 0.25), Vector3(-p_half, portal_h + 0.4375, z_out_f + 0.125), l_plinth, ROLE_BEAM, tint, 0.54, 0.90)
	mb.add_box(Vector3(p_half, 0.0, z_in_f - 0.25), Vector3(p_half + 0.6875, portal_h + 0.4375, z_out_f + 0.125), l_plinth, ROLE_BEAM, tint, 0.54, 0.90)
	mb.add_box(Vector3(-p_half - 0.875, portal_h, z_in_f - 0.3125), Vector3(p_half + 0.875, portal_h + 0.5625, z_out_f + 0.1875), l_trim, ROLE_CROWN, tint, 0.58, 0.94)
	# Interior-facing rose/transom window above the grand portal (proud of inner face `z_in_f`)
	var rose_y0: float = minf(H_eave - 0.25, portal_h + 1.375)
	var rose_y1: float = minf(H_ridge - 1.0, rose_y0 + 2.25)
	if rose_y1 > rose_y0 + 0.75:
		mb.add_box(Vector3(-1.875, rose_y0, z_in_f - 0.0625), Vector3(1.875, rose_y1, z_in_f + 0.0625), l_glass, ROLE_WINDOW_GLASS, Color(1.18, 0.98, 0.72, 1.0), 0.95, 1.0)
		mb.add_box(Vector3(-0.09375, rose_y0, z_in_f - 0.125), Vector3(0.09375, rose_y1, z_in_f + 0.04), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
		mb.add_box(Vector3(-1.875, (rose_y0 + rose_y1) * 0.5 - 0.09375, z_in_f - 0.125), Vector3(1.875, (rose_y0 + rose_y1) * 0.5 + 0.09375, z_in_f + 0.04), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
		sunbeam_specs.append({
			"origin": Vector3(0.0, (rose_y0 + rose_y1) * 0.5, z_in_f - 0.15),
			"dir": Vector3(0.0, -0.52, -0.85).normalized(),
			"tangent": Vector3(1.0, 0.0, 0.0),
			"width": 3.4,
		})

	# Front wall compound colliders: LEFT WALL, RIGHT WALL, OVERHEAD HEADER (ZERO collider in portal!)
	var left_w: float = hw - p_half
	colliders.append({
		"name": "FrontWallLeft",
		"center": Vector3(-hw + left_w * 0.5, H_eave * 0.5, hd - wall_t * 0.5),
		"size": Vector3(left_w, H_eave, wall_t),
	})
	colliders.append({
		"name": "FrontWallRight",
		"center": Vector3(p_half + left_w * 0.5, H_eave * 0.5, hd - wall_t * 0.5),
		"size": Vector3(left_w, H_eave, wall_t),
	})
	if H_eave > portal_h + 0.1:
		colliders.append({
			"name": "FrontPortalHeader",
			"center": Vector3(0.0, (portal_h + H_eave) * 0.5, hd - wall_t * 0.5),
			"size": Vector3(portal_w, H_eave - portal_h, wall_t),
		})
	# Projecting exterior portal jamb buttresses (outside [-p_half, +p_half]!)
	colliders.append({
		"name": "PortalButtressLeft",
		"center": Vector3(-p_half - 0.4375, (portal_h + 0.5) * 0.5, hd + 0.375),
		"size": Vector3(0.875, portal_h + 0.5, 0.75),
	})
	colliders.append({
		"name": "PortalButtressRight",
		"center": Vector3(p_half + 0.4375, (portal_h + 0.5) * 0.5, hd + 0.375),
		"size": Vector3(0.875, portal_h + 0.5, 0.75),
	})

	# ========================================================================
	# 4. Rear Apse Wall (-Z) with Tall Clerestory Lancets & Focal Chimney/Backdrop
	# ========================================================================
	var z_out_b: float = -hd
	var z_in_b: float = -hd + wall_t
	_emit_composite_wall_x(mb, -hw, hw, 0.0, H_eave, z_out_b, z_in_b, true, layers, tint)
	colliders.append({
		"name": "RearApseWall",
		"center": Vector3(0.0, H_eave * 0.5, -hd + wall_t * 0.5),
		"size": Vector3(W, H_eave, wall_t),
	})

	# Rear focal triple clerestory lancet stained-glass windows on interior face (exterior windows emitted below)
	var apse_win_y0: float = 3.5
	var apse_win_y1: float = minf(H_eave - 0.75, 7.25)
	for wx_off: float in [-3.5, 0.0, 3.5]:
		var ww: float = 1.625 if absf(wx_off) < 0.1 else 1.25
		mb.add_box(Vector3(wx_off - ww * 0.5, apse_win_y0, z_in_b - 0.04), Vector3(wx_off + ww * 0.5, apse_win_y1, z_in_b + 0.0625), l_glass, ROLE_WINDOW_GLASS, Color(1.18, 0.98, 0.72, 1.0), 0.95, 1.0)
		mb.add_box(Vector3(wx_off - ww * 0.5 - 0.1875, apse_win_y0 - 0.1875, z_in_b - 0.04), Vector3(wx_off + ww * 0.5 + 0.1875, apse_win_y0, z_in_b + 0.1875), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
		mb.add_box(Vector3(wx_off - ww * 0.5 - 0.1875, apse_win_y1, z_in_b - 0.04), Vector3(wx_off + ww * 0.5 + 0.1875, apse_win_y1 + 0.25, z_in_b + 0.1875), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
	# Rear architectural chimney breast / apse baldachin reredos frame
	if str(spec["archetype"]) in ["great_forge", "warlord_mead_hall"]:
		mb.add_box(Vector3(-2.625, dais_top_y, z_in_b), Vector3(-1.375, H_eave - 0.5, z_in_b + 0.875), l_hearth, ROLE_HEARTH, tint, 0.52, 0.88)
		mb.add_box(Vector3(1.375, dais_top_y, z_in_b), Vector3(2.625, H_eave - 0.5, z_in_b + 0.875), l_hearth, ROLE_HEARTH, tint, 0.52, 0.88)
		mb.add_box(Vector3(-2.875, dais_top_y + 3.0, z_in_b), Vector3(2.875, dais_top_y + 3.625, z_in_b + 1.125), l_beam, ROLE_BEAM, tint, 0.60, 0.92)
		mb.add_box(Vector3(-1.375, dais_top_y + 0.0625, z_in_b), Vector3(1.375, dais_top_y + 0.4375, z_in_b + 0.625), L_FIREBRICK, ROLE_HEARTH, Color(1.55, 0.65, 0.22, 1.0), 1.0, 1.0)
	else:
		# Sculpted apse reredos columns flanking the dais focal piece
		mb.add_box(Vector3(-2.5, dais_top_y, z_in_b), Vector3(-1.875, H_eave - 0.375, z_in_b + 0.625), l_beam, ROLE_BEAM, tint, 0.56, 0.90)
		mb.add_box(Vector3(1.875, dais_top_y, z_in_b), Vector3(2.5, H_eave - 0.375, z_in_b + 0.625), l_beam, ROLE_BEAM, tint, 0.56, 0.90)
		mb.add_box(Vector3(-2.75, H_eave - 0.875, z_in_b), Vector3(2.75, H_eave - 0.375, z_in_b + 0.8125), l_trim, ROLE_CROWN, tint, 0.64, 0.94)

	# ========================================================================
	# 5. West (-X) and East (+X) Flank Walls with Rhythmic Exterior Buttresses
	#    & Deep Recessed Arched Clerestory Windows
	# ========================================================================
	_emit_composite_wall_z(mb, -hd + wall_t, hd - wall_t, 0.0, H_eave, -hw, -hw + wall_t, true, layers, tint)
	_emit_composite_wall_z(mb, -hd + wall_t, hd - wall_t, 0.0, H_eave, hw - wall_t, hw, false, layers, tint)
	colliders.append({
		"name": "WestPerimeterWall",
		"center": Vector3(-hw + wall_t * 0.5, H_eave * 0.5, 0.0),
		"size": Vector3(wall_t, H_eave, D),
	})
	colliders.append({
		"name": "EastPerimeterWall",
		"center": Vector3(hw - wall_t * 0.5, H_eave * 0.5, 0.0),
		"size": Vector3(wall_t, H_eave, D),
	})

	var bay_dz: float = (D - wall_t * 2.0) / float(bay_count)
	var win_y0: float = 2.5 if is_conservatory else 3.25
	var win_y1: float = H_eave - 0.875
	for bi: int in range(bay_count + 1):
		var bz: float = -hd + wall_t + float(bi) * bay_dz
		# Interior wall pilasters (3-tier exterior stepped buttresses + pinnacles emitted below)
		mb.add_box(Vector3(-hw + wall_t, 0.0, bz - 0.25), Vector3(-hw + wall_t + 0.25, H_eave, bz + 0.25), l_beam, ROLE_BEAM, tint, 0.56, 0.90)
		mb.add_box(Vector3(hw - wall_t - 0.25, 0.0, bz - 0.25), Vector3(hw - wall_t, H_eave, bz + 0.25), l_beam, ROLE_BEAM, tint, 0.56, 0.90)

		if bi < bay_count:
			var mid_z: float = bz + bay_dz * 0.5
			var win_hw: float = minf(1.375 if is_conservatory else 1.0, bay_dz * 0.34)
			# Interior-facing leaded diamond-glass clerestory windows (exterior 2-tier arched windows emitted below)
			for side_sign: float in [-1.0, 1.0]:
				var gx0: float = (-hw + wall_t - 0.04) if side_sign < 0.0 else (hw - wall_t - 0.0625)
				var gx1: float = (-hw + wall_t + 0.0625) if side_sign < 0.0 else (hw - wall_t + 0.04)
				mb.add_box(Vector3(gx0, win_y0, mid_z - win_hw), Vector3(gx1, win_y1, mid_z + win_hw), l_glass, ROLE_WINDOW_GLASS, Color(1.18, 0.98, 0.72, 1.0), 0.95, 1.0)
				# Interior sill, lintel & center vertical mullion
				var tx0: float = (-hw + wall_t - 0.04) if side_sign < 0.0 else (hw - wall_t - 0.14)
				var tx1: float = (-hw + wall_t + 0.14) if side_sign < 0.0 else (hw - wall_t + 0.04)
				mb.add_box(Vector3(tx0, win_y0 - 0.1875, mid_z - win_hw - 0.125), Vector3(tx1, win_y0, mid_z + win_hw + 0.125), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
				mb.add_box(Vector3(tx0, win_y1, mid_z - win_hw - 0.125), Vector3(tx1, win_y1 + 0.25, mid_z + win_hw + 0.125), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
				mb.add_box(Vector3(tx0, win_y0, mid_z - 0.0625), Vector3(tx1, win_y1, mid_z + 0.0625), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
			if bi % 2 == 1:
				sunbeam_specs.append({
					"origin": Vector3(hw - wall_t - 0.15, (win_y0 + win_y1) * 0.55, mid_z),
					"dir": Vector3(-0.78, -0.62, 0.0).normalized(),
					"tangent": Vector3(0.0, 0.0, 1.0),
					"width": win_hw * 1.9,
				})

	# ========================================================================
	# 6. Monumental Interior Nave Colonnade Piers & Vaulted Arch Ribs
	#    (Strictly flanking +/- aisle_x >= 4.25m, leaving central >= 8.5m clear!)
	# ========================================================================
	for bi: int in range(1, bay_count):
		var col_z: float = -hd + wall_t + float(bi) * bay_dz
		for side_sign: float in [-1.0, 1.0]:
			var cx_col: float = side_sign * aisle_x
			# Stepped column plinth base
			mb.add_box(Vector3(cx_col - 0.5, 0.0, col_z - 0.5), Vector3(cx_col + 0.5, 0.5, col_z + 0.5), l_plinth, ROLE_BASEBOARD, tint, 0.48, 0.86)
			# Towering fluted/chamfered pier shaft
			mb.add_box(Vector3(cx_col - 0.34375, 0.5, col_z - 0.34375), Vector3(cx_col + 0.34375, H_eave - 0.625, col_z + 0.34375), l_beam, ROLE_BEAM, tint, 0.56, 0.90)
			# Carved capital corbel
			mb.add_box(Vector3(cx_col - 0.5625, H_eave - 0.625, col_z - 0.5625), Vector3(cx_col + 0.5625, H_eave, col_z + 0.5625), l_trim, ROLE_CROWN, tint, 0.64, 0.94)
			colliders.append({
				"name": "NaveColumn_%s_%d" % ["W" if side_sign < 0.0 else "E", bi],
				"center": Vector3(cx_col, H_eave * 0.5, col_z),
				"size": Vector3(0.875, H_eave, 0.875),
			})
			# Transverse side-aisle tie beam from outer wall pilaster to nave pier
			var wall_edge_x: float = (-hw + wall_t) if side_sign < 0.0 else (hw - wall_t)
			mb.add_strut(Vector3(wall_edge_x, H_eave - 0.375, col_z), Vector3(cx_col, H_eave - 0.375, col_z), 0.375, l_beam, ROLE_BEAM, tint, 0.72)
			# Diagonal hammerbeam / vault rib arcing from pier capital up to cathedral ridge!
			mb.add_strut(Vector3(cx_col, H_eave - 0.25, col_z), Vector3(0.0, H_ridge - 0.5, col_z), 0.4375, l_beam, ROLE_BEAM, tint, 0.76)
			# Curved-feel knee brace from pier shaft into upper rib
			mb.add_strut(Vector3(cx_col, H_eave - 2.125, col_z), Vector3(cx_col * 0.55, H_eave + (H_ridge - H_eave) * 0.42, col_z), 0.3125, l_trim, ROLE_BEAM, tint, 0.74)

		# Longitudinal arcade lintel beam connecting nave piers along Z
		if bi < bay_count - 1:
			var next_z: float = -hd + wall_t + float(bi + 1) * bay_dz
			for side_sign2: float in [-1.0, 1.0]:
				var cx_arc: float = side_sign2 * aisle_x
				mb.add_box(Vector3(cx_arc - 0.28125, H_eave - 0.625, col_z), Vector3(cx_arc + 0.28125, H_eave, next_z), l_beam, ROLE_BEAM, tint, 0.62, 0.90)

	# Central ridge spine beam running the entire length of the cathedral nave
	mb.add_box(Vector3(-0.3125, H_ridge - 0.75, -hd + wall_t), Vector3(0.3125, H_ridge - 0.1875, hd - wall_t), l_beam, ROLE_BEAM, tint, 0.66, 0.92)

	# ========================================================================
	# 7. Pitched Cathedral Vault Ceiling, Exterior Sloped Roof, and Gable Pediments
	# ========================================================================
	_emit_pitched_roof_and_gables(mb, W, D, wall_t, H_eave, H_ridge, is_conservatory, layers, tint)

	# ========================================================================
	# 7B. Monumental Culturally Articulated Exterior Facades, Recessed Arched
	#     Windows, Columned Portico, Stepped Buttresses, Dormers, Ridge Cupola,
	#     Heraldic Banners & Forged-Iron Entry Lanterns (Single Unified Draw Call!)
	# ========================================================================
	_emit_monumental_exterior_facades(
		mb, W, D, wall_t, H_eave, H_ridge, portal_w, portal_h,
		bay_count, is_conservatory, spec, layers, tint
	)

	# Commit unified 24-layer PBR shell ArrayMesh (1 draw call!)
	var hall_mat: ShaderMaterial = interior_binding.call("create_interior_material", {
		"tile_m": 4.0,
		"normal_strength": 1.22,
		"crevice_ao_strength": 0.74,
		"corner_ao_strength": 0.86,
		"wall_tint": tint,
		"hearth_world_pos": hall_xf * Vector3(0.0, 1.2, -hd + 3.0),
		"hearth_warmth_strength": 0.26 if str(spec["archetype"]) in ["great_forge", "warlord_mead_hall"] else 0.18,
		"window_sky_glow": spec.get("sky_glow", Color(0.95, 0.89, 0.74)),
	}) as ShaderMaterial
	if hall_mat != null:
		hall_mat.set_shader_parameter("window_glass_emission", 1.25 if is_conservatory else 1.58)

	var shell_mesh: ArrayMesh = mb.build_array_mesh()
	var shell_mi := MeshInstance3D.new()
	shell_mi.name = "HallArchitectureMesh"
	shell_mi.mesh = shell_mesh
	shell_mi.material_override = hall_mat
	shell_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	shell_mi.set_meta("is_flagship_hall_shell", true)
	shell_mi.set_meta("use_interior_array", true)
	shell_mi.set_meta("interior_pbr_layers_used", mb.used_layers.size())
	hall_root.add_child(shell_mi)
	var shell_draw_calls: int = 1

	# Optional volumetric clerestory sunbeam shafts (1 lightweight additive draw call)
	if with_sunbeams and not sunbeam_specs.is_empty():
		var sb_mi: MeshInstance3D = _build_sunbeam_mesh(sunbeam_specs, spec.get("sky_glow", Color(0.85, 0.93, 1.0)) as Color)
		if sb_mi != null:
			hall_root.add_child(sb_mi)
			shell_draw_calls += 1

	# ========================================================================
	# 8. Compound Jolt Physics Colliders (Floor, Walls, Columns, Dais, Steps)
	# ========================================================================
	if with_collision:
		var sb := StaticBody3D.new()
		sb.name = "HallCollisionBody"
		sb.collision_layer = 1
		sb.collision_mask = 1
		for cdef: Dictionary in colliders:
			var cs := CollisionShape3D.new()
			cs.name = str(cdef["name"])
			var box_shape := BoxShape3D.new()
			box_shape.size = cdef["size"] as Vector3
			cs.shape = box_shape
			cs.position = cdef["center"] as Vector3
			sb.add_child(cs)
		hall_root.add_child(sb)

	# ========================================================================
	# 9. Bounded Warm / Cool Interior Hall Lighting Rig (Max 1 Shadow Caster)
	# ========================================================================
	if with_lighting:
		var lights_root := Node3D.new()
		lights_root.name = "HallLighting"
		var warm_col: Color = spec.get("warm_light", Color(1.0, 0.74, 0.38)) as Color
		var sky_col: Color = spec.get("sky_glow", Color(0.82, 0.92, 1.0)) as Color

		var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
		var dais_light := OmniLight3D.new()
		dais_light.name = "FocalDaisLight"
		dais_light.position = Vector3(0.0, dais_top_y + 3.2, -hd + 4.5)
		dais_light.light_color = warm_col
		dais_light.light_energy = 5.2 if str(spec["archetype"]) == "great_forge" else 3.8
		dais_light.omni_range = 18.0
		dais_light.omni_attenuation = 1.35
		dais_light.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
		dais_light.shadow_bias = float(peeper.get("hearth_shadow_bias", 0.02))
		dais_light.shadow_normal_bias = float(peeper.get("hearth_shadow_normal_bias", 0.45))
		dais_light.shadow_blur = float(peeper.get("hearth_shadow_blur", 0.65))
		dais_light.shadow_enabled = false
		dais_light.set_meta("flagship_hall_id", hid)
		lights_root.add_child(dais_light)
		var focal_shadow_range_m: float = clampf(maxf(W, D) * 1.1, 24.0, 34.0)
		_route_focal_light_to_shadow_pool(dais_light, fixture_lighting, 0, focal_shadow_range_m)

		var nave_fill := OmniLight3D.new()
		nave_fill.name = "NaveChandelierFill"
		nave_fill.position = Vector3(0.0, H_eave - 1.6, 2.0)
		nave_fill.light_color = warm_col.lerp(Color.WHITE, 0.25)
		nave_fill.light_energy = 2.6
		nave_fill.omni_range = maxf(W, D) * 0.9
		nave_fill.omni_attenuation = 1.45
		nave_fill.shadow_enabled = false
		lights_root.add_child(nave_fill)

		var sky_spot := SpotLight3D.new()
		sky_spot.name = "ClerestorySkySpot"
		sky_spot.position = Vector3(hw - 1.2, H_eave - 1.2, 0.0)
		sky_spot.basis = Basis.looking_at(Vector3(-0.75, -0.66, 0.0).normalized(), Vector3.UP)
		sky_spot.light_color = sky_col
		sky_spot.light_energy = 3.4
		sky_spot.spot_range = W * 1.1
		sky_spot.spot_angle = 52.0
		sky_spot.shadow_enabled = false
		lights_root.add_child(sky_spot)

		# Non-shadow-casting warm exterior portico entry lantern glow (keeps <= 1 shadow caster!)
		var entry_glow := OmniLight3D.new()
		entry_glow.name = "EntryPorticoGlow"
		entry_glow.position = Vector3(0.0, portal_h - 0.55, hd + 1.15)
		entry_glow.light_color = warm_col
		entry_glow.light_energy = 2.4
		entry_glow.omni_range = 10.5
		entry_glow.omni_attenuation = 1.4
		entry_glow.shadow_enabled = false
		lights_root.add_child(entry_glow)

		hall_root.add_child(lights_root)

	# ========================================================================
	# 10. Real Baked Catalog Focal Furnishings (Strict Zero Fallback!)
	# ========================================================================
	var furn_root := Node3D.new()
	furn_root.name = "FocalFurnishings"
	hall_root.add_child(furn_root)
	var hydrated_furn: int = 0
	var furn_list: Array = spec.get("furnishings", []) as Array
	if asset_hydrator != null:
		for fi: int in range(furn_list.size()):
			var fd: Dictionary = furn_list[fi] as Dictionary
			var aid: String = str(fd.get("asset_id", ""))
			if aid.is_empty():
				continue
			var h_opts: Dictionary = {
				"node_name": "%s_furn_%02d_%s" % [hid, fi, aid],
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
				"collision": false,
			}
			var hres: Dictionary = asset_hydrator.call("hydrate_asset", aid, null, Transform3D.IDENTITY, h_opts) as Dictionary
			var fnode: Node3D = hres.get("node", null) as Node3D
			var hfrom: String = str(hres.get("hydrated_from", "fallback"))
			var used_fb: bool = bool(hres.get("used_temp_fallback", false)) or bool(hres.get("fallback_resolved", false))
			var glb_path: String = str(hres.get("glb_path", ""))
			if not bool(hres.get("ok", false)) or fnode == null or hfrom == "fallback" or hfrom == "catalog_fallback" or used_fb or glb_path.is_empty():
				if fnode != null and is_instance_valid(fnode):
					fnode.free()
				out_missing.append("%s:%s" % [hid, aid])
				out_errors.append("Flagship hall %s failed strict GLB hydration for %s" % [hid, aid])
				continue

			var lpos: Vector3 = fd["local_pos"] as Vector3
			var fyaw: float = deg_to_rad(float(fd.get("yaw_deg", 0.0)))
			var local_box: AABB = _get_or_compute_local_aabb(aid, fnode, local_aabb_cache)
			var lift_y: float = 0.0
			if not bool(fd.get("suspended", false)) and local_box.size.length_squared() > 1e-6 and is_finite(local_box.position.y):
				lift_y = -local_box.position.y
			fnode.transform = Transform3D(Basis(Vector3.UP, fyaw), Vector3(lpos.x, lpos.y + lift_y, lpos.z))
			_apply_visibility_range(fnode, 145.0)
			fnode.set_meta("flagship_hall_id", hid)
			fnode.set_meta("asset_id", aid)
			furn_root.add_child(fnode)
			hydrated_furn += 1

	# Compute world-space portal & nave walkthrough waypoints for runtime/tests
	var portal_outward_world: Vector3 = (hall_xf.basis * Vector3(0.0, 0.0, 1.0)).normalized()
	var exterior_approach_world: Vector3 = hall_xf * Vector3(0.0, 0.0, hd + 3.5)
	var portal_threshold_world: Vector3 = hall_xf * Vector3(0.0, 0.0, hd)
	var interior_nave_center_world: Vector3 = hall_xf * Vector3(0.0, pit_y if has_sunken_hearth else 0.0, 0.0)
	var interior_dais_approach_world: Vector3 = hall_xf * Vector3(0.0, 0.0, -hd + 6.5)

	var hall_meta: Dictionary = {
		"id": hid,
		"display_name": display_name,
		"archetype": str(spec["archetype"]),
		"district": str(spec["district"]),
		"plaza_id": str(spec["plaza_id"]),
		"pos_m": [pos_m.x, pos_m.y, pos_m.z],
		"yaw_deg": yaw_deg,
		"dimensions_m": [W, D, H_ridge],
		"eave_h_m": H_eave,
		"portal_width_m": portal_w,
		"portal_height_m": portal_h,
		"aisle_clear_width_m": aisle_x * 2.0 - 0.875,
		"has_sunken_hearth": has_sunken_hearth,
		"dais_steps": dais_steps,
		"shell_draw_calls": shell_draw_calls,
		"triangles": mb.triangle_count,
		"pbr_layers_used_count": mb.used_layers.size(),
		"pbr_layers_used": mb.used_layers.keys(),
		"collider_count": colliders.size() if with_collision else 0,
		"hydrated_furnishings": hydrated_furn,
		"expected_furnishings": furn_list.size(),
		"portal_outward_world": [portal_outward_world.x, portal_outward_world.y, portal_outward_world.z],
		"exterior_approach_world": [exterior_approach_world.x, exterior_approach_world.y, exterior_approach_world.z],
		"portal_threshold_world": [portal_threshold_world.x, portal_threshold_world.y, portal_threshold_world.z],
		"interior_nave_center_world": [interior_nave_center_world.x, interior_nave_center_world.y, interior_nave_center_world.z],
		"interior_dais_approach_world": [interior_dais_approach_world.x, interior_dais_approach_world.y, interior_dais_approach_world.z],
	}
	hall_root.set_meta("flagship_hall_meta", hall_meta)
	return hall_meta


static func _emit_base_floor_and_dais(
	mb: HallMeshBuilder,
	colliders: Array[Dictionary],
	W: float, D: float, wall_t: float,
	portal_w: float, aisle_x: float,
	dais_steps: int,
	has_sunken_hearth: bool,
	layers: Dictionary,
	tint: Color
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var l_floor: int = int(layers["floor"])
	var l_plinth: int = int(layers["plinth"])
	var l_hearth: int = int(layers["hearth"])
	var l_rug: int = int(layers["rug"])
	var l_dais: int = int(layers["dais"])

	# Below-grade masonry plinth apron extending -0.375m below grade
	mb.add_box(Vector3(-hw - 0.375, -0.375, -hd - 0.375), Vector3(hw + 0.375, 0.0, hd + 0.375), l_plinth, ROLE_BASEBOARD, tint, 0.52, 0.88)
	# Flush exterior stone threshold apron outside the open grand portal (+Z)
	mb.add_box(Vector3(-portal_w * 0.5 - 1.875, -0.3125, hd), Vector3(portal_w * 0.5 + 1.875, 0.0, hd + 2.25), l_plinth, ROLE_FLOOR, tint, 0.65, 0.94)
	colliders.append({
		"name": "EntryThresholdApron",
		"center": Vector3(0.0, -0.15625, hd + 1.125),
		"size": Vector3(portal_w + 3.75, 0.3125, 2.25),
	})

	if has_sunken_hearth:
		var pit_z0: float = -4.25
		var pit_z1: float = 2.75
		var pit_x0: float = -2.75
		var pit_x1: float = 2.75
		var pit_y: float = -0.375
		mb.add_box(Vector3(-hw, -0.375, -hd), Vector3(hw, 0.0, pit_z0), l_floor, ROLE_FLOOR, tint, 0.72, 0.96, 2)
		colliders.append({"name": "FloorNorth", "center": Vector3(0.0, -0.1875, (-hd + pit_z0) * 0.5), "size": Vector3(W, 0.375, pit_z0 + hd)})
		mb.add_box(Vector3(-hw, -0.375, pit_z1), Vector3(hw, 0.0, hd), l_floor, ROLE_FLOOR, tint, 0.72, 0.96, 2)
		colliders.append({"name": "FloorSouth", "center": Vector3(0.0, -0.1875, (pit_z1 + hd) * 0.5), "size": Vector3(W, 0.375, hd - pit_z1)})
		mb.add_box(Vector3(-hw, -0.375, pit_z0), Vector3(pit_x0, 0.0, pit_z1), l_floor, ROLE_FLOOR, tint, 0.72, 0.96, 2)
		colliders.append({"name": "FloorWest", "center": Vector3((-hw + pit_x0) * 0.5, -0.1875, (pit_z0 + pit_z1) * 0.5), "size": Vector3(pit_x0 + hw, 0.375, pit_z1 - pit_z0)})
		mb.add_box(Vector3(pit_x1, -0.375, pit_z0), Vector3(hw, 0.0, pit_z1), l_floor, ROLE_FLOOR, tint, 0.72, 0.96, 2)
		colliders.append({"name": "FloorEast", "center": Vector3((pit_x1 + hw) * 0.5, -0.1875, (pit_z0 + pit_z1) * 0.5), "size": Vector3(hw - pit_x1, 0.375, pit_z1 - pit_z0)})
		mb.add_box(Vector3(pit_x0, pit_y - 0.25, pit_z0), Vector3(pit_x1, pit_y, pit_z1), l_hearth, ROLE_HEARTH, tint, 0.58, 0.90, 2)
		colliders.append({"name": "SunkenHearthFloor", "center": Vector3(0.0, pit_y - 0.125, (pit_z0 + pit_z1) * 0.5), "size": Vector3(pit_x1 - pit_x0, 0.25, pit_z1 - pit_z0)})
		mb.add_box(Vector3(pit_x0 + 0.125, pit_y, pit_z0 + 1.25), Vector3(pit_x0 + 0.625, pit_y + 0.125, pit_z1 - 1.25), L_FIREBRICK, ROLE_HEARTH, Color(1.45, 0.62, 0.20, 1.0), 0.95, 1.0)
		mb.add_box(Vector3(pit_x1 - 0.625, pit_y, pit_z0 + 1.25), Vector3(pit_x1 - 0.125, pit_y + 0.125, pit_z1 - 1.25), L_FIREBRICK, ROLE_HEARTH, Color(1.45, 0.62, 0.20, 1.0), 0.95, 1.0)
		var step_w: float = 3.5
		mb.add_box(Vector3(-step_w * 0.5, pit_y, pit_z1 - STAIR_TREAD_M), Vector3(step_w * 0.5, -STAIR_RISER_M, pit_z1), l_plinth, ROLE_FLOOR, tint, 0.65, 0.95)
		colliders.append({"name": "SunkenStepSouth", "center": Vector3(0.0, (pit_y - STAIR_RISER_M) * 0.5, pit_z1 - STAIR_TREAD_M * 0.5), "size": Vector3(step_w, STAIR_RISER_M, STAIR_TREAD_M)})
		mb.add_box(Vector3(-step_w * 0.5, pit_y, pit_z0), Vector3(step_w * 0.5, -STAIR_RISER_M, pit_z0 + STAIR_TREAD_M), l_plinth, ROLE_FLOOR, tint, 0.65, 0.95)
		colliders.append({"name": "SunkenStepNorth", "center": Vector3(0.0, (pit_y - STAIR_RISER_M) * 0.5, pit_z0 + STAIR_TREAD_M * 0.5), "size": Vector3(step_w, STAIR_RISER_M, STAIR_TREAD_M)})
	else:
		mb.add_box(Vector3(-hw, -0.375, -hd), Vector3(hw, 0.0, hd), l_floor, ROLE_FLOOR, tint, 0.72, 0.96, 2)
		colliders.append({
			"name": "MainFloorSlab",
			"center": Vector3(0.0, -0.1875, 0.0),
			"size": Vector3(W, 0.375, D),
		})
		var rug_hw: float = minf(2.0, portal_w * 0.44)
		var rug_z0: float = -hd + 5.75
		var rug_z1: float = hd - 1.25
		mb.add_box(Vector3(-rug_hw, 0.0, rug_z0), Vector3(rug_hw, 0.015625, rug_z1), l_rug, ROLE_RUG, tint, 0.88, 0.98, 2)

	if dais_steps > 0:
		var dais_top_y: float = float(dais_steps) * STAIR_RISER_M
		var dais_front_z: float = -hd + 5.25
		var dais_hw: float = minf(aisle_x + 0.5, hw - 2.0)
		mb.add_box(Vector3(-dais_hw, 0.0, -hd + wall_t), Vector3(dais_hw, dais_top_y, dais_front_z), l_dais, ROLE_FLOOR, tint, 0.64, 0.96)
		colliders.append({
			"name": "RearDaisDeck",
			"center": Vector3(0.0, dais_top_y * 0.5, (-hd + wall_t + dais_front_z) * 0.5),
			"size": Vector3(dais_hw * 2.0, dais_top_y, dais_front_z - (-hd + wall_t)),
		})
		for si: int in range(dais_steps - 1):
			var step_h: float = float(dais_steps - 1 - si) * STAIR_RISER_M
			var sz0: float = dais_front_z + float(si) * STAIR_TREAD_M
			var sz1: float = sz0 + STAIR_TREAD_M
			var sw_step: float = dais_hw * 2.0 - float(si) * 0.375
			mb.add_box(Vector3(-sw_step * 0.5, 0.0, sz0), Vector3(sw_step * 0.5, step_h, sz1), l_dais, ROLE_FLOOR, tint, 0.62, 0.96)
			colliders.append({
				"name": "DaisStep_%d" % si,
				"center": Vector3(0.0, step_h * 0.5, (sz0 + sz1) * 0.5),
				"size": Vector3(sw_step, step_h, STAIR_TREAD_M),
			})


## Emits a 5-layer composite X-running wall span (baseboard, wainscot, chair rail, upper wall, crown).
static func _emit_composite_wall_x(
	mb: HallMeshBuilder,
	x0: float, x1: float, y0: float, y1: float,
	z0: float, z1: float,
	interior_is_plus_z: bool,
	layers: Dictionary,
	tint: Color
) -> void:
	if x1 <= x0 + 0.05 or y1 <= y0 + 0.05:
		return
	var l_ext: int = int(layers["exterior"])
	var l_wall: int = int(layers["wall"])
	var l_wainscot: int = int(layers["wainscot"])
	var l_trim: int = int(layers["trim"])
	var z_mid: float = (z0 + z1) * 0.5

	# Outer half of wall (exterior masonry)
	if interior_is_plus_z:
		mb.add_box(Vector3(x0, y0, z0), Vector3(x1, y1, z_mid), l_ext, ROLE_UPPER_WALL, tint, 0.68, 0.96)
	else:
		mb.add_box(Vector3(x0, y0, z_mid), Vector3(x1, y1, z1), l_ext, ROLE_UPPER_WALL, tint, 0.68, 0.96)

	# Inner half of wall with 5 architectural zones
	var iz0: float = z_mid if interior_is_plus_z else z0
	var iz1: float = z1 if interior_is_plus_z else z_mid
	var proud_a: float = 0.0625 if interior_is_plus_z else 0.0
	var proud_b: float = 0.0 if interior_is_plus_z else 0.0625

	# 1. Baseboard (0..0.25m)
	var b0: float = maxf(y0, 0.0)
	var b1: float = minf(y1, 0.25)
	if b1 > b0 + 0.01:
		mb.add_box(Vector3(x0, b0, iz0 - proud_b), Vector3(x1, b1, iz1 + proud_a), l_trim, ROLE_BASEBOARD, tint, 0.48, 0.80)
	# 2. Wainscot / stone dado (0.25..1.50m)
	var w0: float = maxf(y0, 0.25)
	var w1: float = minf(y1, 1.50)
	if w1 > w0 + 0.01:
		mb.add_box(Vector3(x0, w0, iz0 - proud_b * 0.5), Vector3(x1, w1, iz1 + proud_a * 0.5), l_wainscot, ROLE_WAINSCOT, tint, 0.62, 0.88)
	# 3. Chair / dado molding rail (1.50..1.625m)
	var r0: float = maxf(y0, 1.50)
	var r1: float = minf(y1, 1.625)
	if r1 > r0 + 0.01:
		mb.add_box(Vector3(x0, r0, iz0 - proud_b), Vector3(x1, r1, iz1 + proud_a), l_trim, ROLE_BASEBOARD, tint, 0.68, 0.94)
	# 4. Upper wall bay (1.625..y1-0.375)
	var u0: float = maxf(y0, 1.625)
	var u1: float = minf(y1, y1 - 0.375) if y1 > 2.5 else y1
	if u1 > u0 + 0.01:
		mb.add_box(Vector3(x0, u0, iz0), Vector3(x1, u1, iz1), l_wall, ROLE_UPPER_WALL, tint, 0.74, 0.92)
	# 5. Crown cornice (top 0.375m)
	var c0: float = maxf(y0, y1 - 0.375)
	if y1 > 2.5 and y1 > c0 + 0.01:
		mb.add_box(Vector3(x0, c0, iz0 - proud_b), Vector3(x1, y1, iz1 + proud_a), l_trim, ROLE_CROWN, tint, 0.64, 0.90)


## Emits a 5-layer composite Z-running flank wall span.
static func _emit_composite_wall_z(
	mb: HallMeshBuilder,
	z0: float, z1: float, y0: float, y1: float,
	x0: float, x1: float,
	interior_is_plus_x: bool,
	layers: Dictionary,
	tint: Color
) -> void:
	if z1 <= z0 + 0.05 or y1 <= y0 + 0.05:
		return
	var l_ext: int = int(layers["exterior"])
	var l_wall: int = int(layers["wall"])
	var l_wainscot: int = int(layers["wainscot"])
	var l_trim: int = int(layers["trim"])
	var x_mid: float = (x0 + x1) * 0.5

	if interior_is_plus_x:
		mb.add_box(Vector3(x0, y0, z0), Vector3(x_mid, y1, z1), l_ext, ROLE_UPPER_WALL, tint, 0.68, 0.96)
	else:
		mb.add_box(Vector3(x_mid, y0, z0), Vector3(x1, y1, z1), l_ext, ROLE_UPPER_WALL, tint, 0.68, 0.96)

	var ix0: float = x_mid if interior_is_plus_x else x0
	var ix1: float = x1 if interior_is_plus_x else x_mid
	var proud_a: float = 0.0625 if interior_is_plus_x else 0.0
	var proud_b: float = 0.0 if interior_is_plus_x else 0.0625

	mb.add_box(Vector3(ix0 - proud_b, 0.0, z0), Vector3(ix1 + proud_a, 0.25, z1), l_trim, ROLE_BASEBOARD, tint, 0.48, 0.80)
	mb.add_box(Vector3(ix0 - proud_b * 0.5, 0.25, z0), Vector3(ix1 + proud_a * 0.5, 1.50, z1), l_wainscot, ROLE_WAINSCOT, tint, 0.62, 0.88)
	mb.add_box(Vector3(ix0 - proud_b, 1.50, z0), Vector3(ix1 + proud_a, 1.625, z1), l_trim, ROLE_BASEBOARD, tint, 0.68, 0.94)
	mb.add_box(Vector3(ix0, 1.625, z0), Vector3(ix1, y1 - 0.375, z1), l_wall, ROLE_UPPER_WALL, tint, 0.74, 0.92)
	mb.add_box(Vector3(ix0 - proud_b, y1 - 0.375, z0), Vector3(ix1 + proud_a, y1, z1), l_trim, ROLE_CROWN, tint, 0.64, 0.90)


## Emits pitched cathedral roof slopes, vaulted underside ceiling, conservatory glass skylights,
## eaves cornice overhangs, ridge coping, and stepped front/rear gable pediments.
static func _emit_pitched_roof_and_gables(
	mb: HallMeshBuilder,
	W: float, D: float, wall_t: float,
	H_eave: float, H_ridge: float,
	is_conservatory: bool,
	layers: Dictionary,
	tint: Color
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var over_x: float = 0.875
	var over_z: float = 0.75
	var l_ceil: int = int(layers["ceiling"])
	var l_roof: int = int(layers["roof"])
	var l_ext: int = int(layers["exterior"])
	var l_trim: int = int(layers["trim"])
	var l_glass: int = int(layers["glass"])

	# Stepped masonry gable pediments on Front (+Z) and Rear (-Z) walls
	var steps: int = 8
	var dh: float = (H_ridge - H_eave) / float(steps)
	for si: int in range(steps):
		var t0: float = float(si) / float(steps)
		var y0: float = H_eave + float(si) * dh
		var y1: float = y0 + dh
		var gx: float = maxf(0.5, hw * (1.0 - t0))
		mb.add_box(Vector3(-gx, y0, -hd), Vector3(gx, y1, -hd + wall_t), l_ext, ROLE_UPPER_WALL, tint, 0.70, 0.94)
		mb.add_box(Vector3(-gx, y0, hd - wall_t), Vector3(gx, y1, hd), l_ext, ROLE_UPPER_WALL, tint, 0.70, 0.94)

	# Sloped roof slabs (West slope and East slope) + vaulted underside ceiling quads
	var z0: float = -hd - over_z
	var z1: float = hd + over_z
	var roof_t: float = 0.375
	var slope_len: float = Vector2(hw + over_x, H_ridge - H_eave).length()
	var n_west_raw := Vector3(-(H_ridge - H_eave), hw + over_x, 0.0)
	var n_east_raw := Vector3((H_ridge - H_eave), hw + over_x, 0.0)
	var n_west_top: Vector3 = n_west_raw.normalized() if n_west_raw.length_squared() > 1e-10 else Vector3.UP
	var n_east_top: Vector3 = n_east_raw.normalized() if n_east_raw.length_squared() > 1e-10 else Vector3.UP

	var p_w_eave := Vector3(-hw - over_x, H_eave - 0.25, z0)
	var p_ridge_b := Vector3(0.0, H_ridge, z0)
	var p_ridge_f := Vector3(0.0, H_ridge, z1)
	var p_w_eave_f := Vector3(-hw - over_x, H_eave - 0.25, z1)
	var p_e_eave := Vector3(hw + over_x, H_eave - 0.25, z0)
	var p_e_eave_f := Vector3(hw + over_x, H_eave - 0.25, z1)

	var top_layer: int = l_glass if is_conservatory else l_roof
	var top_role: int = ROLE_WINDOW_GLASS if is_conservatory else ROLE_CEILING
	var ceil_layer: int = l_glass if is_conservatory else l_ceil
	var ceil_role: int = ROLE_WINDOW_GLASS if is_conservatory else ROLE_CEILING

	# Exterior top roof slopes
	mb.add_quad(
		p_w_eave + Vector3(0, roof_t, 0), p_ridge_b + Vector3(0, roof_t, 0),
		p_ridge_f + Vector3(0, roof_t, 0), p_w_eave_f + Vector3(0, roof_t, 0),
		n_west_top,
		Vector2(0.0, z0), Vector2(slope_len, z0), Vector2(slope_len, z1), Vector2(0.0, z1),
		top_layer, top_role, tint, tint, tint, tint
	)
	mb.add_quad(
		p_ridge_b + Vector3(0, roof_t, 0), p_e_eave + Vector3(0, roof_t, 0),
		p_e_eave_f + Vector3(0, roof_t, 0), p_ridge_f + Vector3(0, roof_t, 0),
		n_east_top,
		Vector2(0.0, z0), Vector2(slope_len, z0), Vector2(slope_len, z1), Vector2(0.0, z1),
		top_layer, top_role, tint, tint, tint, tint
	)
	# Interior vaulted underside slopes
	var c_eave := Color(tint.r, tint.g, tint.b, 0.76)
	var c_ridge := Color(tint.r, tint.g, tint.b, 0.94)
	mb.add_quad(
		p_w_eave_f, p_ridge_f, p_ridge_b, p_w_eave,
		-n_west_top,
		Vector2(0.0, z1), Vector2(slope_len, z1), Vector2(slope_len, z0), Vector2(0.0, z0),
		ceil_layer, ceil_role, c_eave, c_ridge, c_ridge, c_eave
	)
	mb.add_quad(
		p_ridge_f, p_e_eave_f, p_e_eave, p_ridge_b,
		-n_east_top,
		Vector2(0.0, z1), Vector2(slope_len, z1), Vector2(slope_len, z0), Vector2(0.0, z0),
		ceil_layer, ceil_role, c_ridge, c_eave, c_eave, c_ridge
	)
	# Ridge crest coping & overhanging eaves fascia boards
	mb.add_box(Vector3(-0.375, H_ridge + 0.125, z0), Vector3(0.375, H_ridge + 0.625, z1), l_trim, ROLE_CROWN, tint, 0.72, 0.96)
	mb.add_box(Vector3(-hw - over_x, H_eave - 0.375, z0), Vector3(-hw - over_x + 0.25, H_eave + 0.1875, z1), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
	mb.add_box(Vector3(hw + over_x - 0.25, H_eave - 0.375, z0), Vector3(hw + over_x, H_eave + 0.1875, z1), l_trim, ROLE_CROWN, tint, 0.62, 0.92)


## Resolves the capital-specific cultural architectural style profile for exterior articulation.
static func _get_cultural_style_profile(spec: Dictionary, layers: Dictionary, tint: Color) -> Dictionary:
	var hid: String = str(spec.get("id", ""))
	var arch: String = str(spec.get("archetype", ""))
	var is_cons: bool = bool(spec.get("conservatory_skylight", false))
	var l_plinth: int = int(layers["plinth"])
	var l_trim: int = int(layers["trim"])
	var l_roof: int = int(layers["roof"])

	if hid.begins_with("dc_"):
		return {
			"culture": "dawncrest",
			"arch_style": "round",
			"cupola_style": "sun_dome",
			"l_accent": L_MARBLE_DIAMOND,
			"l_quoin": L_DRESSED_ASHLAR,
			"l_hood": L_MARBLE_DIAMOND,
			"l_mullion": L_CARVED_WALNUT,
			"l_roof_trim": L_TERRACOTTA_TILE,
			"l_finial": L_CAST_IRON,
			"l_banner": L_DAMASK_BROCADE,
			"accent_tint": Color(1.10, 1.05, 0.95, 1.0),
			"quoin_tint": Color(1.12, 1.06, 0.94, 1.0),
			"mullion_tint": Color(0.58, 0.44, 0.32, 1.0),
			"finial_tint": Color(1.18, 0.92, 0.44, 1.0),
			"glass_tint": Color(1.24, 1.02, 0.70, 1.0),
			"banner_col": Color(0.92, 0.22, 0.20, 1.0),
			"banner_trim_col": Color(1.22, 0.96, 0.42, 1.0),
			"lantern_glow": Color(1.32, 1.02, 0.56, 1.0),
			"use_half_timber": false,
			"has_nordic_horns": false,
			"is_conservatory": is_cons,
			"is_forge": false,
			"l_roof_dome": L_TERRACOTTA_TILE,
			"dome_tint": Color(1.08, 0.86, 0.68, 1.0),
		}
	elif hid.begins_with("wb_"):
		return {
			"culture": "whitebirch",
			"arch_style": "pointed_botanical",
			"cupola_style": "conservatory_monitor" if is_cons else "scholar_dome",
			"l_accent": L_DRESSED_ASHLAR,
			"l_quoin": L_MARBLE_DIAMOND,
			"l_hood": L_DRESSED_ASHLAR,
			"l_mullion": L_CARVED_WALNUT,
			"l_roof_trim": L_CARVED_WALNUT,
			"l_finial": L_CAST_IRON,
			"l_banner": L_DAMASK_BROCADE,
			"accent_tint": Color(1.06, 1.08, 1.03, 1.0),
			"quoin_tint": Color(1.08, 1.10, 1.05, 1.0),
			"mullion_tint": Color(0.62, 0.50, 0.40, 1.0),
			"finial_tint": Color(1.05, 1.12, 1.02, 1.0),
			"glass_tint": Color(1.12, 1.12, 0.86, 1.0) if is_cons else Color(1.20, 1.00, 0.72, 1.0),
			"banner_col": Color(0.18, 0.62, 0.36, 1.0),
			"banner_trim_col": Color(1.14, 1.18, 1.14, 1.0),
			"lantern_glow": Color(1.26, 1.08, 0.64, 1.0),
			"use_half_timber": true,
			"has_nordic_horns": false,
			"is_conservatory": is_cons,
			"is_forge": false,
			"l_roof_dome": L_LEADED_GLASS if is_cons else L_SLATE_FLAGSTONE,
			"dome_tint": Color(0.92, 1.08, 0.94, 1.0) if is_cons else Color(0.76, 0.86, 0.80, 1.0),
		}
	elif hid.begins_with("iv_"):
		var is_fg: bool = (arch == "great_forge")
		return {
			"culture": "ironvein",
			"arch_style": "segmented_iron",
			"cupola_style": "twin_forge_louvers",
			"l_accent": L_CAST_IRON,
			"l_quoin": L_STONE_SOCKLE,
			"l_hood": L_CAST_IRON,
			"l_mullion": L_CAST_IRON,
			"l_roof_trim": L_CAST_IRON,
			"l_finial": L_CAST_IRON,
			"l_banner": L_DAMASK_BROCADE,
			"accent_tint": Color(0.84, 0.86, 0.90, 1.0),
			"quoin_tint": Color(0.74, 0.72, 0.76, 1.0),
			"mullion_tint": Color(0.56, 0.58, 0.62, 1.0),
			"finial_tint": Color(1.14, 0.72, 0.42, 1.0),
			"glass_tint": Color(1.34, 0.78, 0.34, 1.0) if is_fg else Color(1.24, 0.90, 0.48, 1.0),
			"banner_col": Color(0.88, 0.24, 0.14, 1.0),
			"banner_trim_col": Color(1.16, 0.76, 0.40, 1.0),
			"lantern_glow": Color(1.38, 0.78, 0.32, 1.0),
			"use_half_timber": false,
			"has_nordic_horns": false,
			"is_conservatory": false,
			"is_forge": is_fg,
			"l_roof_dome": L_CAST_IRON,
			"dome_tint": Color(0.76, 0.78, 0.82, 1.0),
		}
	elif hid.begins_with("fg_"):
		return {
			"culture": "frostgate",
			"arch_style": "nordic_bevel",
			"cupola_style": "hearth_smoke_lantern",
			"l_accent": L_TIMBER_BEAM if arch == "warlord_mead_hall" else L_STONE_SOCKLE,
			"l_quoin": L_STONE_SOCKLE,
			"l_hood": L_TIMBER_BEAM if arch == "warlord_mead_hall" else L_CAST_IRON,
			"l_mullion": L_CAST_IRON,
			"l_roof_trim": L_TIMBER_BEAM,
			"l_finial": L_CAST_IRON,
			"l_banner": L_DAMASK_BROCADE,
			"accent_tint": Color(0.86, 0.80, 0.74, 1.0) if arch == "warlord_mead_hall" else Color(0.90, 0.94, 1.0, 1.0),
			"quoin_tint": Color(0.86, 0.90, 0.96, 1.0),
			"mullion_tint": Color(0.52, 0.54, 0.58, 1.0),
			"finial_tint": Color(1.06, 1.12, 1.20, 1.0),
			"glass_tint": Color(1.28, 0.88, 0.44, 1.0),
			"banner_col": Color(0.24, 0.50, 0.86, 1.0),
			"banner_trim_col": Color(1.14, 1.18, 1.24, 1.0),
			"lantern_glow": Color(1.34, 0.92, 0.44, 1.0),
			"use_half_timber": arch == "warlord_mead_hall",
			"has_nordic_horns": true,
			"is_conservatory": false,
			"is_forge": false,
			"l_roof_dome": L_SLATE_FLAGSTONE,
			"dome_tint": Color(0.76, 0.82, 0.90, 1.0),
		}
	else:
		# Default: Greyharbor (maritime limestone, slate, walnut & antique brass)
		return {
			"culture": "greyharbor",
			"arch_style": "pointed",
			"cupola_style": "belfry_spire",
			"l_accent": l_plinth,
			"l_quoin": L_STONE_SOCKLE,
			"l_hood": L_DRESSED_ASHLAR,
			"l_mullion": L_CAST_IRON,
			"l_roof_trim": l_trim,
			"l_finial": L_CAST_IRON,
			"l_banner": L_DAMASK_BROCADE,
			"accent_tint": tint.lerp(Color(0.92, 0.94, 0.98, 1.0), 0.25),
			"quoin_tint": Color(0.86, 0.89, 0.93, 1.0),
			"mullion_tint": Color(0.54, 0.56, 0.60, 1.0),
			"finial_tint": Color(1.16, 0.92, 0.48, 1.0),
			"glass_tint": Color(1.22, 0.96, 0.64, 1.0),
			"banner_col": Color(0.20, 0.36, 0.72, 1.0),
			"banner_trim_col": Color(1.16, 0.92, 0.48, 1.0),
			"lantern_glow": Color(1.32, 0.98, 0.54, 1.0),
			"use_half_timber": false,
			"has_nordic_horns": false,
			"is_conservatory": is_cons,
			"is_forge": false,
			"l_roof_dome": l_roof,
			"dome_tint": Color(0.76, 0.82, 0.90, 1.0),
		}


## Axis-agnostic exterior wall box emitter (works cleanly on +Z, -Z, +X, -X with zero sign flips).
static func _add_wall_box(
	mb: HallMeshBuilder,
	face_axis: String,
	face_sign: float,
	wall_out: float,
	u0: float, u1: float,
	y0: float, y1: float,
	d0: float, d1: float,
	layer_idx: int, role_id: int,
	tint: Color,
	ao_bot: float = 0.68,
	ao_top: float = 0.94
) -> void:
	var uu0: float = minf(u0, u1)
	var uu1: float = maxf(u0, u1)
	var yy0: float = minf(y0, y1)
	var yy1: float = maxf(y0, y1)
	var na: float = wall_out + face_sign * d0
	var nb: float = wall_out + face_sign * d1
	var nn0: float = minf(na, nb)
	var nn1: float = maxf(na, nb)
	if face_axis == "z":
		mb.add_box(Vector3(uu0, yy0, nn0), Vector3(uu1, yy1, nn1), layer_idx, role_id, tint, ao_bot, ao_top)
	else:
		mb.add_box(Vector3(nn0, yy0, uu0), Vector3(nn1, yy1, uu1), layer_idx, role_id, tint, ao_bot, ao_top)


static func _wall_pt(face_axis: String, face_sign: float, wall_out: float, u: float, y: float, d: float) -> Vector3:
	if face_axis == "z":
		return Vector3(u, y, wall_out + face_sign * d)
	return Vector3(wall_out + face_sign * d, y, u)


## Emits a deeply articulated exterior arched/lancet recessed window proud of `wall_out` so it is
## 100% visible from outside (never buried in masonry or z-fighting!) with projecting corbelled sill,
## moulded jambs, stepped cultural arch voussoir hood + keystone, glowing leaded glass, and dark mullions.
static func _emit_arched_recessed_window(
	mb: HallMeshBuilder,
	face_axis: String,
	face_sign: float,
	wall_out: float,
	u_center: float,
	y0: float,
	y1: float,
	half_w: float,
	style: Dictionary,
	layers: Dictionary,
	tint: Color
) -> void:
	var total_h: float = y1 - y0
	if total_h < 0.9 or half_w < 0.30:
		return
	var arch_style: String = str(style["arch_style"])
	var l_hood: int = int(style["l_hood"])
	var l_mullion: int = int(style["l_mullion"])
	var l_plinth: int = int(layers["plinth"])
	var acc_tint: Color = style["accent_tint"] as Color
	var mul_tint: Color = style["mullion_tint"] as Color
	var glass_tint: Color = style["glass_tint"] as Color
	var reveal_tint := Color(tint.r * 0.62, tint.g * 0.62, tint.b * 0.64, 1.0)

	var arch_ratio: float = 1.02 if arch_style in ["pointed", "pointed_botanical"] else (0.62 if arch_style == "segmented_iron" else 0.78)
	var arch_h: float = clampf(half_w * arch_ratio, 0.36, total_h * 0.40)
	var spring_y: float = y1 - arch_h

	# 1. Glowing leaded diamond-glass pane proud of outer masonry face (d = 0.025..0.068)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w, u_center + half_w, y0, spring_y, 0.025, 0.068, L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)

	# 2. Inner shadowed reveal border + projecting moulded jamb pilasters (y0 .. spring_y)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w - 0.055, u_center - half_w + 0.015, y0, spring_y, 0.04, 0.145, l_plinth, ROLE_BASEBOARD, reveal_tint, 0.36, 0.52)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + half_w - 0.015, u_center + half_w + 0.055, y0, spring_y, 0.04, 0.145, l_plinth, ROLE_BASEBOARD, reveal_tint, 0.36, 0.52)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w - 0.22, u_center - half_w - 0.03, y0, spring_y, -0.04, 0.22, l_hood, ROLE_BEAM, acc_tint, 0.58, 0.90)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + half_w + 0.03, u_center + half_w + 0.22, y0, spring_y, -0.04, 0.22, l_hood, ROLE_BEAM, acc_tint, 0.58, 0.90)
	# Impost capital blocks at arch springline
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w - 0.27, u_center - half_w + 0.02, spring_y - 0.12, spring_y + 0.06, -0.04, 0.27, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + half_w - 0.02, u_center + half_w + 0.27, spring_y - 0.12, spring_y + 0.06, -0.04, 0.27, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)

	# 3. Corbelled projecting sill ledge + sculpted lower sill corbel brackets
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w - 0.30, u_center + half_w + 0.30, y0 - 0.1875, y0 + 0.02, -0.04, 0.29, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.96)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w - 0.18, u_center - half_w + 0.06, y0 - 0.375, y0 - 0.1875, -0.04, 0.21, l_plinth, ROLE_BASEBOARD, acc_tint, 0.48, 0.80)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + half_w - 0.06, u_center + half_w + 0.18, y0 - 0.375, y0 - 0.1875, -0.04, 0.21, l_plinth, ROLE_BASEBOARD, acc_tint, 0.48, 0.80)

	# 4. Stepped sculpted cultural arch head (glowing glass + recessed shadow + projecting voussoirs)
	var arch_steps: int = 5
	for si: int in range(arch_steps):
		var t0: float = float(si) / float(arch_steps)
		var t1: float = float(si + 1) / float(arch_steps)
		var tm: float = (t0 + t1) * 0.5
		var sy0: float = spring_y + t0 * arch_h
		var sy1: float = spring_y + t1 * arch_h
		var wf: float = 1.0
		if arch_style == "round":
			wf = sqrt(maxf(0.05, 1.0 - tm * tm))
		elif arch_style in ["pointed", "pointed_botanical"]:
			wf = pow(maxf(0.05, 1.0 - tm), 0.68)
		elif arch_style == "segmented_iron":
			wf = 1.0 - 0.56 * tm * tm
		else:
			wf = 1.0 - 0.82 * tm
		var gw: float = maxf(0.14, half_w * wf)
		# Arched glass slice
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - gw, u_center + gw, sy0, sy1, 0.025, 0.068, L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
		# Stepped outer arch voussoir blocks flanking the glass slice
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - gw - 0.24, u_center - gw - 0.01, sy0, sy1 + 0.05, -0.04, 0.25, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.94)
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + gw + 0.01, u_center + gw + 0.24, sy0, sy1 + 0.05, -0.04, 0.25, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.94)

	# Arch crown drip hood + proud sculpted Keystone
	var crown_hw: float = maxf(0.32, half_w * 0.44)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - crown_hw, u_center + crown_hw, y1 - 0.02, y1 + 0.16, -0.04, 0.27, l_hood, ROLE_CROWN, acc_tint, 0.64, 0.96)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - 0.15, u_center + 0.15, y1 - 0.08, y1 + 0.28, 0.0, 0.33, l_hood, ROLE_CROWN, acc_tint, 0.68, 0.98)

	# 5. Crisp dark mullions & horizontal transom bars proud of the leaded glass
	if half_w >= 0.92:
		var m_off: float = half_w * 0.34
		var m_top: float = spring_y + arch_h * 0.68
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - m_off - 0.045, u_center - m_off + 0.045, y0, m_top, 0.055, 0.125, l_mullion, ROLE_BEAM, mul_tint, 0.48, 0.80)
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center + m_off - 0.045, u_center + m_off + 0.045, y0, m_top, 0.055, 0.125, l_mullion, ROLE_BEAM, mul_tint, 0.48, 0.80)
	else:
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - 0.045, u_center + 0.045, y0, y1 - 0.04, 0.055, 0.125, l_mullion, ROLE_BEAM, mul_tint, 0.48, 0.80)

	# Arch springline transom bar
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w, u_center + half_w, spring_y - 0.045, spring_y + 0.045, 0.055, 0.125, l_mullion, ROLE_BEAM, mul_tint, 0.50, 0.82)
	# Mid-height horizontal transom for tall windows
	if spring_y - y0 >= 1.45:
		var mid_y: float = lerpf(y0, spring_y, 0.50)
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - half_w, u_center + half_w, mid_y - 0.04, mid_y + 0.04, 0.055, 0.12, l_mullion, ROLE_BEAM, mul_tint, 0.50, 0.82)


## Emits a monumental circular/octagonal Rose / Compass-Rose / Foundry-Wheel Medallion Window
## proudly mounted on the exterior gable face with stepped outer ring, glowing leaded glass,
## inner tracery hub, and 8 crisp radial spokes.
static func _emit_rose_medallion_window(
	mb: HallMeshBuilder,
	face_axis: String,
	face_sign: float,
	wall_out: float,
	u_center: float,
	y_center: float,
	radius: float,
	style: Dictionary
) -> void:
	if radius < 0.70:
		return
	var l_hood: int = int(style["l_hood"])
	var l_mullion: int = int(style["l_mullion"])
	var acc_tint: Color = style["accent_tint"] as Color
	var mul_tint: Color = style["mullion_tint"] as Color
	var fin_tint: Color = style["finial_tint"] as Color
	var glass_tint: Color = style["glass_tint"] as Color

	# Stepped circular glass core proud of gable wall (7 horizontal bands forming a crisp octagon/circle)
	var bands: int = 7
	for bi: int in range(bands):
		var t0: float = -1.0 + 2.0 * float(bi) / float(bands)
		var t1: float = -1.0 + 2.0 * float(bi + 1) / float(bands)
		var tm: float = (t0 + t1) * 0.5
		var by0: float = y_center + t0 * radius
		var by1: float = y_center + t1 * radius
		var gw: float = radius * sqrt(maxf(0.08, 1.0 - tm * tm))
		_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - gw, u_center + gw, by0, by1, 0.03, 0.085, L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)

	# 12-segment sculpted projecting stone/iron outer tracery ring + inner concentric ring
	var segs: int = 12
	var r_outer: float = radius + 0.10
	var r_inner: float = radius * 0.48
	for si: int in range(segs):
		var a0: float = TAU * float(si) / float(segs)
		var a1: float = TAU * float(si + 1) / float(segs)
		var p0: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center + cos(a0) * r_outer, y_center + sin(a0) * r_outer, 0.16)
		var p1: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center + cos(a1) * r_outer, y_center + sin(a1) * r_outer, 0.16)
		mb.add_strut(p0, p1, 0.28, l_hood, ROLE_CROWN, acc_tint, 0.84)

		var q0: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center + cos(a0) * r_inner, y_center + sin(a0) * r_inner, 0.13)
		var q1: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center + cos(a1) * r_inner, y_center + sin(a1) * r_inner, 0.13)
		mb.add_strut(q0, q1, 0.11, l_mullion, ROLE_BEAM, mul_tint, 0.72)

	# 8 crisp radial tracery spokes (cardinal + diagonal compass/rose spokes)
	for ri: int in range(8):
		var ang: float = TAU * float(ri) / 8.0
		var s0: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center, y_center, 0.125)
		var s1: Vector3 = _wall_pt(face_axis, face_sign, wall_out, u_center + cos(ang) * radius, y_center + sin(ang) * radius, 0.125)
		mb.add_strut(s0, s1, 0.10 if (ri % 2 == 0) else 0.08, l_mullion, ROLE_BEAM, mul_tint, 0.68)

	# Central sculpted medallion boss + top & bottom cardinal keystones
	var boss_r: float = maxf(0.20, radius * 0.18)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - boss_r, u_center + boss_r, y_center - boss_r, y_center + boss_r, 0.08, 0.24, int(style["l_finial"]), ROLE_CROWN, fin_tint, 0.72, 0.98)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - 0.22, u_center + 0.22, y_center + radius - 0.04, y_center + radius + 0.34, -0.02, 0.32, l_hood, ROLE_CROWN, acc_tint, 0.70, 0.98)
	_add_wall_box(mb, face_axis, face_sign, wall_out, u_center - 0.22, u_center + 0.22, y_center - radius - 0.30, y_center - radius + 0.04, -0.02, 0.30, l_hood, ROLE_CROWN, acc_tint, 0.64, 0.94)


## Emits the monumental columned entrance portico & sculpted archway on the Front (+Z) facade.
## Strictly keeps [-p_half, +p_half] x [0, portal_h] 100% open for seamless Jolt walkthrough!
static func _emit_columned_entrance_portico(
	mb: HallMeshBuilder,
	hd: float,
	portal_w: float,
	portal_h: float,
	style: Dictionary,
	layers: Dictionary,
	tint: Color
) -> void:
	var p_half: float = portal_w * 0.5
	var l_plinth: int = int(layers["plinth"])
	var l_roof: int = int(layers["roof"])
	var l_accent: int = int(style["l_accent"])
	var l_hood: int = int(style["l_hood"])
	var l_finial: int = int(style["l_finial"])
	var acc_tint: Color = style["accent_tint"] as Color
	var fin_tint: Color = style["finial_tint"] as Color
	var dome_tint: Color = style["dome_tint"] as Color
	var z_port_front: float = hd + 1.375
	var col_z: float = hd + 1.0625

	# 1. Deep stepped portal jamb surrounds attached to the front wall (outside +/- p_half)
	for side: float in [-1.0, 1.0]:
		var j_in: float = side * p_half
		var j_out: float = side * (p_half + 0.625)
		var x0: float = minf(j_in, j_out)
		var x1: float = maxf(j_in, j_out)
		mb.add_box(Vector3(x0, 0.0, hd - 0.04), Vector3(x1, 0.6875, hd + 0.4375), l_plinth, ROLE_BASEBOARD, acc_tint, 0.52, 0.86)
		mb.add_box(Vector3(x0, 0.6875, hd - 0.04), Vector3(x1, portal_h + 0.125, hd + 0.375), l_accent, ROLE_BEAM, acc_tint, 0.60, 0.92)
		mb.add_box(Vector3(x0 - 0.0625, portal_h - 0.1875, hd - 0.04), Vector3(x1 + 0.0625, portal_h + 0.25, hd + 0.50), l_hood, ROLE_CROWN, acc_tint, 0.64, 0.96)

		# 2. Paired freestanding portico columns (inner + outer per side, strictly outside p_half!)
		for col_off: float in [0.4375, 1.25]:
			var cx: float = side * (p_half + col_off)
			# Stepped stone pedestal base seated squarely on EntryThresholdApron
			mb.add_box(Vector3(cx - 0.3125, 0.0, col_z - 0.3125), Vector3(cx + 0.3125, 0.5625, col_z + 0.3125), l_plinth, ROLE_BASEBOARD, acc_tint, 0.50, 0.86)
			mb.add_box(Vector3(cx - 0.25, 0.5625, col_z - 0.25), Vector3(cx + 0.25, 0.78125, col_z + 0.25), l_hood, ROLE_BASEBOARD, acc_tint, 0.58, 0.90)
			# Fluted/chamfered column shaft (cross-layered core for octagonal micro-voxel relief)
			mb.add_box(Vector3(cx - 0.171875, 0.78125, col_z - 0.171875), Vector3(cx + 0.171875, portal_h - 0.125, col_z + 0.171875), l_accent, ROLE_BEAM, acc_tint, 0.60, 0.92)
			mb.add_box(Vector3(cx - 0.203125, 0.875, col_z - 0.109375), Vector3(cx + 0.203125, portal_h - 0.25, col_z + 0.109375), l_accent, ROLE_BEAM, acc_tint, 0.62, 0.94)
			mb.add_box(Vector3(cx - 0.109375, 0.875, col_z - 0.203125), Vector3(cx + 0.109375, portal_h - 0.25, col_z + 0.203125), l_accent, ROLE_BEAM, acc_tint, 0.62, 0.94)
			# Sculpted 2-tier capital corbel
			mb.add_box(Vector3(cx - 0.25, portal_h - 0.125, col_z - 0.25), Vector3(cx + 0.25, portal_h + 0.125, col_z + 0.25), l_hood, ROLE_CROWN, acc_tint, 0.64, 0.94)
			mb.add_box(Vector3(cx - 0.3125, portal_h + 0.125, col_z - 0.3125), Vector3(cx + 0.3125, portal_h + 0.375, col_z + 0.3125), l_hood, ROLE_CROWN, acc_tint, 0.68, 0.96)

		# Side portico return architrave connecting outer portico column back to front facade wall
		var ret_x0: float = minf(side * (p_half + 0.25), side * (p_half + 1.5625))
		var ret_x1: float = maxf(side * (p_half + 0.25), side * (p_half + 1.5625))
		mb.add_box(Vector3(ret_x0, portal_h + 0.25, hd - 0.04), Vector3(ret_x1, portal_h + 0.72, z_port_front), l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)

	# 3. Sculpted Archway Voussoir Ring & Entablature Frieze strictly ABOVE portal_h
	var ent_hw: float = p_half + 1.625
	# Lower architrave soffit beam spanning across all 4 portico columns
	mb.add_box(Vector3(-ent_hw, portal_h + 0.25, hd - 0.04), Vector3(ent_hw, portal_h + 0.625, z_port_front), l_hood, ROLE_CROWN, acc_tint, 0.60, 0.92)
	# Decorative recessed frieze band with rhythmic dentils
	mb.add_box(Vector3(-ent_hw + 0.08, portal_h + 0.625, hd - 0.04), Vector3(ent_hw - 0.08, portal_h + 0.96, z_port_front - 0.06), l_plinth, ROLE_WAINSCOT, tint, 0.56, 0.88)
	var dent_count: int = maxi(8, int(round((ent_hw * 2.0) / 0.52)))
	var dent_step: float = (ent_hw * 2.0 - 0.40) / float(dent_count)
	for di: int in range(dent_count + 1):
		var dx: float = -ent_hw + 0.20 + float(di) * dent_step
		mb.add_box(Vector3(dx - 0.09, portal_h + 0.82, z_port_front - 0.08), Vector3(dx + 0.09, portal_h + 0.98, z_port_front + 0.12), l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)

	# Sculpted voussoir archway trim framing the portal top (strictly y >= portal_h!)
	var v_steps: int = 5
	for vi: int in range(v_steps):
		var t: float = float(vi) / float(v_steps - 1)
		var vx: float = lerpf(p_half + 0.12, 0.26, t)
		var vy: float = portal_h + 0.04 + sin(t * PI * 0.5) * 0.42
		mb.add_box(Vector3(-vx - 0.22, vy, z_port_front - 0.18), Vector3(-vx + 0.14, vy + 0.22, z_port_front + 0.10), l_accent, ROLE_CROWN, acc_tint, 0.66, 0.96)
		mb.add_box(Vector3(vx - 0.14, vy, z_port_front - 0.18), Vector3(vx + 0.22, vy + 0.22, z_port_front + 0.10), l_accent, ROLE_CROWN, acc_tint, 0.66, 0.96)
	# Central portal keystone crest
	mb.add_box(Vector3(-0.24, portal_h + 0.18, z_port_front - 0.12), Vector3(0.24, portal_h + 0.86, z_port_front + 0.18), l_finial, ROLE_CROWN, fin_tint, 0.72, 0.98)

	# Projecting upper portico cornice ledge
	mb.add_box(Vector3(-ent_hw - 0.18, portal_h + 0.96, hd - 0.04), Vector3(ent_hw + 0.18, portal_h + 1.15, z_port_front + 0.16), l_hood, ROLE_CROWN, acc_tint, 0.66, 0.98)

	# 4. Sculpted Triangular Portico Pediment Roof & Recessed Tympanum Relief (y = portal_h + 1.15 .. portal_h + 2.15)
	var ped_y0: float = portal_h + 1.15
	var ped_h: float = 1.00
	var ped_steps: int = 6
	var pdh: float = ped_h / float(ped_steps)
	for pi: int in range(ped_steps):
		var t0: float = float(pi) / float(ped_steps)
		var py0: float = ped_y0 + float(pi) * pdh
		var py1: float = py0 + pdh
		var px: float = maxf(0.32, (ent_hw - 0.06) * (1.0 - t0))
		# Recessed tympanum body
		mb.add_box(Vector3(-px, py0, hd - 0.04), Vector3(px, py1, z_port_front - 0.10), l_plinth, ROLE_UPPER_WALL, tint, 0.64, 0.92)
		# Projecting pitched pediment roof tile course
		mb.add_box(Vector3(-px - 0.16, py0 + 0.04, hd - 0.04), Vector3(px + 0.16, py1 + 0.08, z_port_front + 0.12), l_roof, ROLE_CEILING, dome_tint, 0.68, 0.96)

	# Crisp raking pediment bargeboard moldings
	var p_left := Vector3(-ent_hw - 0.16, ped_y0 + 0.04, z_port_front + 0.12)
	var p_right := Vector3(ent_hw + 0.16, ped_y0 + 0.04, z_port_front + 0.12)
	var p_apex := Vector3(0.0, ped_y0 + ped_h + 0.14, z_port_front + 0.12)
	mb.add_strut(p_left, p_apex, 0.24, l_hood, ROLE_CROWN, acc_tint, 0.86)
	mb.add_strut(p_right, p_apex, 0.24, l_hood, ROLE_CROWN, acc_tint, 0.86)

	# Central tympanum crest emblem + pediment apex acroterion finial
	mb.add_box(Vector3(-0.34, ped_y0 + 0.16, z_port_front - 0.14), Vector3(0.34, ped_y0 + 0.68, z_port_front + 0.06), l_finial, ROLE_CROWN, fin_tint, 0.72, 0.98)
	mb.add_box(Vector3(-0.18, ped_y0 + ped_h + 0.08, z_port_front - 0.06), Vector3(0.18, ped_y0 + ped_h + 0.64, z_port_front + 0.22), l_finial, ROLE_CROWN, fin_tint, 0.74, 0.98)


## Emits continuous stone plinths, mid-height stringcourses, eaves cornices with rhythmic corbels,
## alternating corner quoins (or half-timber frames), and 3-tier weathered stepped buttresses
## crowned with carved pinnacle finials on flanks & rear apse.
static func _emit_stepped_buttresses_and_cornices(
	mb: HallMeshBuilder,
	W: float, D: float, wall_t: float,
	H_eave: float,
	portal_w: float,
	bay_count: int,
	style: Dictionary,
	layers: Dictionary,
	tint: Color
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var p_half: float = portal_w * 0.5
	var l_plinth: int = int(layers["plinth"])
	var l_trim: int = int(layers["trim"])
	var l_accent: int = int(style["l_accent"])
	var l_quoin: int = int(style["l_quoin"])
	var l_hood: int = int(style["l_hood"])
	var l_finial: int = int(style["l_finial"])
	var acc_tint: Color = style["accent_tint"] as Color
	var quoin_tint: Color = style["quoin_tint"] as Color
	var fin_tint: Color = style["finial_tint"] as Color
	var use_half_timber: bool = bool(style["use_half_timber"])
	var is_forge: bool = bool(style["is_forge"]) or str(style["culture"]) == "ironvein"

	var plinth_h: float = 1.125
	var belt_y0: float = 4.28
	var belt_y1: float = 4.56
	var eave_c0: float = H_eave - 0.50

	# 1. Continuous Projecting Exterior Stone Plinth + Chamfered Water-Table Ledge (All 4 Walls)
	# West (-X) & East (+X)
	for sx: float in [-1.0, 1.0]:
		var wx: float = sx * hw
		_add_wall_box(mb, "x", sx, wx, -hd - 0.18, hd + 0.18, -0.375, plinth_h, -0.04, 0.1875, l_plinth, ROLE_BASEBOARD, quoin_tint, 0.48, 0.86)
		_add_wall_box(mb, "x", sx, wx, -hd - 0.22, hd + 0.22, plinth_h - 0.125, plinth_h + 0.08, -0.04, 0.25, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.94)
		# Mid-height stringcourse / belt molding
		_add_wall_box(mb, "x", sx, wx, -hd - 0.14, hd + 0.14, belt_y0, belt_y1, -0.04, 0.16, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
		_add_wall_box(mb, "x", sx, wx, -hd - 0.18, hd + 0.18, belt_y1 - 0.08, belt_y1 + 0.04, -0.04, 0.22, l_hood, ROLE_CROWN, acc_tint, 0.66, 0.96)
		# Eaves cornice frieze + projecting crown
		_add_wall_box(mb, "x", sx, wx, -hd - 0.20, hd + 0.20, eave_c0, H_eave - 0.12, -0.04, 0.18, l_hood, ROLE_CROWN, acc_tint, 0.58, 0.90)
		_add_wall_box(mb, "x", sx, wx, -hd - 0.26, hd + 0.26, H_eave - 0.22, H_eave + 0.04, -0.04, 0.30, l_hood, ROLE_CROWN, acc_tint, 0.64, 0.96)
		# Rhythmic eaves corbel / dentil brackets along West & East
		var corb_n: int = maxi(10, int(round(D / 1.35)))
		var corb_dz: float = (D - 1.2) / float(corb_n)
		for ci: int in range(corb_n + 1):
			var cz: float = -hd + 0.6 + float(ci) * corb_dz
			_add_wall_box(mb, "x", sx, wx, cz - 0.11, cz + 0.11, eave_c0 - 0.18, H_eave - 0.20, 0.04, 0.34, l_trim, ROLE_CROWN, acc_tint, 0.52, 0.88)

	# Rear (-Z) full span
	_add_wall_box(mb, "z", -1.0, -hd, -hw - 0.18, hw + 0.18, -0.375, plinth_h, -0.04, 0.1875, l_plinth, ROLE_BASEBOARD, quoin_tint, 0.48, 0.86)
	_add_wall_box(mb, "z", -1.0, -hd, -hw - 0.22, hw + 0.22, plinth_h - 0.125, plinth_h + 0.08, -0.04, 0.25, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.94)
	_add_wall_box(mb, "z", -1.0, -hd, -hw - 0.14, hw + 0.14, belt_y0, belt_y1, -0.04, 0.16, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
	_add_wall_box(mb, "z", -1.0, -hd, -hw - 0.18, hw + 0.18, belt_y1 - 0.08, belt_y1 + 0.04, -0.04, 0.22, l_hood, ROLE_CROWN, acc_tint, 0.66, 0.96)
	_add_wall_box(mb, "z", -1.0, -hd, -hw - 0.26, hw + 0.26, eave_c0, H_eave + 0.04, -0.04, 0.28, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.96)

	# Front (+Z) flanking spans (stopping cleanly outside portal jambs +/- (p_half + 0.56))
	var f_stop: float = p_half + 0.56
	for side: float in [-1.0, 1.0]:
		var fx0: float = -hw - 0.18 if side < 0.0 else f_stop
		var fx1: float = -f_stop if side < 0.0 else hw + 0.18
		_add_wall_box(mb, "z", 1.0, hd, fx0, fx1, -0.375, plinth_h, -0.04, 0.1875, l_plinth, ROLE_BASEBOARD, quoin_tint, 0.48, 0.86)
		_add_wall_box(mb, "z", 1.0, hd, fx0, fx1, plinth_h - 0.125, plinth_h + 0.08, -0.04, 0.25, l_hood, ROLE_CROWN, acc_tint, 0.60, 0.94)
		# Front stringcourse stops cleanly outside the portico side entablature
		var bx0: float = -hw - 0.14 if side < 0.0 else (p_half + 1.56)
		var bx1: float = -(p_half + 1.56) if side < 0.0 else hw + 0.14
		_add_wall_box(mb, "z", 1.0, hd, bx0, bx1, belt_y0, belt_y1, -0.04, 0.16, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
		_add_wall_box(mb, "z", 1.0, hd, bx0, bx1, belt_y1 - 0.08, belt_y1 + 0.04, -0.04, 0.22, l_hood, ROLE_CROWN, acc_tint, 0.66, 0.96)
	# Front & Rear gable-base cornice + rhythmic dentil corbels spanning full width at H_eave
	_add_wall_box(mb, "z", 1.0, hd, -hw - 0.26, hw + 0.26, eave_c0, H_eave + 0.04, -0.04, 0.28, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.96)
	var f_corb_n: int = maxi(10, int(round(W / 1.25)))
	var f_corb_dx: float = (W - 1.2) / float(f_corb_n)
	for fci: int in range(f_corb_n + 1):
		var fx: float = -hw + 0.6 + float(fci) * f_corb_dx
		_add_wall_box(mb, "z", 1.0, hd, fx - 0.10, fx + 0.10, eave_c0 - 0.18, H_eave - 0.20, 0.04, 0.34, l_trim, ROLE_CROWN, acc_tint, 0.52, 0.88)
		_add_wall_box(mb, "z", -1.0, -hd, fx - 0.10, fx + 0.10, eave_c0 - 0.18, H_eave - 0.20, 0.04, 0.34, l_trim, ROLE_CROWN, acc_tint, 0.52, 0.88)

	# 2. Alternating Corner Masonry Quoins (or Heavy Carved Half-Timber Corner Posts) on All 4 Corners
	var q_courses: int = int(floor((eave_c0 - plinth_h - 0.12) / 0.52))
	for sx: float in [-1.0, 1.0]:
		for sz: float in [-1.0, 1.0]:
			if use_half_timber:
				# Heavy carved walnut/oak structural corner piers + pale stone base cap
				var px0: float = sx * hw - (0.38 if sx > 0.0 else 0.18)
				var px1: float = sx * hw + (0.18 if sx > 0.0 else 0.38)
				var pz0: float = sz * hd - (0.38 if sz > 0.0 else 0.18)
				var pz1: float = sz * hd + (0.18 if sz > 0.0 else 0.38)
				mb.add_box(Vector3(px0, plinth_h, pz0), Vector3(px1, H_eave, pz1), l_trim, ROLE_BEAM, style["mullion_tint"] as Color, 0.56, 0.90)
			else:
				for qi: int in range(q_courses):
					var qy0: float = plinth_h + 0.08 + float(qi) * 0.52
					var qy1: float = qy0 + 0.44
					var long_x: float = 0.82 if (qi % 2 == 0) else 0.48
					var long_z: float = 0.48 if (qi % 2 == 0) else 0.82
					var qx0: float = (sx * hw - long_x) if sx > 0.0 else (sx * hw - 0.14)
					var qx1: float = (sx * hw + 0.14) if sx > 0.0 else (sx * hw + long_x)
					var qz0: float = (sz * hd - long_z) if sz > 0.0 else (sz * hd - 0.14)
					var qz1: float = (sz * hd + 0.14) if sz > 0.0 else (sz * hd + long_z)
					mb.add_box(Vector3(qx0, qy0, qz0), Vector3(qx1, qy1, qz1), l_quoin, ROLE_BEAM, quoin_tint, 0.62, 0.94)

	# 3. 3-Tier Weathered Stepped Flank Buttresses with Carved Pinnacle Finials (<= 0.75m projection!)
	var bay_dz: float = (D - wall_t * 2.0) / float(bay_count)
	for bi: int in range(bay_count + 1):
		var bz: float = -hd + wall_t + float(bi) * bay_dz
		for sx: float in [-1.0, 1.0]:
			var wx: float = sx * hw
			# Tier 1: heavy lower batter base (0..2.75m, proud 0.75m) + sloped weathering cap
			_add_wall_box(mb, "x", sx, wx, bz - 0.44, bz + 0.44, -0.375, 2.75, -0.04, 0.75, l_plinth, ROLE_BEAM, quoin_tint, 0.48, 0.86)
			_add_wall_box(mb, "x", sx, wx, bz - 0.48, bz + 0.48, 2.75, 2.98, -0.04, 0.8125, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
			# Tier 2: mid shaft (2.98..5.75m, proud 0.50m) + set-off cap
			_add_wall_box(mb, "x", sx, wx, bz - 0.34, bz + 0.34, 2.98, 5.75, -0.04, 0.50, l_accent if use_half_timber else l_quoin, ROLE_BEAM, acc_tint if use_half_timber else quoin_tint, 0.54, 0.90)
			_add_wall_box(mb, "x", sx, wx, bz - 0.39, bz + 0.39, 5.75, 5.96, -0.04, 0.5625, l_hood, ROLE_CROWN, acc_tint, 0.64, 0.96)
			# Tier 3: upper pilaster (5.96..H_eave + 0.32m, proud 0.3125m)
			_add_wall_box(mb, "x", sx, wx, bz - 0.25, bz + 0.25, 5.96, H_eave + 0.32, -0.04, 0.3125, l_accent, ROLE_BEAM, acc_tint, 0.60, 0.94)
			# Riveted iron buttress bands on Ironvein
			if is_forge:
				_add_wall_box(mb, "x", sx, wx, bz - 0.48, bz + 0.48, 1.55, 1.80, 0.0, 0.79, L_CAST_IRON, ROLE_BEAM, acc_tint, 0.62, 0.92)
				_add_wall_box(mb, "x", sx, wx, bz - 0.38, bz + 0.38, 4.30, 4.56, 0.0, 0.54, L_CAST_IRON, ROLE_BEAM, acc_tint, 0.64, 0.94)
			# Carved Pinnacle Finial crowning every buttress above eaves (+1.35m!)
			var px_c: float = wx + sx * 0.16
			mb.add_box(Vector3(px_c - 0.26, H_eave + 0.26, bz - 0.26), Vector3(px_c + 0.26, H_eave + 0.56, bz + 0.26), l_hood, ROLE_CROWN, acc_tint, 0.66, 0.96)
			mb.add_box(Vector3(px_c - 0.18, H_eave + 0.56, bz - 0.18), Vector3(px_c + 0.18, H_eave + 1.02, bz + 0.18), l_accent, ROLE_CROWN, acc_tint, 0.70, 0.96)
			mb.add_box(Vector3(px_c - 0.09, H_eave + 1.02, bz - 0.09), Vector3(px_c + 0.09, H_eave + 1.48, bz + 0.09), l_finial, ROLE_CROWN, fin_tint, 0.76, 1.0)

		# Expressive Half-Timber bay framing & diagonal knee braces on Whitebirch & Frostgate Mead Hall
		if use_half_timber and bi < bay_count:
			var z_a: float = bz + 0.28
			var z_b: float = bz + bay_dz - 0.28
			for sx2: float in [-1.0, 1.0]:
				var wx2: float = sx2 * hw
				var tim_col: Color = style["mullion_tint"] as Color
				_add_wall_box(mb, "x", sx2, wx2, z_a, z_b, H_eave - 0.68, H_eave - 0.44, -0.02, 0.14, l_trim, ROLE_BEAM, tim_col, 0.56, 0.88)
				var p_l0: Vector3 = _wall_pt("x", sx2, wx2, z_a, H_eave - 1.45, 0.10)
				var p_l1: Vector3 = _wall_pt("x", sx2, wx2, z_a + 0.75, H_eave - 0.55, 0.10)
				var p_r0: Vector3 = _wall_pt("x", sx2, wx2, z_b, H_eave - 1.45, 0.10)
				var p_r1: Vector3 = _wall_pt("x", sx2, wx2, z_b - 0.75, H_eave - 0.55, 0.10)
				mb.add_strut(p_l0, p_l1, 0.16, l_trim, ROLE_BEAM, tim_col, 0.72)
				mb.add_strut(p_r0, p_r1, 0.16, l_trim, ROLE_BEAM, tim_col, 0.72)

	# 4. Rear Apse (-Z) Stepped Buttresses with Pinnacle Caps flanking the Triple Apse Windows
	var rear_bx: float = 4.95 if W >= 19.5 else 4.55
	for side: float in [-1.0, 1.0]:
		var rx: float = side * rear_bx
		_add_wall_box(mb, "z", -1.0, -hd, rx - 0.40, rx + 0.40, -0.375, 2.75, -0.04, 0.64, l_plinth, ROLE_BEAM, quoin_tint, 0.48, 0.86)
		_add_wall_box(mb, "z", -1.0, -hd, rx - 0.44, rx + 0.44, 2.75, 2.98, -0.04, 0.70, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
		_add_wall_box(mb, "z", -1.0, -hd, rx - 0.30, rx + 0.30, 2.98, 5.75, -0.04, 0.44, l_quoin, ROLE_BEAM, quoin_tint, 0.56, 0.90)
		_add_wall_box(mb, "z", -1.0, -hd, rx - 0.24, rx + 0.24, 5.75, H_eave + 0.32, -0.04, 0.28, l_accent, ROLE_BEAM, acc_tint, 0.62, 0.94)
		var pz_c: float = -hd - 0.14
		mb.add_box(Vector3(rx - 0.22, H_eave + 0.32, pz_c - 0.22), Vector3(rx + 0.22, H_eave + 0.85, pz_c + 0.22), l_hood, ROLE_CROWN, acc_tint, 0.68, 0.96)
		mb.add_box(Vector3(rx - 0.09, H_eave + 0.85, pz_c - 0.09), Vector3(rx + 0.09, H_eave + 1.38, pz_c + 0.09), l_finial, ROLE_CROWN, fin_tint, 0.74, 1.0)


## Emits sculpted gable bargeboards & apex crests, conservatory glass roof framing, rhythmic gabled
## roof dormers on West & East slopes, and iconic culturally parameterized Ridge Cupolas / Lanterns.
static func _emit_roof_dormers_and_cupola(
	mb: HallMeshBuilder,
	W: float, D: float, wall_t: float,
	H_eave: float, H_ridge: float,
	bay_count: int,
	style: Dictionary,
	layers: Dictionary,
	tint: Color
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var over_x: float = 0.875
	var over_z: float = 0.75
	var roof_t: float = 0.375
	var l_roof: int = int(layers["roof"])
	var l_ext: int = int(layers["exterior"])
	var l_trim: int = int(layers["trim"])
	var l_accent: int = int(style["l_accent"])
	var l_hood: int = int(style["l_hood"])
	var l_mullion: int = int(style["l_mullion"])
	var l_finial: int = int(style["l_finial"])
	var l_roof_dome: int = int(style["l_roof_dome"])
	var acc_tint: Color = style["accent_tint"] as Color
	var mul_tint: Color = style["mullion_tint"] as Color
	var fin_tint: Color = style["finial_tint"] as Color
	var dome_tint: Color = style["dome_tint"] as Color
	var glass_tint: Color = style["glass_tint"] as Color
	var cupola_style: String = str(style["cupola_style"])
	var is_cons: bool = bool(style["is_conservatory"])
	var has_horns: bool = bool(style["has_nordic_horns"])
	var use_half_timber: bool = bool(style["use_half_timber"])

	# 1. Sculpted Raking Gable Bargeboards, Parapet Coping & Apex Finials (Front +Z & Rear -Z)
	for sz: float in [-1.0, 1.0]:
		var gz: float = sz * (hd + over_z - 0.14)
		var g_wall_z: float = sz * (hd + 0.14)
		var p_w := Vector3(-hw - over_x, H_eave - 0.10, gz)
		var p_e := Vector3(hw + over_x, H_eave - 0.10, gz)
		var p_top := Vector3(0.0, H_ridge + roof_t + 0.14, gz)
		mb.add_strut(p_w, p_top, 0.34, l_hood, ROLE_CROWN, acc_tint, 0.84)
		mb.add_strut(p_e, p_top, 0.34, l_hood, ROLE_CROWN, acc_tint, 0.84)
		# Inner bargeboard shadow molding seated against the gable masonry
		mb.add_strut(Vector3(-hw, H_eave + 0.06, g_wall_z), Vector3(0.0, H_ridge + 0.06, g_wall_z), 0.24, l_trim, ROLE_BEAM, mul_tint, 0.68)
		mb.add_strut(Vector3(hw, H_eave + 0.06, g_wall_z), Vector3(0.0, H_ridge + 0.06, g_wall_z), 0.24, l_trim, ROLE_BEAM, mul_tint, 0.68)

		# Half-timber or iron gable decorative king-post & diagonal scissor-trusses
		if use_half_timber or has_horns or str(style["culture"]) == "ironvein":
			var tr_z: float = sz * (hd + 0.10)
			mb.add_strut(Vector3(-hw * 0.62, H_eave + 0.15, tr_z), Vector3(-hw * 0.24, lerpf(H_eave, H_ridge, 0.68), tr_z), 0.18, l_trim, ROLE_BEAM, mul_tint, 0.72)
			mb.add_strut(Vector3(hw * 0.62, H_eave + 0.15, tr_z), Vector3(hw * 0.24, lerpf(H_eave, H_ridge, 0.68), tr_z), 0.18, l_trim, ROLE_BEAM, mul_tint, 0.72)

		if has_horns:
			# Crossed Nordic horn-peak bargeboard finials projecting above the gable ridge!
			var dir_w_raw: Vector3 = p_top - p_w
			var dir_e_raw: Vector3 = p_top - p_e
			var dir_w: Vector3 = dir_w_raw.normalized() if dir_w_raw.length_squared() > 1e-10 else Vector3.UP
			var dir_e: Vector3 = dir_e_raw.normalized() if dir_e_raw.length_squared() > 1e-10 else Vector3.UP
			mb.add_strut(p_top - dir_w * 0.25, p_top + dir_w * 1.45, 0.26, l_trim, ROLE_CROWN, acc_tint, 0.86)
			mb.add_strut(p_top - dir_e * 0.25, p_top + dir_e * 1.45, 0.26, l_trim, ROLE_CROWN, acc_tint, 0.86)
			mb.add_box(Vector3(-0.22, H_ridge + 0.25, gz - 0.16), Vector3(0.22, H_ridge + 0.85, gz + 0.16), l_finial, ROLE_CROWN, fin_tint, 0.76, 1.0)
		else:
			# Carved stone/brass/iron gable apex spire finial
			mb.add_box(Vector3(-0.28, H_ridge + 0.20, gz - 0.24), Vector3(0.28, H_ridge + 0.72, gz + 0.24), l_hood, ROLE_CROWN, acc_tint, 0.70, 0.96)
			mb.add_box(Vector3(-0.14, H_ridge + 0.72, gz - 0.14), Vector3(0.14, H_ridge + 1.38, gz + 0.14), l_finial, ROLE_CROWN, fin_tint, 0.74, 0.98)
			mb.add_box(Vector3(-0.06, H_ridge + 1.38, gz - 0.06), Vector3(0.06, H_ridge + 2.05, gz + 0.06), l_finial, ROLE_CROWN, fin_tint, 0.80, 1.0)
			# Small decorative crossbar on civic/cathedral finials
			mb.add_box(Vector3(-0.34, H_ridge + 1.56, gz - 0.06), Vector3(0.34, H_ridge + 1.68, gz + 0.06), l_finial, ROLE_CROWN, fin_tint, 0.80, 1.0)

	# 2. Whitebirch Conservatory Exterior Glazing Ribs & Longitudinal Purlins on the Glass Roof!
	if is_cons:
		var bay_dz_c: float = (D - wall_t * 2.0) / float(bay_count)
		for bi: int in range(bay_count + 1):
			var rz: float = -hd + wall_t + float(bi) * bay_dz_c
			mb.add_strut(Vector3(-hw - over_x, H_eave - 0.25 + roof_t + 0.08, rz), Vector3(0.0, H_ridge + roof_t + 0.08, rz), 0.22, l_trim, ROLE_BEAM, mul_tint, 0.72)
			mb.add_strut(Vector3(hw + over_x, H_eave - 0.25 + roof_t + 0.08, rz), Vector3(0.0, H_ridge + roof_t + 0.08, rz), 0.22, l_trim, ROLE_BEAM, mul_tint, 0.72)
		for frac: float in [0.32, 0.66]:
			var px: float = (hw + over_x) * frac
			var py: float = lerpf(H_ridge, H_eave - 0.25, frac) + roof_t + 0.08
			mb.add_box(Vector3(-px - 0.09, py - 0.09, -hd - over_z), Vector3(-px + 0.09, py + 0.09, hd + over_z), l_trim, ROLE_BEAM, mul_tint, 0.68, 0.92)
			mb.add_box(Vector3(px - 0.09, py - 0.09, -hd - over_z), Vector3(px + 0.09, py + 0.09, hd + over_z), l_trim, ROLE_BEAM, mul_tint, 0.68, 0.92)

	# 3. Rhythmic Gabled Roof Dormers (2-3 per slope on West & East pitched roofs)
	var dormer_zs: Array[float] = []
	if D >= 25.5:
		dormer_zs = [-hd * 0.48, 0.0, hd * 0.48]
	else:
		dormer_zs = [-hd * 0.36, hd * 0.36]

	var dx_front: float = hw * 0.68
	var dx_back: float = hw * 0.16
	var frac_f: float = dx_front / (hw + over_x)
	var y_roof_f: float = lerpf(H_ridge, H_eave - 0.25, frac_f) + roof_t
	var dorm_hw: float = 0.92
	var dorm_h: float = 1.50
	var dorm_ridge_h: float = 0.92

	for dz: float in dormer_zs:
		for sx: float in [-1.0, 1.0]:
			var x_front: float = sx * dx_front
			var x_back: float = sx * dx_back
			var bx0: float = minf(x_front, x_back)
			var bx1: float = maxf(x_front, x_back)
			var dy0: float = y_roof_f - 0.35
			var dy1: float = y_roof_f + dorm_h
			# Dormer cheek body deeply embedded into main roof slope (zero gap!)
			mb.add_box(Vector3(bx0, dy0, dz - dorm_hw), Vector3(bx1, dy1, dz + dorm_hw), l_ext, ROLE_UPPER_WALL, tint, 0.64, 0.92)
			# Dormer front face pilaster trim + recessed glowing mullioned window
			_add_wall_box(mb, "x", sx, x_front, dz - dorm_hw - 0.08, dz + dorm_hw + 0.08, dy0 + 0.30, dy0 + 0.48, -0.02, 0.18, l_hood, ROLE_CROWN, acc_tint, 0.62, 0.94)
			_add_wall_box(mb, "x", sx, x_front, dz - dorm_hw * 0.62, dz + dorm_hw * 0.62, dy0 + 0.48, dy1 - 0.16, 0.02, 0.08, L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			_add_wall_box(mb, "x", sx, x_front, dz - 0.04, dz + 0.04, dy0 + 0.48, dy1 - 0.16, 0.06, 0.13, l_mullion, ROLE_BEAM, mul_tint, 0.50, 0.82)
			_add_wall_box(mb, "x", sx, x_front, dz - dorm_hw * 0.62, dz + dorm_hw * 0.62, lerpf(dy0 + 0.48, dy1 - 0.16, 0.5), lerpf(dy0 + 0.48, dy1 - 0.16, 0.5) + 0.07, 0.06, 0.13, l_mullion, ROLE_BEAM, mul_tint, 0.50, 0.82)
			# Pitched mini-gable roof (or crenellated bastion turret cap on Frostgate!)
			if has_horns:
				# Fortified alpine crenellated dormer parapet + pitched slate cap
				mb.add_box(Vector3(bx0 - 0.12, dy1 - 0.04, dz - dorm_hw - 0.14), Vector3(bx1 + 0.12, dy1 + 0.22, dz + dorm_hw + 0.14), l_hood, ROLE_CROWN, acc_tint, 0.64, 0.94)
				for mz: float in [-dorm_hw, 0.0, dorm_hw]:
					_add_wall_box(mb, "x", sx, x_front, dz + mz - 0.16, dz + mz + 0.16, dy1 + 0.22, dy1 + 0.54, -0.14, 0.14, l_hood, ROLE_CROWN, acc_tint, 0.68, 0.96)
				mb.add_box(Vector3(bx0, dy1 + 0.16, dz - dorm_hw * 0.72), Vector3(bx1, dy1 + 0.64, dz + dorm_hw * 0.72), l_roof, ROLE_CEILING, dome_tint, 0.68, 0.94)
			else:
				var dsteps: int = 4
				var ddh: float = dorm_ridge_h / float(dsteps)
				for dsi: int in range(dsteps):
					var dt: float = float(dsi) / float(dsteps)
					var dsy0: float = dy1 + float(dsi) * ddh
					var dsy1: float = dsy0 + ddh
					var dw: float = maxf(0.18, (dorm_hw + 0.18) * (1.0 - dt))
					mb.add_box(Vector3(bx0 - 0.14, dsy0, dz - dw), Vector3(bx1 + 0.14, dsy1, dz + dw), l_roof, ROLE_CEILING, dome_tint, 0.66, 0.95)
				# Dormer front mini-bargeboards & finial
				var df_x: float = x_front + sx * 0.14
				mb.add_strut(Vector3(df_x, dy1 - 0.04, dz - dorm_hw - 0.16), Vector3(df_x, dy1 + dorm_ridge_h + 0.08, dz), 0.16, l_hood, ROLE_CROWN, acc_tint, 0.84)
				mb.add_strut(Vector3(df_x, dy1 - 0.04, dz + dorm_hw + 0.16), Vector3(df_x, dy1 + dorm_ridge_h + 0.08, dz), 0.16, l_hood, ROLE_CROWN, acc_tint, 0.84)
				mb.add_box(Vector3(df_x - 0.07, dy1 + dorm_ridge_h, dz - 0.07), Vector3(df_x + 0.07, dy1 + dorm_ridge_h + 0.56, dz + 0.07), l_finial, ROLE_CROWN, fin_tint, 0.76, 1.0)

	# 4. Iconic Cultural Ridge Cupola / Belfry Lantern / Conservatory Monitor / Twin Forge Louvers
	var y_cup_base: float = H_ridge - 0.55
	match cupola_style:
		"sun_dome":
			# Dawncrest: Sunlit Octagonal Limestone Drum + 8-Pier Colonnade Lantern + Terracotta Dome + Sun Spire!
			mb.add_box(Vector3(-1.75, y_cup_base, -1.75), Vector3(1.75, H_ridge + 1.05, 1.75), l_accent, ROLE_UPPER_WALL, acc_tint, 0.62, 0.94)
			mb.add_box(Vector3(-1.95, H_ridge + 0.98, -1.95), Vector3(1.95, H_ridge + 1.24, 1.95), l_hood, ROLE_CROWN, acc_tint, 0.68, 0.98)
			# Glowing golden leaded-glass lantern core
			mb.add_box(Vector3(-1.08, H_ridge + 1.24, -1.08), Vector3(1.08, H_ridge + 3.18, 1.08), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			# 8 freestanding colonnade piers around lantern gallery
			for pi: int in range(8):
				var ang: float = TAU * float(pi) / 8.0 + PI * 0.125
				var px: float = cos(ang) * 1.48
				var pz: float = sin(ang) * 1.48
				mb.add_box(Vector3(px - 0.18, H_ridge + 1.24, pz - 0.18), Vector3(px + 0.18, H_ridge + 3.22, pz + 0.18), l_accent, ROLE_BEAM, acc_tint, 0.66, 0.96)
			mb.add_box(Vector3(-1.82, H_ridge + 3.16, -1.82), Vector3(1.82, H_ridge + 3.44, 1.82), l_hood, ROLE_CROWN, acc_tint, 0.70, 0.98)
			# Sweeping 5-tier stepped terracotta & gold sun-dome
			for ti: int in range(5):
				var tf: float = float(ti) / 4.0
				var dr: float = lerpf(1.62, 0.34, tf * tf)
				var dy0: float = H_ridge + 3.44 + float(ti) * 0.34
				mb.add_box(Vector3(-dr, dy0, -dr), Vector3(dr, dy0 + 0.36, dr), l_roof_dome, ROLE_CEILING, dome_tint, 0.70, 0.98)
			# Gilded sun-burst spire finial
			mb.add_box(Vector3(-0.22, H_ridge + 5.10, -0.22), Vector3(0.22, H_ridge + 5.56, 0.22), l_finial, ROLE_CROWN, fin_tint, 0.78, 1.0)
			mb.add_box(Vector3(-0.08, H_ridge + 5.56, -0.08), Vector3(0.08, H_ridge + 6.45, 0.08), l_finial, ROLE_CROWN, fin_tint, 0.82, 1.0)
			mb.add_box(Vector3(-0.42, H_ridge + 5.95, -0.07), Vector3(0.42, H_ridge + 6.08, 0.07), l_finial, ROLE_CROWN, fin_tint, 0.82, 1.0)

		"conservatory_monitor":
			# Whitebirch Conservatory: Full-length Elevated Glass Clerestory Roof Monitor Ridge + Central Botanical Lantern Dome!
			var mon_z0: float = -hd + 3.0
			var mon_z1: float = hd - 3.0
			var mon_hw: float = 1.65
			var mon_y1: float = H_ridge + 1.72
			# Continuous monitor base curb & glowing glass clerestory walls
			mb.add_box(Vector3(-mon_hw, y_cup_base, mon_z0), Vector3(mon_hw, H_ridge + 0.42, mon_z1), l_accent, ROLE_BASEBOARD, acc_tint, 0.62, 0.92)
			mb.add_box(Vector3(-mon_hw + 0.08, H_ridge + 0.42, mon_z0 + 0.08), Vector3(mon_hw - 0.08, mon_y1, mon_z1 - 0.08), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			# Rhythmic dark walnut mullions along the entire monitor length
			var mon_bays: int = maxi(8, int(round((mon_z1 - mon_z0) / 1.65)))
			var mon_dz: float = (mon_z1 - mon_z0) / float(mon_bays)
			for mi: int in range(mon_bays + 1):
				var mz: float = mon_z0 + float(mi) * mon_dz
				mb.add_box(Vector3(-mon_hw - 0.04, H_ridge + 0.38, mz - 0.09), Vector3(-mon_hw + 0.14, mon_y1 + 0.10, mz + 0.09), l_trim, ROLE_BEAM, mul_tint, 0.60, 0.90)
				mb.add_box(Vector3(mon_hw - 0.14, H_ridge + 0.38, mz - 0.09), Vector3(mon_hw + 0.04, mon_y1 + 0.10, mz + 0.09), l_trim, ROLE_BEAM, mul_tint, 0.60, 0.90)
			# Pitched monitor roof (glass + walnut ridge)
			for mri: int in range(4):
				var mt: float = float(mri) / 4.0
				var mrw: float = maxf(0.24, (mon_hw + 0.24) * (1.0 - mt))
				var mry: float = mon_y1 + float(mri) * 0.22
				mb.add_box(Vector3(-mrw, mry, mon_z0 - 0.18), Vector3(mrw, mry + 0.24, mon_z1 + 0.18), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.92, 1.0)
			mb.add_box(Vector3(-0.20, mon_y1 + 0.82, mon_z0 - 0.22), Vector3(0.20, mon_y1 + 1.08, mon_z1 + 0.22), l_trim, ROLE_CROWN, mul_tint, 0.68, 0.94)
			# Central Octagonal Botanical Glass Lantern Dome rising above the monitor!
			var cd_y0: float = mon_y1 + 0.65
			mb.add_box(Vector3(-1.45, cd_y0, -1.45), Vector3(1.45, cd_y0 + 1.45, 1.45), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			for sx_c: float in [-1.42, 1.42]:
				for sz_c: float in [-1.42, 1.42]:
					mb.add_box(Vector3(sx_c - 0.16, cd_y0, sz_c - 0.16), Vector3(sx_c + 0.16, cd_y0 + 1.55, sz_c + 0.16), l_trim, ROLE_BEAM, mul_tint, 0.62, 0.92)
			for di: int in range(4):
				var dr2: float = lerpf(1.55, 0.32, float(di) / 3.0)
				var ddy: float = cd_y0 + 1.50 + float(di) * 0.34
				mb.add_box(Vector3(-dr2, ddy, -dr2), Vector3(dr2, ddy + 0.36, dr2), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.94, 1.0)
			mb.add_box(Vector3(-0.10, cd_y0 + 2.85, -0.10), Vector3(0.10, cd_y0 + 3.85, 0.10), l_finial, ROLE_CROWN, fin_tint, 0.78, 1.0)

		"scholar_dome":
			# Whitebirch Library: Pale Stone & Carved Walnut Scholar's Observatory Lantern Cupola
			mb.add_box(Vector3(-1.65, y_cup_base, -1.65), Vector3(1.65, H_ridge + 1.00, 1.65), l_accent, ROLE_UPPER_WALL, acc_tint, 0.62, 0.94)
			mb.add_box(Vector3(-1.82, H_ridge + 0.94, -1.82), Vector3(1.82, H_ridge + 1.18, 1.82), l_hood, ROLE_CROWN, acc_tint, 0.68, 0.96)
			mb.add_box(Vector3(-1.12, H_ridge + 1.18, -1.12), Vector3(1.12, H_ridge + 3.12, 1.12), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			for pi: int in range(8):
				var ang: float = TAU * float(pi) / 8.0 + PI * 0.125
				var px: float = cos(ang) * 1.40
				var pz: float = sin(ang) * 1.40
				mb.add_box(Vector3(px - 0.15, H_ridge + 1.18, pz - 0.15), Vector3(px + 0.15, H_ridge + 3.18, pz + 0.15), l_trim, ROLE_BEAM, mul_tint, 0.62, 0.92)
			for si: int in range(5):
				var dr3: float = lerpf(1.75, 0.24, float(si) / 4.0)
				var sdy: float = H_ridge + 3.16 + float(si) * 0.36
				mb.add_box(Vector3(-dr3, sdy, -dr3), Vector3(dr3, sdy + 0.38, dr3), l_roof_dome, ROLE_CEILING, dome_tint, 0.68, 0.95)
			mb.add_box(Vector3(-0.09, H_ridge + 4.95, -0.09), Vector3(0.09, H_ridge + 5.90, 0.09), l_finial, ROLE_CROWN, fin_tint, 0.80, 1.0)

		"twin_forge_louvers":
			# Ironvein: TWIN Industrial Smoke-Lantern Louver Cupolas + Raised Iron Ridge Monitor Spine!
			var stack_off: float = hd * 0.34
			# Raised riveted iron monitor spine connecting the twin smoke-lantern towers
			mb.add_box(Vector3(-0.78, y_cup_base + 0.20, -stack_off), Vector3(0.78, H_ridge + 1.15, stack_off), L_CAST_IRON, ROLE_BEAM, acc_tint, 0.60, 0.92)
			mb.add_box(Vector3(-0.84, H_ridge + 0.65, -stack_off + 1.4), Vector3(0.84, H_ridge + 1.05, stack_off - 1.4), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			for sz_s: float in [-stack_off, stack_off]:
				# Battered basalt & riveted iron chimney base drum
				mb.add_box(Vector3(-1.55, y_cup_base, sz_s - 1.55), Vector3(1.55, H_ridge + 1.10, sz_s + 1.55), L_STONE_SOCKLE, ROLE_UPPER_WALL, style["quoin_tint"] as Color, 0.56, 0.88)
				mb.add_box(Vector3(-1.72, H_ridge + 1.02, sz_s - 1.72), Vector3(1.72, H_ridge + 1.32, sz_s + 1.72), L_CAST_IRON, ROLE_CROWN, acc_tint, 0.64, 0.94)
				# Fiery ember-amber louver lantern chamber
				mb.add_box(Vector3(-1.08, H_ridge + 1.32, sz_s - 1.08), Vector3(1.08, H_ridge + 3.05, sz_s + 1.08), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
				# 4 heavy riveted cast-iron corner stanchions + horizontal louver slats
				for sx_f: float in [-1.22, 1.22]:
					for sz_f: float in [-1.22, 1.22]:
						mb.add_box(Vector3(sx_f - 0.20, H_ridge + 1.28, sz_s + sz_f - 0.20), Vector3(sx_f + 0.20, H_ridge + 3.15, sz_s + sz_f + 0.20), L_CAST_IRON, ROLE_BEAM, acc_tint, 0.60, 0.92)
				for lv_y: float in [1.72, 2.18, 2.64]:
					mb.add_box(Vector3(-1.26, H_ridge + lv_y, sz_s - 1.26), Vector3(1.26, H_ridge + lv_y + 0.14, sz_s + 1.26), L_CAST_IRON, ROLE_CROWN, mul_tint, 0.58, 0.90)
				# Wide overhanging riveted iron rain hood + tall smoke-cap stack
				mb.add_box(Vector3(-1.82, H_ridge + 3.08, sz_s - 1.82), Vector3(1.82, H_ridge + 3.42, sz_s + 1.82), L_CAST_IRON, ROLE_CROWN, acc_tint, 0.66, 0.96)
				mb.add_box(Vector3(-1.18, H_ridge + 3.42, sz_s - 1.18), Vector3(1.18, H_ridge + 4.18, sz_s + 1.18), L_CAST_IRON, ROLE_CROWN, dome_tint, 0.68, 0.96)
				mb.add_box(Vector3(-0.62, H_ridge + 4.18, sz_s - 0.62), Vector3(0.62, H_ridge + 4.88, sz_s + 0.62), L_CAST_IRON, ROLE_CROWN, fin_tint, 0.72, 0.98)

		"hearth_smoke_lantern":
			# Frostgate: Steep Nordic Stave-Hall Hearth-Smoke Lantern Tower with Tiered Slate Roof & Crossed Horns!
			mb.add_box(Vector3(-1.55, y_cup_base, -1.95), Vector3(1.55, H_ridge + 0.95, 1.95), L_ROUGH_STONE, ROLE_UPPER_WALL, style["quoin_tint"] as Color, 0.58, 0.90)
			mb.add_box(Vector3(-1.78, H_ridge + 0.88, -2.18), Vector3(1.78, H_ridge + 1.18, 2.18), l_trim, ROLE_CROWN, acc_tint, 0.64, 0.94)
			mb.add_box(Vector3(-1.10, H_ridge + 1.18, -1.48), Vector3(1.10, H_ridge + 2.88, 1.48), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			# Heavy battered timber corner posts + center mullions
			for sx_h: float in [-1.25, 0.0, 1.25]:
				for sz_h: float in [-1.62, 1.62]:
					mb.add_box(Vector3(sx_h - 0.16, H_ridge + 1.12, sz_h - 0.16), Vector3(sx_h + 0.16, H_ridge + 2.98, sz_h + 0.16), l_trim, ROLE_BEAM, mul_tint, 0.58, 0.90)
			# Steep 5-tier overhanging alpine slate pitched roof on the smoke-lantern
			for si: int in range(5):
				var st: float = float(si) / 4.0
				var rw: float = lerpf(1.92, 0.26, st)
				var rl: float = lerpf(2.35, 1.55, st)
				var sy: float = H_ridge + 2.92 + float(si) * 0.34
				mb.add_box(Vector3(-rw, sy, -rl), Vector3(rw, sy + 0.36, rl), l_roof_dome, ROLE_CEILING, dome_tint, 0.66, 0.95)
			# Crossed Nordic iron-tipped smoke-lantern ridge horns
			for sz_n: float in [-1.55, 1.55]:
				mb.add_strut(Vector3(-0.60, H_ridge + 4.35, sz_n), Vector3(0.55, H_ridge + 5.25, sz_n), 0.16, l_finial, ROLE_CROWN, fin_tint, 0.82)
				mb.add_strut(Vector3(0.60, H_ridge + 4.35, sz_n), Vector3(-0.55, H_ridge + 5.25, sz_n), 0.16, l_finial, ROLE_CROWN, fin_tint, 0.82)

		_:
			# Greyharbor: Steep Slate-Roofed Harbor Belfry Lantern Cupola with Corner Pinnacles & Brass Weathervane!
			mb.add_box(Vector3(-1.60, y_cup_base, -1.60), Vector3(1.60, H_ridge + 1.10, 1.60), l_accent, ROLE_UPPER_WALL, acc_tint, 0.60, 0.92)
			mb.add_box(Vector3(-1.82, H_ridge + 1.02, -1.82), Vector3(1.82, H_ridge + 1.28, 1.82), l_hood, ROLE_CROWN, acc_tint, 0.66, 0.96)
			# Glowing tall belfry lantern gallery
			mb.add_box(Vector3(-1.05, H_ridge + 1.28, -1.05), Vector3(1.05, H_ridge + 3.30, 1.05), L_LEADED_GLASS, ROLE_WINDOW_GLASS, glass_tint, 0.96, 1.0)
			# 4 stone corner belfry piers + corner mini-pinnacles + dark cross mullions
			for sx_b: float in [-1.22, 1.22]:
				for sz_b: float in [-1.22, 1.22]:
					mb.add_box(Vector3(sx_b - 0.22, H_ridge + 1.24, sz_b - 0.22), Vector3(sx_b + 0.22, H_ridge + 3.45, sz_b + 0.22), l_accent, ROLE_BEAM, acc_tint, 0.62, 0.94)
					mb.add_box(Vector3(sx_b - 0.10, H_ridge + 3.45, sz_b - 0.10), Vector3(sx_b + 0.10, H_ridge + 4.18, sz_b + 0.10), l_finial, ROLE_CROWN, fin_tint, 0.74, 0.98)
			# Steep 6-tier maritime slate pyramidal spire
			for si: int in range(6):
				var dr_s: float = lerpf(1.68, 0.18, float(si) / 5.0)
				var ssy: float = H_ridge + 3.32 + float(si) * 0.36
				mb.add_box(Vector3(-dr_s, ssy, -dr_s), Vector3(dr_s, ssy + 0.38, dr_s), l_roof_dome, ROLE_CEILING, dome_tint, 0.66, 0.96)
			# Brass maritime weathervane mast & cross-arm
			mb.add_box(Vector3(-0.07, H_ridge + 5.42, -0.07), Vector3(0.07, H_ridge + 6.45, 0.07), l_finial, ROLE_CROWN, fin_tint, 0.80, 1.0)
			mb.add_box(Vector3(-0.52, H_ridge + 5.95, -0.05), Vector3(0.52, H_ridge + 6.08, 0.05), l_finial, ROLE_CROWN, fin_tint, 0.80, 1.0)


## Emits paired anchored cultural heraldic banners flanking the portico AND forged-iron glowing
## exterior entry lanterns mounted directly onto the portico columns & portal piers (ZERO floating!).
static func _emit_cultural_banners_and_lanterns(
	mb: HallMeshBuilder,
	W: float,
	hd: float,
	portal_w: float,
	portal_h: float,
	banner_x: float,
	banner_hw: float,
	style: Dictionary
) -> void:
	var p_half: float = portal_w * 0.5
	var l_banner: int = int(style["l_banner"])
	var b_col: Color = style["banner_col"] as Color
	var b_trim: Color = style["banner_trim_col"] as Color
	var fin_tint: Color = style["finial_tint"] as Color
	var lan_glow: Color = style["lantern_glow"] as Color
	var iron_tint := Color(0.56, 0.58, 0.62, 1.0)

	# 1. Paired Anchored Cultural Heraldic Banners on the Front (+Z) Facade Piers
	var bar_y: float = minf(portal_h + 0.55, 5.65)
	var ban_y0: float = 2.15
	for side: float in [-1.0, 1.0]:
		var bx: float = side * banner_x
		# Two forged-iron wall mounting plates + bracket arms anchored directly into wall masonry!
		for off_x: float in [-banner_hw * 0.72, banner_hw * 0.72]:
			mb.add_box(Vector3(bx + off_x - 0.07, bar_y - 0.12, hd - 0.04), Vector3(bx + off_x + 0.07, bar_y + 0.14, hd + 0.08), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.56, 0.88)
			mb.add_box(Vector3(bx + off_x - 0.045, bar_y - 0.045, hd + 0.02), Vector3(bx + off_x + 0.045, bar_y + 0.045, hd + 0.26), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.60, 0.90)
		# Horizontal forged-iron banner crossbar with gilded end-caps
		mb.add_box(Vector3(bx - banner_hw - 0.14, bar_y - 0.055, hd + 0.18), Vector3(bx + banner_hw + 0.14, bar_y + 0.055, hd + 0.28), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.64, 0.94)
		mb.add_box(Vector3(bx - banner_hw - 0.24, bar_y - 0.09, hd + 0.16), Vector3(bx - banner_hw - 0.12, bar_y + 0.09, hd + 0.30), L_CAST_IRON, ROLE_CROWN, fin_tint, 0.74, 0.98)
		mb.add_box(Vector3(bx + banner_hw + 0.12, bar_y - 0.09, hd + 0.16), Vector3(bx + banner_hw + 0.24, bar_y + 0.09, hd + 0.30), L_CAST_IRON, ROLE_CROWN, fin_tint, 0.74, 0.98)
		# Main woven heraldic banner body
		mb.add_box(Vector3(bx - banner_hw, ban_y0 + 0.45, hd + 0.17), Vector3(bx + banner_hw, bar_y - 0.04, hd + 0.24), l_banner, ROLE_RUG, b_col, 0.76, 0.98)
		# Contrasting cultural side & top trim borders
		mb.add_box(Vector3(bx - banner_hw, ban_y0 + 0.45, hd + 0.19), Vector3(bx - banner_hw + 0.09, bar_y - 0.04, hd + 0.255), l_banner, ROLE_RUG, b_trim, 0.84, 1.0)
		mb.add_box(Vector3(bx + banner_hw - 0.09, ban_y0 + 0.45, hd + 0.19), Vector3(bx + banner_hw, bar_y - 0.04, hd + 0.255), l_banner, ROLE_RUG, b_trim, 0.84, 1.0)
		mb.add_box(Vector3(bx - banner_hw, bar_y - 0.22, hd + 0.19), Vector3(bx + banner_hw, bar_y - 0.04, hd + 0.255), l_banner, ROLE_RUG, b_trim, 0.84, 1.0)
		# Central heraldic diamond/crest emblem inlay
		var mid_by: float = lerpf(ban_y0 + 0.60, bar_y - 0.22, 0.54)
		var em_w: float = banner_hw * 0.48
		mb.add_box(Vector3(bx - em_w, mid_by - em_w, hd + 0.22), Vector3(bx + em_w, mid_by + em_w, hd + 0.27), l_banner, ROLE_RUG, b_trim, 0.88, 1.0)
		mb.add_box(Vector3(bx - em_w * 0.55, mid_by - em_w * 1.45, hd + 0.22), Vector3(bx + em_w * 0.55, mid_by + em_w * 1.45, hd + 0.27), l_banner, ROLE_RUG, b_trim, 0.88, 1.0)
		# Swallowtail / tapered twin bottom pennant points
		var tail_w: float = banner_hw * 0.42
		mb.add_box(Vector3(bx - banner_hw, ban_y0 + 0.18, hd + 0.17), Vector3(bx - banner_hw + tail_w * 1.15, ban_y0 + 0.46, hd + 0.24), l_banner, ROLE_RUG, b_col, 0.72, 0.94)
		mb.add_box(Vector3(bx + banner_hw - tail_w * 1.15, ban_y0 + 0.18, hd + 0.17), Vector3(bx + banner_hw, ban_y0 + 0.46, hd + 0.24), l_banner, ROLE_RUG, b_col, 0.72, 0.94)
		mb.add_box(Vector3(bx - banner_hw + 0.04, ban_y0, hd + 0.18), Vector3(bx - banner_hw + tail_w * 0.65, ban_y0 + 0.20, hd + 0.25), l_banner, ROLE_RUG, b_trim, 0.78, 0.98)
		mb.add_box(Vector3(bx + banner_hw - tail_w * 0.65, ban_y0, hd + 0.18), Vector3(bx + banner_hw - 0.04, ban_y0 + 0.20, hd + 0.25), l_banner, ROLE_RUG, b_trim, 0.78, 0.98)

	# 2. Forged-Iron Glowing Exterior Entry Wall Lanterns mounted on the Portico Columns
	var col_z: float = hd + 1.0625
	var lan_y: float = 3.15
	for side: float in [-1.0, 1.0]:
		for col_off: float in [0.4375, 1.25]:
			var lx: float = side * (p_half + col_off)
			var lz_mount: float = col_z + 0.18
			var lz_cen: float = col_z + 0.48
			# Cast-iron backplate anchored into the front of the portico column
			mb.add_box(Vector3(lx - 0.09, lan_y - 0.16, lz_mount - 0.04), Vector3(lx + 0.09, lan_y + 0.34, lz_mount + 0.06), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.56, 0.88)
			# Horizontal arm + diagonal brace supporting lantern hood
			mb.add_box(Vector3(lx - 0.04, lan_y + 0.22, lz_mount), Vector3(lx + 0.04, lan_y + 0.30, lz_cen + 0.05), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.60, 0.90)
			mb.add_strut(Vector3(lx, lan_y - 0.06, lz_mount + 0.02), Vector3(lx, lan_y + 0.24, lz_cen - 0.04), 0.06, L_CAST_IRON, ROLE_BEAM, iron_tint, 0.66)
			# Lantern top hood + spirelet + bottom iron finial
			mb.add_box(Vector3(lx - 0.17, lan_y + 0.12, lz_cen - 0.17), Vector3(lx + 0.17, lan_y + 0.22, lz_cen + 0.17), L_CAST_IRON, ROLE_CROWN, iron_tint, 0.64, 0.94)
			mb.add_box(Vector3(lx - 0.10, lan_y + 0.22, lz_cen - 0.10), Vector3(lx + 0.10, lan_y + 0.34, lz_cen + 0.10), L_CAST_IRON, ROLE_CROWN, fin_tint, 0.72, 0.98)
			mb.add_box(Vector3(lx - 0.15, lan_y - 0.34, lz_cen - 0.15), Vector3(lx + 0.15, lan_y - 0.26, lz_cen + 0.15), L_CAST_IRON, ROLE_CROWN, iron_tint, 0.60, 0.90)
			mb.add_box(Vector3(lx - 0.05, lan_y - 0.48, lz_cen - 0.05), Vector3(lx + 0.05, lan_y - 0.34, lz_cen + 0.05), L_CAST_IRON, ROLE_CROWN, fin_tint, 0.68, 0.94)
			# Glowing warm amber leaded-glass lantern core + 4 iron corner cage bars
			mb.add_box(Vector3(lx - 0.115, lan_y - 0.26, lz_cen - 0.115), Vector3(lx + 0.115, lan_y + 0.12, lz_cen + 0.115), L_LEADED_GLASS, ROLE_WINDOW_GLASS, lan_glow, 0.98, 1.0)
			for cx_b: float in [-0.13, 0.13]:
				for cz_b: float in [-0.13, 0.13]:
					mb.add_box(Vector3(lx + cx_b - 0.022, lan_y - 0.28, lz_cen + cz_b - 0.022), Vector3(lx + cx_b + 0.022, lan_y + 0.14, lz_cen + cz_b + 0.022), L_CAST_IRON, ROLE_BEAM, iron_tint, 0.54, 0.86)


## Master orchestrator for all monumental exterior facade architecture across all 10 flagship halls.
## Keeps 100% of geometry inside the single unified `HallMeshBuilder` (<= 2 shell draw calls!).
static func _emit_monumental_exterior_facades(
	mb: HallMeshBuilder,
	W: float, D: float, wall_t: float,
	H_eave: float, H_ridge: float,
	portal_w: float, portal_h: float,
	bay_count: int,
	is_conservatory: bool,
	spec: Dictionary,
	layers: Dictionary,
	tint: Color
) -> void:
	var hw: float = W * 0.5
	var hd: float = D * 0.5
	var p_half: float = portal_w * 0.5
	var style: Dictionary = _get_cultural_style_profile(spec, layers, tint)

	# 1. Stepped buttresses, plinths, stringcourses, eaves cornices & corner quoins / half-timber
	_emit_stepped_buttresses_and_cornices(mb, W, D, wall_t, H_eave, portal_w, bay_count, style, layers, tint)

	# 2. Monumental columned entrance portico & sculpted pediment (+Z, strictly clear of portal!)
	_emit_columned_entrance_portico(mb, hd, portal_w, portal_h, style, layers, tint)

	# 3. Front (+Z) 2-Story Flanking Arched Windows & Grand Exterior Gable Rose Medallion Window
	var portico_outer_x: float = p_half + 1.62
	var corner_inner_x: float = hw - 0.72
	var win_cx: float = (portico_outer_x + corner_inner_x) * 0.5 + 0.34
	var front_win_hw: float = 1.22 if is_conservatory else clampf((corner_inner_x - portico_outer_x) * 0.21, 0.88, 1.08)
	var upper_y1: float = minf(H_eave - 0.76, 7.35)
	for side: float in [-1.0, 1.0]:
		# Ground-floor tall arched window (between plinth & stringcourse)
		_emit_arched_recessed_window(mb, "z", 1.0, hd, side * win_cx, 1.56, 3.98, front_win_hw, style, layers, tint)
		# Upper gallery tall arched/lancet window (between stringcourse & eaves cornice)
		if upper_y1 > 5.75:
			_emit_arched_recessed_window(mb, "z", 1.0, hd, side * win_cx, 4.86, upper_y1, front_win_hw * 0.94, style, layers, tint)

	# Front Exterior Rose / Compass / Foundry-Wheel Medallion Window prominently mounted above the portico pediment!
	var ped_top_y: float = portal_h + 2.20
	var gable_top_y: float = H_ridge - 0.95
	var rose_cy: float = clampf((maxf(H_eave, ped_top_y + 0.30) + gable_top_y) * 0.5, ped_top_y + 1.35, gable_top_y - 1.35)
	var rose_r_vert: float = minf(rose_cy - ped_top_y - 0.25, gable_top_y - rose_cy)
	var rose_r: float = clampf(rose_r_vert, 1.15, 1.80)
	var slope_frac_top: float = clampf((H_ridge - (rose_cy + rose_r)) / maxf(0.5, H_ridge - H_eave), 0.12, 1.0)
	var max_r_gable: float = hw * slope_frac_top - 0.55
	rose_r = minf(rose_r, maxf(1.05, max_r_gable))
	_emit_rose_medallion_window(mb, "z", 1.0, hd, 0.0, rose_cy, rose_r, style)

	# 4. West (-X) and East (+X) Flank Exterior 2-Tier Arched / Lancet Windows (Every Single Bay!)
	var bay_dz: float = (D - wall_t * 2.0) / float(bay_count)
	var flank_hw_up: float = minf(1.36 if is_conservatory else 0.96, bay_dz * (0.37 if is_conservatory else 0.31))
	var flank_hw_lo: float = minf(1.36 if is_conservatory else 0.86, bay_dz * (0.37 if is_conservatory else 0.28))
	var flank_up_y1: float = H_eave - 0.82
	for bi: int in range(bay_count):
		var mid_z: float = -hd + wall_t + (float(bi) + 0.5) * bay_dz
		for sx: float in [-1.0, 1.0]:
			var wx: float = sx * hw
			# Lower aisle arched window (y = 1.56..3.96)
			_emit_arched_recessed_window(mb, "x", sx, wx, mid_z, 1.56, 3.96, flank_hw_lo, style, layers, tint)
			# Upper clerestory arched window (y = 4.86..H_eave - 0.82)
			if flank_up_y1 > 5.70:
				_emit_arched_recessed_window(mb, "x", sx, wx, mid_z, 4.86, flank_up_y1, flank_hw_up, style, layers, tint)

	# 5. Rear Apse (-Z) Monumental Triple Lancet Windows, Outer Bay Windows & Rear Gable Medallion
	var rear_win_y1: float = minf(H_eave - 0.78, 7.35)
	var rear_side_x: float = 3.10 if W >= 19.5 else 2.85
	_emit_arched_recessed_window(mb, "z", -1.0, -hd, 0.0, 2.55, rear_win_y1, 1.02 if is_conservatory else 0.92, style, layers, tint)
	for side: float in [-1.0, 1.0]:
		_emit_arched_recessed_window(mb, "z", -1.0, -hd, side * rear_side_x, 2.95, rear_win_y1 - 0.28, 0.84 if is_conservatory else 0.74, style, layers, tint)
		var outer_rx: float = hw - 2.35
		_emit_arched_recessed_window(mb, "z", -1.0, -hd, side * outer_rx, 1.56, 3.96, 0.84 if is_conservatory else 0.76, style, layers, tint)
		if flank_up_y1 > 5.75:
			_emit_arched_recessed_window(mb, "z", -1.0, -hd, side * outer_rx, 4.86, flank_up_y1, 0.84 if is_conservatory else 0.74, style, layers, tint)
	# Rear gable medallion window
	var rear_rose_cy: float = lerpf(H_eave, H_ridge, 0.44)
	var rear_rose_r: float = clampf((H_ridge - H_eave) * 0.27, 1.05, 1.50)
	_emit_rose_medallion_window(mb, "z", -1.0, -hd, 0.0, rear_rose_cy, rear_rose_r, style)

	# 6. Roof Bargeboards, Conservatory Glazing Ribs, Gabled Dormers & Cultural Ridge Cupola
	_emit_roof_dormers_and_cupola(mb, W, D, wall_t, H_eave, H_ridge, bay_count, style, layers, tint)

	# 7. Anchored Cultural Heraldic Banners & Forged-Iron Glowing Exterior Entry Lanterns
	var win_inner_edge: float = win_cx - front_win_hw - 0.30
	var banner_x: float = (portico_outer_x + win_inner_edge) * 0.5
	var banner_hw: float = clampf((win_inner_edge - portico_outer_x) * 0.36, 0.32, 0.46)
	_emit_cultural_banners_and_lanterns(mb, W, hd, portal_w, portal_h, banner_x, banner_hw, style)


## Builds lightweight additive volumetric sunbeam shafts (no GPU particle system).
static func _build_sunbeam_mesh(sunbeam_specs: Array[Dictionary], sky_col: Color) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for sb: Dictionary in sunbeam_specs:
		var orig: Vector3 = sb["origin"] as Vector3
		var dir_raw: Vector3 = sb["dir"] as Vector3
		if dir_raw.length_squared() <= 1e-8:
			continue
		var dir: Vector3 = dir_raw.normalized()
		var tang_raw: Vector3 = sb["tangent"] as Vector3
		var tang: Vector3 = tang_raw.normalized() if tang_raw.length_squared() > 1e-8 else Vector3.RIGHT
		var w: float = float(sb.get("width", 1.8)) * 0.45
		var shaft_len: float = 6.8
		var p_end: Vector3 = orig + dir * shaft_len
		var c_near := Color(sky_col.r, sky_col.g, sky_col.b, 0.12)
		var c_far := Color(sky_col.r, sky_col.g, sky_col.b, 0.0)
		var side_raw: Vector3 = dir.cross(tang)
		if side_raw.length_squared() <= 1e-8:
			side_raw = dir.cross(Vector3.UP if absf(dir.y) < 0.9 else Vector3.RIGHT)
		var side_v: Vector3 = (side_raw.normalized() if side_raw.length_squared() > 1e-8 else Vector3.FORWARD) * (w * 0.65)
		for axis_v: Vector3 in [tang * w, side_v]:
			var a0: Vector3 = orig - axis_v
			var a1: Vector3 = orig + axis_v
			var b1: Vector3 = p_end + axis_v * 1.55
			var b0: Vector3 = p_end - axis_v * 1.55
			st.set_color(c_near)
			st.add_vertex(a0)
			st.set_color(c_near)
			st.add_vertex(a1)
			st.set_color(c_far)
			st.add_vertex(b1)
			st.set_color(c_near)
			st.add_vertex(a0)
			st.set_color(c_far)
			st.add_vertex(b1)
			st.set_color(c_far)
			st.add_vertex(b0)

	var mat := StandardMaterial3D.new()
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_DISABLED
	mat.vertex_color_use_as_albedo = true
	mat.albedo_color = Color(sky_col.r, sky_col.g, sky_col.b, 1.0)

	var mi := MeshInstance3D.new()
	mi.name = "HallSunbeamShafts"
	mi.mesh = st.commit()
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("is_sunbeam_shaft", true)
	return mi


static func _get_or_compute_local_aabb(asset_id: String, root_node: Node3D, cache: Dictionary) -> AABB:
	if cache.has(asset_id):
		return cache[asset_id] as AABB
	var has_box: bool = false
	var merged := AABB()
	var stack: Array[Dictionary] = [{"node": root_node, "xf": Transform3D.IDENTITY}]
	while not stack.is_empty():
		var item: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = item["node"] as Node
		var cur_xf: Transform3D = item["xf"] as Transform3D
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			if mi.mesh != null:
				var mb: AABB = _xform_aabb(cur_xf, mi.mesh.get_aabb())
				merged = mb if not has_box else merged.merge(mb)
				has_box = true
		for ch: Node in cur.get_children():
			var next_xf: Transform3D = cur_xf * (ch as Node3D).transform if (ch is Node3D) else cur_xf
			stack.append({"node": ch, "xf": next_xf})
	cache[asset_id] = merged if has_box else AABB()
	return cache[asset_id] as AABB


static func _xform_aabb(xf: Transform3D, box: AABB) -> AABB:
	var p0: Vector3 = box.position
	var sz: Vector3 = box.size
	var corners: Array[Vector3] = [
		xf * Vector3(p0.x, p0.y, p0.z),
		xf * Vector3(p0.x + sz.x, p0.y, p0.z),
		xf * Vector3(p0.x, p0.y + sz.y, p0.z),
		xf * Vector3(p0.x + sz.x, p0.y + sz.y, p0.z),
		xf * Vector3(p0.x, p0.y, p0.z + sz.z),
		xf * Vector3(p0.x + sz.x, p0.y, p0.z + sz.z),
		xf * Vector3(p0.x, p0.y + sz.y, p0.z + sz.z),
		xf * Vector3(p0.x + sz.x, p0.y + sz.y, p0.z + sz.z),
	]
	var out := AABB(corners[0], Vector3.ZERO)
	for i: int in range(1, corners.size()):
		out = out.expand(corners[i])
	return out


static func _apply_visibility_range(root_node: Node3D, range_end_m: float) -> void:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is GeometryInstance3D:
			var gi := cur as GeometryInstance3D
			gi.visibility_range_end = range_end_m
			gi.visibility_range_end_margin = 14.0
		for ch: Node in cur.get_children():
			stack.append(ch)
