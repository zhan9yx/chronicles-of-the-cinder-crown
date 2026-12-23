extends SceneTree

## godot --headless --path godot --script res://tests/headless_vt_wilderness.gd

const Plan = preload("res://scripts/seed_wilderness_composition.gd")
var _checks := 0
var _failures := 0


func _check(ok: bool, message: String) -> void:
	_checks += 1
	if not ok:
		_failures += 1
		push_error(message)


func _initialize() -> void:
	_check(DisplayServer.get_name() == "headless", "Run in headless mode")
	var cells: Array[Vector2i] = []
	var alternative := 0
	for rx: int in range(-4, 4):
		for rz: int in range(-4, 4):
			var start := cells.size()
			for dx: int in range(4):
				for dz: int in range(4):
					var cell := Vector2i(4 * rx + dx, 4 * rz + dz)
					var chosen := Plan.is_camp_cell(cell, 20261221)
					if chosen != Plan.is_camp_cell(cell, 20261222):
						alternative += 1
					if not chosen:
						continue
					for prior: Vector2i in cells:
						_check(cell.distance_to(prior) * 64.0 - 44.0 >= 120.0, "Camp spacing across independently solved cells")
					cells.append(cell)
			_check(cells.size() == start + 1, "One candidate per region, including negative tiles")
	_check(alternative > 0, "Camp distribution follows the world seed")
	cells.reverse()
	for cell: Vector2i in cells:
		_check(Plan.is_camp_cell(cell, 20261221), "Reload order cannot move the site")

	var site := {"ok": true, "height_m": 4.5, "water_surface_y_m": 4.0, "slope_deg": 15.0}
	_check(Plan.dry_site(site, 15.0, 0.5), "Inclusive safe boundary")
	for change: Dictionary in [{"ok": false}, {"in_capital_bounds": true}, {"height_m": 4.49}, {"slope_deg": 15.01}, {"height_m": NAN}, {"water_surface_y_m": INF}]:
		_check(not Plan.dry_site(site.merged(change, true), 15.0, 0.5), "Unsafe site rejected")

	var herbs := {"id": "herbs", "baked": true}
	var fern := {"id": "fern", "baked": true}
	var pack := {"id": "pack", "baked": true}
	var nature := [{"id": "missing", "baked": false}, {"id": "rain", "category": "weather_curtain", "baked": true}, herbs, herbs, fern]
	_check(Plan.select_accents(nature, [pack], false) == [herbs, fern], "Wild sites deduplicate baked plants")
	_check(Plan.select_accents(nature, [pack], true) == [pack, herbs], "Keep the narrative slot at a waystation")
	_check(Plan.select_accents([], [pack, fern], true) == [pack], "At most one story accent")

	var clearings := [{"min_x": -5.0, "max_x": -3.0, "min_z": -1.0, "max_z": 1.0}]
	var prop := {"pos_m": [2, 0, 0], "bounds_min_local": [-0.5, 0, -0.5], "bounds_max_local": [0.5, 2, 0.5], "scale": 2.0, "approach_world_positions": [[2, 0, 8]]}
	for where: Vector2 in [Vector2(-2, 0), Vector2.ZERO, Vector2(2, 4), Vector2(2, 8), Vector2(NAN, 0)]:
		_check(not Plan.is_clear(where, 1.0, clearings, [prop]), "Protect clearings, rotated bounds and approach paths")
	_check(Plan.is_clear(Vector2(8, 8), 1.0, clearings, [prop]), "A distant site remains usable")
	for change: Dictionary in [{"pos_m": []}, {"scale": NAN}, {"approach_world_positions": [[]]}]:
		_check(not Plan.is_clear(Vector2(8, 8), 1.0, clearings, [prop.merged(change, true)]), "Invalid solve must not place extra props")
	print("VT_WILDERNESS checks=%d failures=%d" % [_checks, _failures])
	quit(1 if _failures else 0)
