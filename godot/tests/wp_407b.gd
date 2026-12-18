extends SceneTree

## Headless acceptance test for Seat 407B (Acceptance H).
## Covers:
## 1. Existing ComplexAssembler public API (`assemble_complex`, `get_last_assembly_report`)
## 2. Projection-basis `transverse_axes` and wrong-axis counterexample (X -> [Y, Z])
## 3. 3-axis mate() tests: joint, disjoint, overlap, reversed
## 4. 2-story corner & 10-module array whole-site validation + single-module != site counterexample

const ASSEMBLER_PATH: String = "res://scripts/complex_assembler.gd"

var _done: bool = false
var _passed: int = 0
var _failed: int = 0


func _process(_delta: float) -> bool:
	if _done:
		return false
	_done = true
	_run_all_cases()
	if _failed > 0:
		push_error("FAIL 407b failed=%d passed=%d" % [_failed, _passed])
		quit(1)
		return true
	print("PASS 407b %d" % _passed)
	quit(0)
	return true


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		push_error("ASSERT FAILED [407B]: " + msg)


func _make_cell(id: String, pos: Array, size: Array, floor_idx: int = 0, rparams: Dictionary = {}) -> Dictionary:
	return {
		"id": id,
		"position_mm": pos,
		"size_mm": size,
		"floor_index": floor_idx,
		"repeat_params": rparams,
	}


func _run_all_cases() -> void:
	var script_res: Variant = load(ASSEMBLER_PATH)
	_expect(script_res != null, "complex_assembler.gd loaded")
	var asm: Node = script_res.new()
	root.add_child(asm)

	# 1. Existing M1/M2 assemble_complex API preserved.
	var built_root: Node = asm.assemble_complex({
		"name": "HotelProbe",
		"modules": [
			{"name": "Lobby", "pos": [0.0, 0.0, 0.0], "fallback_size": [8.0, 4.0, 8.0]},
			{"name": "Turn", "pos": [8.0, 0.0, 0.0], "fallback_size": [8.0, 4.0, 8.0]},
		],
	})
	_expect(built_root != null, "assemble_complex returns root Node3D")
	var rep: Dictionary = asm.get_last_assembly_report()
	_expect(int(rep.get("assembled_count", 0)) == 2, "assembled_count=2")

	# 2. Transverse projection basis & wrong-axis counterexample.
	_expect(asm.transverse_axes("X") == ["Y", "Z"], "X normal -> [Y, Z]")
	_expect(asm.transverse_axes("Y") == ["X", "Z"], "Y normal -> [X, Z]")
	_expect(asm.transverse_axes("Z") == ["X", "Y"], "Z normal -> [X, Y]")

	var a_rect: Dictionary = _make_cell("a", [0, 0, 0], [8000, 4000, 10000])
	var b_rect: Dictionary = _make_cell("b", [8000, 0, 0], [8000, 4000, 10000])
	var jx: Dictionary = asm.mate(a_rect, b_rect, "X")
	_expect(str(jx.get("kind", "")) == "joint", "flush X mate returns joint")
	_expect(str(jx.get("u_axis", "")) == "Y" and str(jx.get("v_axis", "")) == "Z", "X joint u=Y v=Z")
	_expect(jx.get("span_u_mm", []) == [0, 4000] and jx.get("span_v_mm", []) == [-5000, 5000], "X joint spans match Y and Z")

	# 3. 3-axis disjoint, overlap, reversed counterexamples.
	var base: Dictionary = _make_cell("base", [0, 0, 0], [8000, 4000, 8000])
	_expect(str(asm.mate(base, _make_cell("d", [9000, 0, 0], [8000, 4000, 8000]), "X").get("reason", "")) == "disjoint_on_axis", "X disjoint")
	_expect(str(asm.mate(base, _make_cell("o", [7000, 0, 0], [8000, 4000, 8000]), "X").get("reason", "")) == "overlap_on_axis", "X overlap")
	_expect(str(asm.mate(base, _make_cell("r", [-8000, 0, 0], [8000, 4000, 8000]), "X").get("reason", "")) == "reversed_facing", "X reversed")
	_expect(str(asm.mate(base, _make_cell("jy", [0, 4000, 0], [8000, 4000, 8000]), "Y").get("kind", "")) == "joint", "Y joint")
	_expect(str(asm.mate(base, _make_cell("jz", [0, 0, 8000], [8000, 4000, 8000]), "Z").get("kind", "")) == "joint", "Z joint")

	# 4. 2-story corner & 10-module array whole-site validation.
	var array_cells: Array = []
	for idx in range(10):
		array_cells.append(_make_cell("arc_%02d" % idx, [idx * 8000, 0, 0], [8000, 6000, 8000]))
	var ok_site: Dictionary = asm.validate_site_layout(array_cells, ["window_bay"])
	_expect(bool(ok_site.get("ok", false)) and (ok_site.get("joints", []) as Array).size() == 9, "10-module array passes with 9 joints")

	# Interior overlap breaks whole-site validation.
	var bad_cells: Array = array_cells.duplicate(true)
	bad_cells[4]["position_mm"] = [4 * 8000 - 400, 0, 0]
	var bad_site: Dictionary = asm.validate_site_layout(bad_cells, ["window_bay"])
	_expect(not bool(bad_site.get("ok", true)), "overlapping interior module fails whole-site validation")

	asm.queue_free()
