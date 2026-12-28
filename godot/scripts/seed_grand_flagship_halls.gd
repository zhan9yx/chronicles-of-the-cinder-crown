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
		var nn: Vector3 = n.normalized()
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
		var cross_n: Vector3 = (p1 - p0).cross(p2 - p0)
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
		var u_vec: Vector3 = dir.cross(ref_up).normalized() * (thickness * 0.5)
		var v_vec: Vector3 = u_vec.cross(dir).normalized() * (thickness * 0.5)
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
			-v_vec.normalized(),
			u_vec.normalized(),
			v_vec.normalized(),
			-u_vec.normalized(),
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
					"sky_glow": Color(0.78, 0.91, 1.0),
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
					"sky_glow": Color(0.84, 0.92, 1.0),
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
					"sky_glow": Color(1.0, 0.93, 0.76),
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
					"sky_glow": Color(0.98, 0.92, 0.78),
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
					"sky_glow": Color(0.82, 1.0, 0.90),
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
					"sky_glow": Color(0.84, 0.95, 1.0),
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
					"sky_glow": Color(0.72, 0.84, 0.98),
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
					"sky_glow": Color(0.78, 0.88, 1.0),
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
					"sky_glow": Color(0.76, 0.88, 1.0),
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
					"sky_glow": Color(0.76, 0.88, 1.0),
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
			missing_glbs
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
	out_missing: Array[String]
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

	# Deep carved portal jamb piers, portico buttresses, stepped architrave & tympanum arch crown
	# Strictly outside [-p_half, +p_half] and above portal_h so clear opening is >= portal_w x portal_h!
	mb.add_box(Vector3(-p_half - 0.875, 0.0, z_in_f - 0.25), Vector3(-p_half, portal_h + 0.5, z_out_f + 0.75), l_plinth, ROLE_BEAM, tint, 0.54, 0.90)
	mb.add_box(Vector3(p_half, 0.0, z_in_f - 0.25), Vector3(p_half + 0.875, portal_h + 0.5, z_out_f + 0.75), l_plinth, ROLE_BEAM, tint, 0.54, 0.90)
	# Stepped lintel & monumental archway crown above portal_h
	mb.add_box(Vector3(-p_half - 1.125, portal_h, z_in_f - 0.3125), Vector3(p_half + 1.125, portal_h + 0.5625, z_out_f + 0.9375), l_trim, ROLE_CROWN, tint, 0.58, 0.94)
	mb.add_box(Vector3(-p_half - 0.625, portal_h + 0.5625, z_in_f - 0.125), Vector3(p_half + 0.625, portal_h + 1.125, z_out_f + 0.625), l_ext, ROLE_CROWN, tint, 0.64, 0.96)
	# High leaded rose/transom window above the grand portal
	var rose_y0: float = minf(H_eave - 0.25, portal_h + 1.375)
	var rose_y1: float = minf(H_ridge - 1.0, rose_y0 + 2.25)
	if rose_y1 > rose_y0 + 0.75:
		mb.add_box(Vector3(-1.875, rose_y0, z_in_f + 0.1875), Vector3(1.875, rose_y1, z_out_f - 0.1875), l_glass, ROLE_WINDOW_GLASS, Color(1, 1, 1, 1), 0.95, 1.0)
		# Stone/timber window mullions
		mb.add_box(Vector3(-0.09375, rose_y0, z_in_f + 0.0625), Vector3(0.09375, rose_y1, z_out_f - 0.0625), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
		mb.add_box(Vector3(-1.875, (rose_y0 + rose_y1) * 0.5 - 0.09375, z_in_f + 0.0625), Vector3(1.875, (rose_y0 + rose_y1) * 0.5 + 0.09375, z_out_f - 0.0625), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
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

	# Rear focal triple clerestory lancet stained-glass windows high above dais
	var apse_win_y0: float = 3.5
	var apse_win_y1: float = minf(H_eave - 0.75, 7.25)
	for wx_off: float in [-3.5, 0.0, 3.5]:
		var ww: float = 1.625 if absf(wx_off) < 0.1 else 1.25
		mb.add_box(Vector3(wx_off - ww * 0.5, apse_win_y0, z_out_b + 0.1875), Vector3(wx_off + ww * 0.5, apse_win_y1, z_in_b + 0.0625), l_glass, ROLE_WINDOW_GLASS, Color(1, 1, 1, 1), 0.95, 1.0)
		mb.add_box(Vector3(wx_off - ww * 0.5 - 0.1875, apse_win_y0 - 0.1875, z_out_b - 0.0625), Vector3(wx_off + ww * 0.5 + 0.1875, apse_win_y0, z_in_b + 0.1875), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
		mb.add_box(Vector3(wx_off - ww * 0.5 - 0.1875, apse_win_y1, z_out_b - 0.0625), Vector3(wx_off + ww * 0.5 + 0.1875, apse_win_y1 + 0.25, z_in_b + 0.1875), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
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
		# Exterior stepped masonry buttresses along West and East facades
		mb.add_box(Vector3(-hw - 0.625, -0.375, bz - 0.375), Vector3(-hw, H_eave - 0.5, bz + 0.375), l_plinth, ROLE_BEAM, tint, 0.50, 0.88)
		mb.add_box(Vector3(hw, -0.375, bz - 0.375), Vector3(hw + 0.625, H_eave - 0.5, bz + 0.375), l_plinth, ROLE_BEAM, tint, 0.50, 0.88)
		# Interior wall pilasters
		mb.add_box(Vector3(-hw + wall_t, 0.0, bz - 0.25), Vector3(-hw + wall_t + 0.25, H_eave, bz + 0.25), l_beam, ROLE_BEAM, tint, 0.56, 0.90)
		mb.add_box(Vector3(hw - wall_t - 0.25, 0.0, bz - 0.25), Vector3(hw - wall_t, H_eave, bz + 0.25), l_beam, ROLE_BEAM, tint, 0.56, 0.90)

		if bi < bay_count:
			var mid_z: float = bz + bay_dz * 0.5
			var win_hw: float = minf(1.375 if is_conservatory else 1.0, bay_dz * 0.34)
			# West & East recessed leaded diamond-glass clerestory windows
			for side_sign: float in [-1.0, 1.0]:
				var gx0: float = (-hw + 0.1875) if side_sign < 0.0 else (hw - wall_t - 0.0625)
				var gx1: float = (-hw + wall_t + 0.0625) if side_sign < 0.0 else (hw - 0.1875)
				mb.add_box(Vector3(gx0, win_y0, mid_z - win_hw), Vector3(gx1, win_y1, mid_z + win_hw), l_glass, ROLE_WINDOW_GLASS, Color(1, 1, 1, 1), 0.95, 1.0)
				# Sill & lintel trim
				var tx0: float = (-hw - 0.0625) if side_sign < 0.0 else (hw - wall_t - 0.125)
				var tx1: float = (-hw + wall_t + 0.125) if side_sign < 0.0 else (hw + 0.0625)
				mb.add_box(Vector3(tx0, win_y0 - 0.1875, mid_z - win_hw - 0.125), Vector3(tx1, win_y0, mid_z + win_hw + 0.125), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
				mb.add_box(Vector3(tx0, win_y1, mid_z - win_hw - 0.125), Vector3(tx1, win_y1 + 0.25, mid_z + win_hw + 0.125), l_trim, ROLE_CROWN, tint, 0.62, 0.92)
				# Center vertical mullion
				mb.add_box(Vector3(tx0 + 0.0625, win_y0, mid_z - 0.0625), Vector3(tx1 - 0.0625, win_y1, mid_z + 0.0625), l_trim, ROLE_BEAM, tint, 0.65, 0.92)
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

	# Commit unified 24-layer PBR shell ArrayMesh (1 draw call!)
	var hall_mat: ShaderMaterial = interior_binding.call("create_interior_material", {
		"tile_m": 4.0,
		"normal_strength": 1.22,
		"crevice_ao_strength": 0.74,
		"corner_ao_strength": 0.86,
		"wall_tint": tint,
		"hearth_world_pos": hall_xf * Vector3(0.0, 1.2, -hd + 3.0),
		"hearth_warmth_strength": 0.26 if str(spec["archetype"]) in ["great_forge", "warlord_mead_hall"] else 0.18,
		"window_sky_glow": spec.get("sky_glow", Color(0.84, 0.92, 1.0)),
	}) as ShaderMaterial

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

		var dais_light := OmniLight3D.new()
		dais_light.name = "FocalDaisLight"
		dais_light.position = Vector3(0.0, dais_top_y + 3.2, -hd + 4.5)
		dais_light.light_color = warm_col
		dais_light.light_energy = 5.2 if str(spec["archetype"]) == "great_forge" else 3.8
		dais_light.omni_range = 18.0
		dais_light.omni_attenuation = 1.35
		dais_light.shadow_enabled = true
		lights_root.add_child(dais_light)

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
	mb.add_box(Vector3(-portal_w * 0.5 - 1.5, -0.3125, hd), Vector3(portal_w * 0.5 + 1.5, 0.0, hd + 2.25), l_plinth, ROLE_FLOOR, tint, 0.65, 0.94)
	colliders.append({
		"name": "EntryThresholdApron",
		"center": Vector3(0.0, -0.15625, hd + 1.125),
		"size": Vector3(portal_w + 3.0, 0.3125, 2.25),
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
	var n_west_top: Vector3 = Vector3(-(H_ridge - H_eave), hw + over_x, 0.0).normalized()
	var n_east_top: Vector3 = Vector3((H_ridge - H_eave), hw + over_x, 0.0).normalized()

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


## Builds lightweight additive volumetric sunbeam shafts (ZERO ParticleProcessMaterial!).
static func _build_sunbeam_mesh(sunbeam_specs: Array[Dictionary], sky_col: Color) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for sb: Dictionary in sunbeam_specs:
		var orig: Vector3 = sb["origin"] as Vector3
		var dir: Vector3 = (sb["dir"] as Vector3).normalized()
		var tang: Vector3 = (sb["tangent"] as Vector3).normalized()
		var w: float = float(sb.get("width", 1.8)) * 0.45
		var shaft_len: float = 6.8
		var p_end: Vector3 = orig + dir * shaft_len
		var c_near := Color(sky_col.r, sky_col.g, sky_col.b, 0.12)
		var c_far := Color(sky_col.r, sky_col.g, sky_col.b, 0.0)
		var side_v: Vector3 = dir.cross(tang).normalized() * (w * 0.65)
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
