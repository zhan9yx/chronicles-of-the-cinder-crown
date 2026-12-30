extends RefCounted

## Procedural geometry for the mill, rig and legacy world, in local metres.
static func prism(size: Vector3, bevel: float, col: Color, uv_scale: float = 0.5) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var b: float = clampf(bevel, 0.0, minf(hx, minf(hy, hz)) * 0.25)
	var top_hx: float = maxf(0.01, hx - b)
	var top_hz: float = maxf(0.01, hz - b)
	var c0 := Vector3(-hx, -hy, -hz)
	var c1 := Vector3(hx, -hy, -hz)
	var c2 := Vector3(hx, -hy, hz)
	var c3 := Vector3(-hx, -hy, hz)
	var t0 := Vector3(-top_hx, hy, -top_hz)
	var t1 := Vector3(top_hx, hy, -top_hz)
	var t2 := Vector3(top_hx, hy, top_hz)
	var t3 := Vector3(-top_hx, hy, top_hz)
	var emit_quad := func(a: Vector3, b_pt: Vector3, c: Vector3, d: Vector3, u_w: float, v_h: float, shade: float) -> void:
		var qcol := Color(clampf(col.r * shade, 0.0, 1.0), clampf(col.g * shade, 0.0, 1.0), clampf(col.b * shade, 0.0, 1.0), col.a)
		st.set_color(qcol)
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_color(qcol)
		st.set_uv(Vector2(u_w * uv_scale, 0.0))
		st.add_vertex(b_pt)
		st.set_color(qcol)
		st.set_uv(Vector2(u_w * uv_scale, v_h * uv_scale))
		st.add_vertex(c)
		st.set_color(qcol)
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_color(qcol)
		st.set_uv(Vector2(u_w * uv_scale, v_h * uv_scale))
		st.add_vertex(c)
		st.set_color(qcol)
		st.set_uv(Vector2(0.0, v_h * uv_scale))
		st.add_vertex(d)
	emit_quad.call(t0, t1, t2, t3, size.x, size.z, 1.04)
	emit_quad.call(c3, c2, c1, c0, size.x, size.z, 0.72)
	emit_quad.call(c0, c1, t1, t0, size.x, size.y, 0.92)
	emit_quad.call(c2, c3, t3, t2, size.x, size.y, 0.90)
	emit_quad.call(c3, c0, t0, t3, size.z, size.y, 0.85)
	emit_quad.call(c1, c2, t2, t1, size.z, size.y, 0.96)
	st.generate_normals()
	return st.commit()


static func lathe(top_r: float, bot_r: float, height: float, segs: int, col: Color) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n: int = maxi(8, segs)
	var hy: float = height * 0.5
	for i: int in range(n):
		var a0: float = TAU * float(i) / float(n)
		var a1: float = TAU * float(i + 1) / float(n)
		var b0 := Vector3(cos(a0) * bot_r, -hy, sin(a0) * bot_r)
		var b1 := Vector3(cos(a1) * bot_r, -hy, sin(a1) * bot_r)
		var t0 := Vector3(cos(a0) * top_r, hy, sin(a0) * top_r)
		var t1 := Vector3(cos(a1) * top_r, hy, sin(a1) * top_r)
		st.set_color(col)
		st.add_vertex(b0)
		st.add_vertex(b1)
		st.add_vertex(t1)
		st.add_vertex(b0)
		st.add_vertex(t1)
		st.add_vertex(t0)
		st.set_color(col.lightened(0.08))
		st.add_vertex(Vector3(0.0, hy, 0.0))
		st.add_vertex(t0)
		st.add_vertex(t1)
		st.set_color(col.darkened(0.18))
		st.add_vertex(Vector3(0.0, -hy, 0.0))
		st.add_vertex(b1)
		st.add_vertex(b0)
	st.generate_normals()
	return st.commit()


static func dome(rx: float, ry: float, rz: float, rings: int, segs: int, col: Color) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var nr: int = maxi(4, rings)
	var ns: int = maxi(8, segs)
	for r: int in range(nr):
		var p0: float = -PI * 0.5 + PI * float(r) / float(nr)
		var p1: float = -PI * 0.5 + PI * float(r + 1) / float(nr)
		for s: int in range(ns):
			var t0: float = TAU * float(s) / float(ns)
			var t1: float = TAU * float(s + 1) / float(ns)
			var v00 := Vector3(cos(p0) * cos(t0) * rx, sin(p0) * ry, cos(p0) * sin(t0) * rz)
			var v10 := Vector3(cos(p0) * cos(t1) * rx, sin(p0) * ry, cos(p0) * sin(t1) * rz)
			var v01 := Vector3(cos(p1) * cos(t0) * rx, sin(p1) * ry, cos(p1) * sin(t0) * rz)
			var v11 := Vector3(cos(p1) * cos(t1) * rx, sin(p1) * ry, cos(p1) * sin(t1) * rz)
			if r > 0:
				st.set_color(col)
				st.add_vertex(v00)
				st.add_vertex(v10)
				st.add_vertex(v11)
			if r < nr - 1:
				st.set_color(col)
				st.add_vertex(v00)
				st.add_vertex(v11)
				st.add_vertex(v01)
	st.generate_normals()
	return st.commit()


static func waterfall(width_m: float, height_m: float, depth_m: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var segs_y: int = 12
	var segs_z: int = 6
	var hw: float = width_m * 0.5
	var hd: float = depth_m * 0.5
	for side_x: float in [-1.0, 1.0]:
		for iy: int in range(segs_y):
			var v0: float = float(iy) / float(segs_y)
			var v1: float = float(iy + 1) / float(segs_y)
			var y0: float = lerpf(height_m * 0.5, -height_m * 0.5, v0)
			var y1: float = lerpf(height_m * 0.5, -height_m * 0.5, v1)
			var arc0: float = sin(v0 * PI * 0.72) * 0.34
			var arc1: float = sin(v1 * PI * 0.72) * 0.34
			var flare0: float = 1.0 + v0 * 0.24
			var flare1: float = 1.0 + v1 * 0.24
			for iz: int in range(segs_z):
				var u0: float = float(iz) / float(segs_z)
				var u1: float = float(iz + 1) / float(segs_z)
				var z0: float = lerpf(-hd, hd, u0)
				var z1: float = lerpf(-hd, hd, u1)
				var p00 := Vector3(side_x * hw * 0.42 + arc0, y0, z0 * flare0)
				var p10 := Vector3(side_x * hw * 0.42 + arc0, y0, z1 * flare0)
				var p01 := Vector3(side_x * hw * 0.42 + arc1, y1, z0 * flare1)
				var p11 := Vector3(side_x * hw * 0.42 + arc1, y1, z1 * flare1)
				if side_x > 0.0:
					st.set_uv(Vector2(u0, v0)); st.add_vertex(p00)
					st.set_uv(Vector2(u1, v1)); st.add_vertex(p11)
					st.set_uv(Vector2(u1, v0)); st.add_vertex(p10)
					st.set_uv(Vector2(u0, v0)); st.add_vertex(p00)
					st.set_uv(Vector2(u0, v1)); st.add_vertex(p01)
					st.set_uv(Vector2(u1, v1)); st.add_vertex(p11)
				else:
					st.set_uv(Vector2(u0, v0)); st.add_vertex(p00)
					st.set_uv(Vector2(u1, v0)); st.add_vertex(p10)
					st.set_uv(Vector2(u1, v1)); st.add_vertex(p11)
					st.set_uv(Vector2(u0, v0)); st.add_vertex(p00)
					st.set_uv(Vector2(u1, v1)); st.add_vertex(p11)
					st.set_uv(Vector2(u0, v1)); st.add_vertex(p01)
	st.generate_normals()
	return st.commit()
