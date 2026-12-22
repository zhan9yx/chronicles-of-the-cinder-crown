extends SceneTree

## WP-070-G Headless Verification Suite: Sluice Gate Mount Contract & Hydro Seating.
##
## Strictly executes under:
##   godot --headless --path godot --script res://tests/headless_v07_hydro_seating.gd
##
## Verifies:
##   1. `resolve_mechanism_mount(asset, socket, support)` contract:
##      - Strictly distinguishes `whole_gate`, `mechanism_part`, `structural_support`.
##      - Rejects bolting scaled `c7_dw_clockwork_sluice_floodgate` (and all other
##        `whole_gate` assets) onto an existing sluice mechanism.
##      - Rejects whole-gate assets misclassified as `mechanism_part`.
##      - Accepts explicit full `whole_gate` replacement ONLY when replacing
##        procedural visuals with near-unit scale, collision, <= 10mm offset,
##        and <= 25mm verified bearing gap.
##      - Accepts valid `mechanism_part` within <= 10mm mount error and rejects > 10mm,
##        missing/mismatched socket, unverified parent, or overhang.
##      - Validates `structural_support` bearing gap <= 25mm, non-macro bearing source,
##        and required collision.
##   2. Live instantiated `SluiceGate` + full H1 `HydroMillAnchor` subtree at
##      frozen coordinates (-318, 34, -482):
##      - ZERO duplicate whole-gate assemblies, ZERO BoxMesh primitives, ZERO
##        suspected floating nodes.
##      - Mechanism mount error <= 10mm; rock/canal/pier seating gap <= 25mm.
##      - Explicit per-node bearing relationships reported for H1 audit +
##        `SeedGeometryWitness` cross-check.
##   3. Production `SluiceGate.upgrade_existing_sluice_node()` path (`seed_world_main.tscn`).
##   4. Negative fault injection proving `SeedHydroStructureAudit` catches:
##      - Re-injected floating H1 `0.68x` `c7_dw_clockwork_sluice_floodgate` bug
##        (even with spoofed `verified_supported` metadata).
##      - Shifted `WinchHandwheelPivot` (> 10mm mount error).
##      - Lifted `SluicePierAbutmentSeats` (> 25mm seating gap).
##      - Valid `whole_gate_replacement` mode (suppresses procedural winch -> 1 gate).
##   5. Baseline Hydro-Mill anchor, opening aperture, waterwheel shaft/clearance,
##      bucket dip socket, and fluid flow-rate API 100% preserved.
##   6. Strictly `orphan_delta == 0` and 0 root child leaks on teardown.

const HYDRO_ANCHOR_WORLD: Vector3 = Vector3(-318.0, 34.0, -482.0)
const SLUICE_LOCAL_CLOSED: Vector3 = Vector3(-1.33, 6.52, 0.0)
const SLUICE_LOCAL_OPEN: Vector3 = Vector3(-1.33, 7.45, 0.0)
const WATERWHEEL_LOCAL_POS: Vector3 = Vector3(0.45, 2.25, 0.0)
const BUCKET_DIP_LOCAL_POS: Vector3 = Vector3(-0.42, 0.92, 0.0)
const BUCKET_REST_LOCAL_POS: Vector3 = Vector3(2.40, 0.56, 1.56)

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_hydro_seating: " + msg)


func _physics_process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	return false


func _run_suite() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must execute strictly --headless (got '%s')" % disp)

	_test_1_resolve_mechanism_mount_contract()
	_test_2_live_sluice_gate_and_h1_audit()
	_test_3_upgrade_existing_sluice_production_path()
	_test_4_negative_fault_injection_and_replacement()
	_test_5_hydro_baseline_anchors_and_clearances()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _baseline_root_children, "Zero root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "Zero orphan node leaks on teardown (orphan_delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])

	_summary["checks"] = _checks
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	print("V07_HYDRO_SEATING_SUMMARY ", JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_v07_hydro_seating checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v07_hydro_seating failures=%d checks=%d orphan_delta=%d" % [_failures.size(), _checks, orphan_delta])
		quit(1)


# ------------------------------------------------------------------------------
# Test 1: resolve_mechanism_mount() Mounting Contract
# ------------------------------------------------------------------------------

func _test_1_resolve_mechanism_mount_contract() -> void:
	var host := Node3D.new()
	host.name = "MountContractHost"
	root.add_child(host)

	var gate := SluiceGate.new()
	gate.name = "SluiceGate"
	gate.position = SLUICE_LOCAL_OPEN
	gate.auto_build_archway = false
	host.add_child(gate)
	var attach_res: Dictionary = gate.attach_archway_to_parent(host, null)
	_check(bool(attach_res.get("ok", false)), "Test 1: SluiceGate attached archway cleanly")

	var socks: Dictionary = gate.get_mount_sockets()["local"] as Dictionary
	var axle_sock: Transform3D = socks["overhead_winch_axle"] as Transform3D
	var aperture_sock: Transform3D = socks["whole_gate_aperture"] as Transform3D
	var pier_sock: Transform3D = socks["pier_seat_north"] as Transform3D

	# 1a. Exact H1 regression bug: bolting 0.68x scaled c7_dw_clockwork_sluice_floodgate
	#     with collision=false onto an already-built archway/winch MUST BE REJECTED!
	var h1_bug_res: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_WHOLE_GATE,
			"scale": 0.68,
			"collision_enabled": false,
			"decorative_only": true,
			"proposed_transform": Transform3D(Basis.IDENTITY, Vector3(-0.35, 2.4548, -1.23)),
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "MasonrySluiceArchway",
			"bearing_source": "masonry_lintel_deck",
			"bearing_gap_m": 0.0,
			"has_existing_mechanism": true,
			"replace_mechanism_visuals": false,
		}
	)
	_check(not bool(h1_bug_res.get("ok", true)), "Test 1a: Rejects H1 0.68x c7_dw_clockwork_sluice_floodgate stacking")
	_check(str(h1_bug_res.get("action", "")) == "reject", "Test 1a: Action is 'reject'")
	_check(str(h1_bug_res.get("violation", "")) == "duplicate_whole_gate_assembly", "Test 1a: Violation is duplicate_whole_gate_assembly (got '%s')" % str(h1_bug_res.get("violation", "")))

	# 1b. Reject ALL catalog whole_gate candidates when stacking onto existing mechanism
	for wg_id: String in SluiceGate.CATALOG_SLUICE_CANDIDATES:
		var stack_res: Dictionary = gate.resolve_mechanism_mount(
			{
				"entry_id": wg_id,
				"scale": 1.0,
				"collision_enabled": true,
			},
			aperture_sock,
			{
				"socket_id": "whole_gate_aperture",
				"parent_node_name": "MasonrySluiceArchway",
				"bearing_source": "sluice_pier_abutment_seats",
				"bearing_gap_m": 0.0,
				"has_existing_mechanism": true,
				"replace_mechanism_visuals": false,
			}
		)
		_check(not bool(stack_res.get("ok", true)) and str(stack_res.get("reason", "")) == "forbidden_whole_gate_stacking", "Test 1b: Rejects stacking whole_gate '%s' onto existing mechanism" % wg_id)

	# 1c. Reject misclassified whole_gate claiming role=mechanism_part without extraction
	var misclass_res: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "overhead_winch_axle",
			"is_extracted_subpart": false,
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.0,
		}
	)
	_check(not bool(misclass_res.get("ok", true)) and str(misclass_res.get("reason", "")) == "whole_gate_misclassified_as_mechanism_part", "Test 1c: Rejects whole_gate disguised as mechanism_part")

	# 1d. Accept full whole_gate replacement ONLY when replace_mechanism_visuals=true,
	#     unit scale, collision enabled, offset <= 10mm, and verified bearing gap <= 25mm
	var replace_ok: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_WHOLE_GATE,
			"scale": 1.0,
			"collision_enabled": true,
			"mount_offset_mm": 4.0,
		},
		aperture_sock,
		{
			"socket_id": "whole_gate_aperture",
			"parent_node_name": "SluicePierAbutmentSeats",
			"bearing_source": "sluice_pier_abutment_seats",
			"bearing_gap_m": 0.008,
			"has_existing_mechanism": true,
			"replace_mechanism_visuals": true,
		}
	)
	_check(bool(replace_ok.get("ok", false)), "Test 1d: Accepts valid full whole_gate replacement")
	_check(str(replace_ok.get("action", "")) == "replace_whole_gate", "Test 1d: Action is replace_whole_gate")
	_check(bool(replace_ok.get("suppress_procedural_mechanism", false)), "Test 1d: Full replacement sets suppress_procedural_mechanism=true")
	_check(float(replace_ok.get("mount_error_mm", 99.0)) <= 10.0, "Test 1d: Mount error <= 10mm")
	_check(float(replace_ok.get("bearing_gap_mm", 99.0)) <= 25.0, "Test 1d: Bearing gap <= 25mm")

	# 1e. Reject whole_gate replacement if shrunk to 0.68x or collision disabled
	var replace_shrunk: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_WHOLE_GATE,
			"scale": 0.68,
			"collision_enabled": true,
		},
		aperture_sock,
		{
			"socket_id": "whole_gate_aperture",
			"parent_node_name": "SluicePierAbutmentSeats",
			"bearing_source": "sluice_pier_abutment_seats",
			"bearing_gap_m": 0.0,
			"replace_mechanism_visuals": true,
		}
	)
	_check(not bool(replace_shrunk.get("ok", true)) and str(replace_shrunk.get("reason", "")) == "whole_gate_scale_out_of_range", "Test 1e: Rejects 0.68x decorative shrink even in replacement mode")

	var replace_nocol: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_WHOLE_GATE,
			"scale": 1.0,
			"collision_enabled": false,
		},
		aperture_sock,
		{
			"socket_id": "whole_gate_aperture",
			"parent_node_name": "SluicePierAbutmentSeats",
			"bearing_source": "sluice_pier_abutment_seats",
			"bearing_gap_m": 0.0,
			"replace_mechanism_visuals": true,
		}
	)
	_check(not bool(replace_nocol.get("ok", true)) and str(replace_nocol.get("reason", "")) == "whole_gate_missing_collision", "Test 1e: Rejects whole_gate replacement without collision")

	# 1f. Accept valid mechanism_part within <= 10mm (6.5mm offset)
	var part_ok: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "mod_iron_winch_pinion",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "overhead_winch_axle",
			"local_offset": Vector3(0.005, 0.004, 0.0),
			"scale": 1.0,
			"bounds_size": Vector3(0.38, 0.38, 0.40),
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.003,
			"support_span_x": 1.40,
			"support_span_z": 3.60,
		}
	)
	_check(bool(part_ok.get("ok", false)), "Test 1f: Accepts valid mechanism_part within <= 10mm (err=%.2fmm)" % float(part_ok.get("mount_error_mm", -1.0)))
	_check(str(part_ok.get("action", "")) == "mount_mechanism_part", "Test 1f: Action is mount_mechanism_part")
	_check(float(part_ok.get("mount_error_mm", 99.0)) <= 10.0, "Test 1f: Mount error <= 10mm")

	# 1g. Reject mechanism_part with offset > 10mm, missing socket, mismatched socket, macro_fallback, or overhang
	var part_far: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "mod_iron_winch_pinion",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "overhead_winch_axle",
			"local_offset": Vector3(0.015, 0.0, 0.0),
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.0,
		}
	)
	_check(not bool(part_far.get("ok", true)) and str(part_far.get("reason", "")) == "mechanism_mount_offset_exceeded", "Test 1g: Rejects mechanism_part at 15mm > 10mm")

	var part_nosock: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "mod_iron_winch_pinion",
			"role": SluiceGate.ROLE_MECHANISM_PART,
		},
		axle_sock,
		{
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.0,
		}
	)
	_check(not bool(part_nosock.get("ok", true)) and str(part_nosock.get("reason", "")) == "missing_mount_socket", "Test 1g: Rejects mechanism_part without mount socket")

	var part_mismatch: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "mod_iron_winch_pinion",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "wrong_socket",
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.0,
		}
	)
	_check(not bool(part_mismatch.get("ok", true)) and str(part_mismatch.get("reason", "")) == "socket_id_mismatch", "Test 1g: Rejects mechanism_part with mismatched socket_id")

	var part_macro: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "mod_iron_winch_pinion",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "overhead_winch_axle",
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "macro_fallback",
			"bearing_gap_m": 0.0,
		}
	)
	_check(not bool(part_macro.get("ok", true)) and str(part_macro.get("reason", "")) == "unverified_parent_support", "Test 1g: Rejects mechanism_part with disallowed macro_fallback bearing")

	var part_overhang: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "oversized_clockwork_drum",
			"role": SluiceGate.ROLE_MECHANISM_PART,
			"mount_socket_id": "overhead_winch_axle",
			"bounds_size": Vector3(3.48, 3.07, 2.61),
		},
		axle_sock,
		{
			"socket_id": "overhead_winch_axle",
			"parent_node_name": "OverheadWinchTimberGantry",
			"bearing_source": "gantry_bearing_blocks",
			"bearing_gap_m": 0.0,
			"support_span_x": 1.40,
			"support_span_z": 3.60,
		}
	)
	_check(not bool(part_overhang.get("ok", true)) and str(part_overhang.get("reason", "")) == "unsupported_mechanism_overhang", "Test 1g: Rejects oversized overhanging mechanism part")

	# 1h. Validate structural_support (accept <= 25mm, reject > 25mm, unverified gap, macro_fallback, no collision)
	var sup_ok: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "pier_rock_seat_north",
			"role": SluiceGate.ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": true,
		},
		pier_sock,
		{
			"socket_id": "pier_seat_north",
			"parent_node_name": "CanalCliff",
			"bearing_source": "gorge_bedrock_and_canal_cliff",
			"bearing_gap_mm": 12.0,
			"requires_collision": true,
		}
	)
	_check(bool(sup_ok.get("ok", false)) and str(sup_ok.get("action", "")) == "mount_structural_support", "Test 1h: Accepts valid structural_support at 12mm <= 25mm")

	var sup_gap_fail: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "pier_rock_seat_north",
			"role": SluiceGate.ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": true,
		},
		pier_sock,
		{
			"socket_id": "pier_seat_north",
			"parent_node_name": "CanalCliff",
			"bearing_source": "gorge_bedrock_and_canal_cliff",
			"bearing_gap_mm": 32.0,
		}
	)
	_check(not bool(sup_gap_fail.get("ok", true)) and str(sup_gap_fail.get("reason", "")) == "structural_bearing_gap_exceeded", "Test 1h: Rejects structural_support at 32mm > 25mm")

	var sup_unver: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "pier_rock_seat_north",
			"role": SluiceGate.ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": true,
		},
		pier_sock,
		{
			"socket_id": "pier_seat_north",
			"parent_node_name": "CanalCliff",
			"bearing_source": "gorge_bedrock_and_canal_cliff",
		}
	)
	_check(not bool(sup_unver.get("ok", true)) and str(sup_unver.get("reason", "")) == "unverified_structural_gap", "Test 1h: Rejects structural_support with unverified null gap")

	var sup_nocol: Dictionary = gate.resolve_mechanism_mount(
		{
			"entry_id": "pier_rock_seat_north",
			"role": SluiceGate.ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": false,
		},
		pier_sock,
		{
			"socket_id": "pier_seat_north",
			"parent_node_name": "CanalCliff",
			"bearing_source": "gorge_bedrock_and_canal_cliff",
			"bearing_gap_m": 0.0,
			"requires_collision": true,
		}
	)
	_check(not bool(sup_nocol.get("ok", true)) and str(sup_nocol.get("reason", "")) == "structural_support_missing_collision", "Test 1h: Rejects structural_support with collision disabled")

	gate.cleanup()
	root.remove_child(host)
	host.free()


# ------------------------------------------------------------------------------
# Test 2: Live Instantiated SluiceGate + Full H1 HydroMillAnchor Audit
# ------------------------------------------------------------------------------

func _test_2_live_sluice_gate_and_h1_audit() -> void:
	var built: Dictionary = _build_live_h1_hydro_scene(true)
	var scene_root: Node3D = built["scene_root"] as Node3D
	var hydro_anchor: Node3D = built["hydro_anchor"] as Node3D
	var sluice: SluiceGate = built["sluice_gate"] as SluiceGate

	var diag: Dictionary = sluice.get_visual_diagnostics()
	_check(int(diag.get("box_mesh_count", -1)) == 0, "Test 2: Live SluiceGate + Archway has 0 BoxMesh primitives (got %d)" % int(diag.get("box_mesh_count", -1)))
	_check(bool(diag.get("has_structural_supports", false)), "Test 2: Live SluiceGate reports has_structural_supports == true")
	_check(int(diag.get("whole_gate_count", -1)) == 1 and int(diag.get("duplicate_whole_gate_count", -1)) == 0, "Test 2: SluiceGate diagnostics report 1 whole gate, 0 duplicates")
	_check(str(diag.get("catalog_entry_id", "bad")).is_empty(), "Test 2: Default authoritative winch mounts 0 stacked whole_gate catalog accents (got '%s')" % str(diag.get("catalog_entry_id", "")))

	var arch: Node3D = hydro_anchor.get_node_or_null("SluiceArchwayFrame") as Node3D
	_check(arch != null, "Test 2: SluiceArchwayFrame mounted on HydroMillAnchor")
	if arch != null:
		_check(arch.get_node_or_null("SluicePierAbutmentSeats") != null, "Test 2: SluicePierAbutmentSeats present")
		_check(arch.get_node_or_null("CanalHeadwallConnection") != null, "Test 2: CanalHeadwallConnection present")
		var stray_cat: int = 0
		for ch: Node in arch.get_children():
			if str(ch.name).begins_with("CatalogSluiceMechanism_"):
				stray_cat += 1
		_check(stray_cat == 0, "Test 2: Zero CatalogSluiceMechanism_* stacked gadgets under SluiceArchwayFrame (got %d)" % stray_cat)

	# Full H1 audit including SeedGeometryWitness cross-check from H1 spawn aimed at SluiceGate
	var h1_cam_sluice: Dictionary = {
		"id": "H1_SluiceFocus",
		"pos": Vector3(-324.0, 35.62, -468.0),
		"look_at": Vector3(-319.33, 41.2, -482.0),
		"fov_deg": 72.0,
		"far_m": 4500.0,
	}
	var audit: Dictionary = SeedHydroStructureAudit.audit_h1_scene(
		scene_root,
		h1_cam_sluice,
		{
			"ground_y": HYDRO_ANCHOR_WORLD.y,
			"run_geometry_witness": true,
			"witness_width": 160,
			"witness_height": 90,
		}
	)

	_check(bool(audit.get("ok", false)), "Test 2: SeedHydroStructureAudit passes cleanly on live H1 scene (violations=%s)" % str(audit.get("violations", [])))
	_check(int(audit.get("whole_gate_count", -1)) == 1, "Test 2: Audit whole_gate_count == 1 (got %d)" % int(audit.get("whole_gate_count", -1)))
	_check(int(audit.get("duplicate_whole_gate_count", -1)) == 0, "Test 2: Audit duplicate_whole_gate_count == 0 (got %d)" % int(audit.get("duplicate_whole_gate_count", -1)))
	_check((audit.get("duplicate_gate_violations", []) as Array).is_empty(), "Test 2: Zero duplicate_gate_violations")
	_check((audit.get("suspected_floating_nodes", []) as Array).is_empty(), "Test 2: Zero suspected_floating_nodes in H1")
	_check(float(audit.get("max_mount_error_mm", 999.0)) <= 10.0, "Test 2: max_mount_error_mm <= 10mm (got %.2fmm)" % float(audit.get("max_mount_error_mm", 999.0)))
	_check(audit.get("max_seating_gap_mm", null) != null and float(audit.get("max_seating_gap_mm", 999.0)) <= 25.0, "Test 2: max_seating_gap_mm <= 25mm (got %s)" % str(audit.get("max_seating_gap_mm", null)))
	_check(audit.get("max_rock_abutment_gap_mm", null) != null and float(audit.get("max_rock_abutment_gap_mm", 999.0)) <= 25.0, "Test 2: max_rock_abutment_gap_mm <= 25mm (got %s)" % str(audit.get("max_rock_abutment_gap_mm", null)))
	_check(audit.get("max_canal_connection_gap_mm", null) != null and float(audit.get("max_canal_connection_gap_mm", 999.0)) <= 25.0, "Test 2: max_canal_connection_gap_mm <= 25mm (got %s)" % str(audit.get("max_canal_connection_gap_mm", null)))

	# Verify every audited node carries explicit role and verified parent bearing relation
	var relations: Array = audit.get("node_bearing_relations", []) as Array
	_check(relations.size() >= 10, "Test 2: H1 audit reports explicit per-node bearing relationships (got %d nodes)" % relations.size())
	var seen_roles: Dictionary = {}
	for rel_v: Variant in relations:
		var rel: Dictionary = rel_v as Dictionary
		var rrole: String = str(rel.get("role", ""))
		seen_roles[rrole] = int(seen_roles.get(rrole, 0)) + 1
		_check(rrole in SluiceGate.VALID_HYDRO_ROLES, "Test 2: Node '%s' has valid role '%s'" % [str(rel.get("node_name", "")), rrole])
		_check(not str(rel.get("parent_bearing_node", "")).is_empty(), "Test 2: Node '%s' reports explicit parent_bearing_node" % str(rel.get("node_name", "")))
		_check(bool(rel.get("bearing_contact", false)), "Test 2: Node '%s' has verified bearing_contact == true" % str(rel.get("node_name", "")))
	_check(int(seen_roles.get(SluiceGate.ROLE_WHOLE_GATE, 0)) == 1, "Test 2: Exactly 1 whole_gate node reported")
	_check(int(seen_roles.get(SluiceGate.ROLE_MECHANISM_PART, 0)) >= 4, "Test 2: >= 4 mechanism_part nodes reported")
	_check(int(seen_roles.get(SluiceGate.ROLE_STRUCTURAL_SUPPORT, 0)) >= 5, "Test 2: >= 5 structural_support nodes reported")

	var ws: Dictionary = audit.get("witness_summary", {}) as Dictionary
	_check(bool(ws.get("ok", false)), "Test 2: SeedGeometryWitness cross-check succeeded")
	_check(int(ws.get("floating_gap_detected_count", -1)) == 0, "Test 2: SeedGeometryWitness detects 0 floating gaps in H1 sluice view")

	_summary["h1_live_audit"] = {
		"ok": bool(audit.get("ok", false)),
		"node_count": int(audit.get("node_count", 0)),
		"whole_gate_count": int(audit.get("whole_gate_count", 0)),
		"duplicate_whole_gate_count": int(audit.get("duplicate_whole_gate_count", 0)),
		"max_mount_error_mm": audit.get("max_mount_error_mm", null),
		"max_seating_gap_mm": audit.get("max_seating_gap_mm", null),
		"max_rock_abutment_gap_mm": audit.get("max_rock_abutment_gap_mm", null),
		"max_canal_connection_gap_mm": audit.get("max_canal_connection_gap_mm", null),
	}

	sluice.cleanup()
	root.remove_child(scene_root)
	scene_root.free()


# ------------------------------------------------------------------------------
# Test 3: Production SluiceGate.upgrade_existing_sluice_node() Path
# ------------------------------------------------------------------------------

func _test_3_upgrade_existing_sluice_production_path() -> void:
	var built: Dictionary = _build_live_h1_hydro_scene(false)
	var scene_root: Node3D = built["scene_root"] as Node3D
	var hydro_anchor: Node3D = built["hydro_anchor"] as Node3D
	var plain_sluice: AnimatableBody3D = built["sluice_gate"] as AnimatableBody3D

	var up_res: Dictionary = SluiceGate.upgrade_existing_sluice_node(plain_sluice, hydro_anchor, null)
	_check(bool(up_res.get("ok", false)), "Test 3: upgrade_existing_sluice_node succeeded")
	_check(int(up_res.get("box_mesh_count", -1)) == 0, "Test 3: Upgraded sluice has 0 BoxMesh primitives (got %d)" % int(up_res.get("box_mesh_count", -1)))
	_check(int(up_res.get("whole_gate_count", -1)) == 1 and int(up_res.get("duplicate_whole_gate_count", -1)) == 0, "Test 3: Upgraded sluice has 1 whole gate and 0 duplicates")
	_check(plain_sluice.get_node_or_null("GateMesh") != null, "Test 3: Upgraded sluice preserves SluiceGate/GateMesh path")

	var audit: Dictionary = SeedHydroStructureAudit.audit_h1_scene(scene_root, {}, {"ground_y": HYDRO_ANCHOR_WORLD.y})
	_check(bool(audit.get("ok", false)), "Test 3: SeedHydroStructureAudit passes on upgraded seed_world_main.tscn SluiceGate (violations=%s)" % str(audit.get("violations", [])))
	_check(int(audit.get("duplicate_whole_gate_count", -1)) == 0, "Test 3: Upgraded H1 has 0 duplicate whole gates")
	_check(float(audit.get("max_mount_error_mm", 999.0)) <= 10.0, "Test 3: Upgraded H1 max_mount_error_mm <= 10mm")
	_check(audit.get("max_seating_gap_mm", null) != null and float(audit.get("max_seating_gap_mm", 999.0)) <= 25.0, "Test 3: Upgraded H1 max_seating_gap_mm <= 25mm")

	root.remove_child(scene_root)
	scene_root.free()


# ------------------------------------------------------------------------------
# Test 4: Negative Fault Injection & Valid Full Replacement Verification
# ------------------------------------------------------------------------------

func _test_4_negative_fault_injection_and_replacement() -> void:
	# 4a. Re-inject the exact H1 floating 0.68x c7_dw_clockwork_sluice_floodgate bug
	#     (even with spoofed verified_supported metadata!) -> Audit MUST FAIL!
	var b1: Dictionary = _build_live_h1_hydro_scene(true)
	var sr1: Node3D = b1["scene_root"] as Node3D
	var ha1: Node3D = b1["hydro_anchor"] as Node3D
	var sg1: SluiceGate = b1["sluice_gate"] as SluiceGate
	var arch1: Node3D = ha1.get_node_or_null("SluiceArchwayFrame") as Node3D
	if arch1 != null:
		var fake_dup := MeshInstance3D.new()
		fake_dup.name = "CatalogSluiceMechanism_c7_dw_clockwork_sluice_floodgate"
		fake_dup.mesh = _build_array_prism(Vector3(5.12, 4.52, 3.84))
		fake_dup.position = Vector3(-0.35, 2.4548, -1.23)
		fake_dup.scale = Vector3(0.68, 0.68, 0.68)
		# Deliberately spoof metadata to prove audit does real geometry + identity verification!
		fake_dup.set_meta("entry_id", "c7_dw_clockwork_sluice_floodgate")
		fake_dup.set_meta("support_state", "verified_supported")
		fake_dup.set_meta("bearing_verified", true)
		fake_dup.set_meta("support_gap_m", 0.0)
		arch1.add_child(fake_dup)

	var a_dup: Dictionary = SeedHydroStructureAudit.audit_h1_scene(sr1, {}, {"ground_y": HYDRO_ANCHOR_WORLD.y})
	_check(not bool(a_dup.get("ok", true)), "Test 4a: Audit REJECTS injected H1 floating c7_dw_clockwork_sluice_floodgate")
	_check(int(a_dup.get("duplicate_whole_gate_count", 0)) >= 1, "Test 4a: Audit detects duplicate_whole_gate_count >= 1 (got %d)" % int(a_dup.get("duplicate_whole_gate_count", 0)))
	_check((a_dup.get("duplicate_gate_violations", []) as Array).size() >= 1, "Test 4a: duplicate_gate_violations populated")
	_check((a_dup.get("suspected_floating_nodes", []) as Array).size() >= 1, "Test 4a: suspected_floating_nodes flags the injected floating contraption")
	sg1.cleanup()
	root.remove_child(sr1)
	sr1.free()

	# 4b. Shift WinchHandwheelPivot by 18mm (> 10mm limit) -> Audit MUST CATCH mount error!
	var b2: Dictionary = _build_live_h1_hydro_scene(true)
	var sr2: Node3D = b2["scene_root"] as Node3D
	var ha2: Node3D = b2["hydro_anchor"] as Node3D
	var sg2: SluiceGate = b2["sluice_gate"] as SluiceGate
	var wheel_pivot: Node3D = ha2.get_node_or_null("SluiceArchwayFrame/WinchHandwheelPivot") as Node3D
	if wheel_pivot != null:
		wheel_pivot.position += Vector3(0.018, 0.0, 0.0)
	var a_merr: Dictionary = SeedHydroStructureAudit.audit_h1_scene(sr2, {}, {"ground_y": HYDRO_ANCHOR_WORLD.y})
	_check(not bool(a_merr.get("ok", true)), "Test 4b: Audit REJECTS 18mm shifted WinchHandwheelPivot")
	_check(float(a_merr.get("max_mount_error_mm", 0.0)) >= 17.5, "Test 4b: Audit measures >= 17.5mm mount error (got %.2fmm)" % float(a_merr.get("max_mount_error_mm", 0.0)))
	_check((a_merr.get("mount_violations", []) as Array).size() >= 1, "Test 4b: mount_violations catches WinchHandwheelPivot")
	sg2.cleanup()
	root.remove_child(sr2)
	sr2.free()

	# 4c. Lift SluicePierAbutmentSeats by 45mm (> 25mm limit) off gorge bedrock -> Audit MUST CATCH seating gap!
	var b3: Dictionary = _build_live_h1_hydro_scene(true)
	var sr3: Node3D = b3["scene_root"] as Node3D
	var ha3: Node3D = b3["hydro_anchor"] as Node3D
	var sg3: SluiceGate = b3["sluice_gate"] as SluiceGate
	var pier_seats: Node3D = ha3.get_node_or_null("SluiceArchwayFrame/SluicePierAbutmentSeats") as Node3D
	if pier_seats != null:
		# Lift by 0.165m (0.12m bedrock embed + 0.045m exposed air gap above y=34.0 bedrock!)
		pier_seats.position.y += 0.165
	var a_gap: Dictionary = SeedHydroStructureAudit.audit_h1_scene(sr3, {}, {"ground_y": HYDRO_ANCHOR_WORLD.y})
	_check(not bool(a_gap.get("ok", true)), "Test 4c: Audit REJECTS 45mm floating SluicePierAbutmentSeats")
	_check(a_gap.get("max_seating_gap_mm", null) != null and float(a_gap.get("max_seating_gap_mm", 0.0)) >= 40.0, "Test 4c: Audit measures >= 40mm seating gap (got %s)" % str(a_gap.get("max_seating_gap_mm", null)))
	_check((a_gap.get("seating_violations", []) as Array).size() >= 1, "Test 4c: seating_violations catches lifted SluicePierAbutmentSeats")
	sg3.cleanup()
	root.remove_child(sr3)
	sr3.free()

	# 4d. Explicit whole_gate_replacement mode: suppresses procedural winch so whole_gate_count == 1!
	var b4: Dictionary = _build_live_h1_hydro_scene(true, {
		"whole_gate_replacement": {
			"entry_id": "c7_dw_clockwork_sluice_floodgate",
			"role": SluiceGate.ROLE_WHOLE_GATE,
			"scale": 1.0,
			"collision_enabled": true,
			"replace_mechanism_visuals": true,
			"allow_procedural_shell": true,
		},
	})
	var sr4: Node3D = b4["scene_root"] as Node3D
	var ha4: Node3D = b4["hydro_anchor"] as Node3D
	var sg4: SluiceGate = b4["sluice_gate"] as SluiceGate
	var arch4: Node3D = ha4.get_node_or_null("SluiceArchwayFrame") as Node3D
	_check(arch4 != null and arch4.get_node_or_null("OverheadWinchGearMechanism") == null, "Test 4d: Full whole_gate_replacement suppresses duplicate procedural winch")
	_check(arch4 != null and arch4.get_node_or_null("WholeGateReplacement_c7_dw_clockwork_sluice_floodgate") != null, "Test 4d: Full whole_gate_replacement mounted cleanly")
	var a_rep: Dictionary = SeedHydroStructureAudit.audit_h1_scene(sr4, {}, {"ground_y": HYDRO_ANCHOR_WORLD.y})
	_check(bool(a_rep.get("ok", false)), "Test 4d: Audit passes full whole_gate_replacement with 0 duplicate gates (violations=%s)" % str(a_rep.get("violations", [])))
	_check(int(a_rep.get("whole_gate_count", -1)) == 1 and int(a_rep.get("duplicate_whole_gate_count", -1)) == 0, "Test 4d: Replacement keeps whole_gate_count == 1, duplicate == 0")
	sg4.cleanup()
	root.remove_child(sr4)
	sr4.free()


# ------------------------------------------------------------------------------
# Test 5: Hydro-Mill Physical Anchor, Aperture, Waterwheel, Bucket & Flow Baseline
# ------------------------------------------------------------------------------

func _test_5_hydro_baseline_anchors_and_clearances() -> void:
	var built: Dictionary = _build_live_h1_hydro_scene(true)
	var scene_root: Node3D = built["scene_root"] as Node3D
	var hydro_anchor: Node3D = built["hydro_anchor"] as Node3D
	var sluice: SluiceGate = built["sluice_gate"] as SluiceGate
	var wheel: WaterwheelRig = built["waterwheel"] as WaterwheelRig
	var bucket: BucketController = built["bucket"] as BucketController
	var mpm: FluidMPMController = built["mpm"] as FluidMPMController

	# 5a. Sluice opening state & aperture baseline
	_check(hydro_anchor.global_position.distance_to(HYDRO_ANCHOR_WORLD) <= 0.001, "Test 5a: HydroMillAnchor pinned at (-318, 34, -482)")
	sluice.set_gate_open(false, true)
	_check(not sluice.is_gate_open(), "Test 5a: is_gate_open() == false after closing")
	_check(sluice.get_open_fraction() < 0.01, "Test 5a: open_fraction ~0.0 when closed (got %.3f)" % sluice.get_open_fraction())
	_check(sluice.position.distance_to(SLUICE_LOCAL_CLOSED) <= 0.001, "Test 5a: Closed SluiceGate pinned at (-1.33, 6.52, 0.0)")

	sluice.set_gate_open(true, true)
	_check(sluice.is_gate_open(), "Test 5a: is_gate_open() == true after opening")
	_check(sluice.get_open_fraction() > 0.99, "Test 5a: open_fraction ~1.0 when open (got %.3f)" % sluice.get_open_fraction())
	_check(sluice.position.distance_to(SLUICE_LOCAL_OPEN) <= 0.001, "Test 5a: Open SluiceGate pinned at (-1.33, 7.45, 0.0)")

	var wheel_pivot: Node3D = hydro_anchor.get_node_or_null("SluiceArchwayFrame/WinchHandwheelPivot") as Node3D
	_check(wheel_pivot != null and absf(wheel_pivot.rotation.z - TAU * 1.5) < 0.05, "Test 5a: WinchHandwheelPivot rotation tracks open_fraction * TAU * 1.5")

	var gate_col: CollisionShape3D = sluice.get_node_or_null("GateCollider") as CollisionShape3D
	_check(gate_col != null and gate_col.shape is BoxShape3D, "Test 5a: SluiceGate Jolt GateCollider preserved")
	if gate_col != null and gate_col.shape is BoxShape3D:
		var gsz: Vector3 = (gate_col.shape as BoxShape3D).size
		_check(gsz.distance_to(Vector3(0.28, 1.18, 1.56)) <= 0.001, "Test 5a: GateCollider size == (0.28, 1.18, 1.56)")

	var baseline: Dictionary = sluice.get_hydro_baseline_contract()
	_check(absf(float(baseline.get("aperture_clear_width_m", 0.0)) - 1.56) <= 0.001, "Test 5a: Aperture clear width preserved == 1.56m")

	# 5b. Waterwheel shaft position, Z hinge axis, and ZERO overlap with new structural pier seats/corbel
	_check(wheel.position.distance_to(WATERWHEEL_LOCAL_POS) <= 0.001, "Test 5b: WaterwheelRig shaft pinned at (0.45, 2.25, 0.0)")
	_check(wheel.axle_anchor != null and wheel.wheel_body != null and wheel.hinge_joint != null, "Test 5b: WaterwheelRig Jolt AxleAnchor, WheelBody, HingeJoint3D intact")
	_check(not wheel.wheel_body.axis_lock_angular_z and wheel.wheel_body.axis_lock_angular_x and wheel.wheel_body.axis_lock_angular_y, "Test 5b: WaterwheelRig rotates strictly around Z axis")

	var wheel_sweep_world := AABB(
		HYDRO_ANCHOR_WORLD + WATERWHEEL_LOCAL_POS - Vector3(wheel.blade_outer_radius, wheel.blade_outer_radius, wheel.wheel_width * 0.5),
		Vector3(wheel.blade_outer_radius * 2.0, wheel.blade_outer_radius * 2.0, wheel.wheel_width)
	)
	var waterfall_chute_world := AABB(
		HYDRO_ANCHOR_WORLD + Vector3(-1.33 - 0.60, 5.85, -0.71),
		Vector3(1.20, 1.40, 1.42)
	)
	var dip_socket_world: Vector3 = HYDRO_ANCHOR_WORLD + BUCKET_DIP_LOCAL_POS

	var arch: Node3D = hydro_anchor.get_node_or_null("SluiceArchwayFrame") as Node3D
	var pier_seats: Node3D = arch.get_node_or_null("SluicePierAbutmentSeats") as Node3D if arch != null else null
	var canal_conn: Node3D = arch.get_node_or_null("CanalHeadwallConnection") as Node3D if arch != null else null
	_check(pier_seats != null and canal_conn != null, "Test 5b: Both structural support assemblies mounted")
	if pier_seats != null:
		var pier_col_n: CollisionShape3D = pier_seats.get_node_or_null("PierAbutmentSeatCol_N") as CollisionShape3D
		var pier_col_s: CollisionShape3D = pier_seats.get_node_or_null("PierAbutmentSeatCol_S") as CollisionShape3D
		for pcol: CollisionShape3D in [pier_col_n, pier_col_s]:
			_check(pcol != null and pcol.shape is BoxShape3D, "Test 5b: Pier abutment collider present")
			if pcol != null and pcol.shape is BoxShape3D:
				var pb: AABB = _collider_world_aabb(pcol)
				_check(not pb.intersects(wheel_sweep_world), "Test 5b: Pier seat '%s' does NOT intersect WaterwheelRig blade sweep" % str(pcol.name))
				_check(not pb.intersects(waterfall_chute_world), "Test 5b: Pier seat '%s' does NOT block canal waterfall chute" % str(pcol.name))
				_check(not pb.has_point(dip_socket_world), "Test 5b: Pier seat '%s' does NOT obstruct bucket dip socket" % str(pcol.name))

	if canal_conn != null:
		var sill_col: CollisionShape3D = canal_conn.get_node_or_null("SpillwayCorbelSeatCol") as CollisionShape3D
		_check(sill_col != null and sill_col.shape is BoxShape3D, "Test 5b: SpillwayCorbelSeatCol present")
		if sill_col != null and sill_col.shape is BoxShape3D:
			var sb: AABB = _collider_world_aabb(sill_col)
			_check(not sb.intersects(wheel_sweep_world), "Test 5b: Spillway corbel stays cleanly above WaterwheelRig blade sweep")
			_check(not sb.intersects(waterfall_chute_world), "Test 5b: Spillway corbel sits strictly below open sluice flow chute")

	# 5c. BucketController dip socket & FluidMPMController flow-rate API intact
	_check(bucket.waterfall_catch_position.distance_to(HYDRO_ANCHOR_WORLD + BUCKET_DIP_LOCAL_POS) <= 0.001, "Test 5c: BucketController waterfall dip socket preserved")
	_check(mpm.has_method("set_sluice_open"), "Test 5c: FluidMPMController exposes set_sluice_open API")
	mpm.set_sluice_open(false)
	_check(not mpm.sluice_open, "Test 5c: FluidMPMController.set_sluice_open(false) updates flow state")
	mpm.set_sluice_open(true)
	_check(mpm.sluice_open and mpm.source_flow_rate > 0.5, "Test 5c: FluidMPMController.set_sluice_open(true) preserves baseline flow rate (%.2f)" % mpm.source_flow_rate)

	sluice.cleanup()
	root.remove_child(scene_root)
	scene_root.free()


# ------------------------------------------------------------------------------
# Live H1 Hydro-Mill Test Scene Builder (Zero BoxMesh Primitives!)
# ------------------------------------------------------------------------------

func _build_live_h1_hydro_scene(use_sluice_class: bool, mount_options: Dictionary = {}) -> Dictionary:
	var scene_root := Node3D.new()
	scene_root.name = "H1HydroSeatingTestWorld"
	root.add_child(scene_root)

	# Gorge bedrock terrain floor at y = 34.0m (array mesh, zero BoxMesh)
	var terrain := MeshInstance3D.new()
	terrain.name = "TerrainChunk_HydroGorge"
	terrain.set_meta("relief_category", "terrain")
	terrain.set_meta("hydro_terrain_bearing", true)
	terrain.mesh = _build_array_prism(Vector3(60.0, 2.0, 60.0))
	terrain.position = Vector3(HYDRO_ANCHOR_WORLD.x, HYDRO_ANCHOR_WORLD.y - 1.0, HYDRO_ANCHOR_WORLD.z)
	scene_root.add_child(terrain)

	var hydro_anchor := Node3D.new()
	hydro_anchor.name = "HydroMillAnchor"
	hydro_anchor.position = HYDRO_ANCHOR_WORLD
	scene_root.add_child(hydro_anchor)

	# CanalCliff matching seed_world_main.tscn exact position (-3.1, 3.0, 0.0) & size (3.8, 6.0, 5.4)
	var cliff := StaticBody3D.new()
	cliff.name = "CanalCliff"
	cliff.position = Vector3(-3.1, 3.0, 0.0)
	var cliff_mi := MeshInstance3D.new()
	cliff_mi.name = "CliffMesh"
	cliff_mi.mesh = _build_array_prism(Vector3(3.8, 6.0, 5.4))
	cliff.add_child(cliff_mi)
	var cliff_col := CollisionShape3D.new()
	var cliff_sh := BoxShape3D.new()
	cliff_sh.size = Vector3(3.8, 6.0, 5.4)
	cliff_col.shape = cliff_sh
	cliff.add_child(cliff_col)
	hydro_anchor.add_child(cliff)

	# CanalWall_N & CanalWall_S matching seed_world_main.gd exact coordinates (-2.88, 6.52, +-0.93)
	for z_off: float in [-0.93, 0.93]:
		var wall := StaticBody3D.new()
		wall.name = "CanalWall_%s" % ("N" if z_off < 0.0 else "S")
		wall.position = Vector3(-2.88, 6.52, z_off)
		var wmi := MeshInstance3D.new()
		wmi.name = "CanalFlumeMasonry"
		wmi.mesh = _build_array_prism(Vector3(3.45, 1.05, 0.42))
		wall.add_child(wmi)
		var wcol := CollisionShape3D.new()
		var wsh := BoxShape3D.new()
		wsh.size = Vector3(3.45, 1.05, 0.42)
		wcol.shape = wsh
		wall.add_child(wcol)
		hydro_anchor.add_child(wall)

	# WaterwheelRig at exact frozen position (0.45, 2.25, 0.0)
	var wheel := WaterwheelRig.new()
	wheel.name = "WaterwheelRig"
	wheel.position = WATERWHEEL_LOCAL_POS
	wheel.auto_hydrate_catalog = false
	hydro_anchor.add_child(wheel)

	# BucketSupportBench + BucketController at exact frozen coordinates
	var bench := StaticBody3D.new()
	bench.name = "BucketSupportBench"
	bench.position = Vector3(2.40, 0.28, 1.56)
	var bmi := MeshInstance3D.new()
	bmi.name = "BucketBenchMesh"
	bmi.mesh = _build_array_prism(Vector3(1.24, 0.56, 0.84))
	bench.add_child(bmi)
	hydro_anchor.add_child(bench)

	var bucket := BucketController.new()
	bucket.name = "BucketController"
	bucket.position = BUCKET_REST_LOCAL_POS
	bucket.auto_hydrate_catalog = false
	bucket.rest_position = HYDRO_ANCHOR_WORLD + BUCKET_REST_LOCAL_POS
	bucket.waterfall_catch_position = HYDRO_ANCHOR_WORLD + BUCKET_DIP_LOCAL_POS
	hydro_anchor.add_child(bucket)

	# FluidMPMController preserving flow-rate baseline API
	var mpm := FluidMPMController.new()
	mpm.name = "FluidMPMController"
	mpm.source_position = HYDRO_ANCHOR_WORLD + Vector3(-3.85, 6.42, 0.0)
	mpm.source_flow_rate = 1.35
	hydro_anchor.add_child(mpm)

	# SluiceLever seated on terrace floor at (-0.9, 0.0, 2.6)
	var lever := Node3D.new()
	lever.name = "SluiceLever"
	lever.position = Vector3(-0.9, 0.0, 2.6)
	var lmi := MeshInstance3D.new()
	lmi.name = "SluiceLeverMesh"
	lmi.mesh = _build_array_prism(Vector3(0.56, 0.56, 0.48))
	lmi.position = Vector3(0.0, 0.28, 0.0)
	lever.add_child(lmi)
	hydro_anchor.add_child(lever)

	# SluiceGate: either live SluiceGate class or plain AnimatableBody3D mirroring seed_world_main.tscn
	var sluice_node: AnimatableBody3D = null
	if use_sluice_class:
		var sg := SluiceGate.new()
		sg.name = "SluiceGate"
		sg.position = SLUICE_LOCAL_OPEN
		sg.auto_build_archway = false
		hydro_anchor.add_child(sg)
		sg.attach_archway_to_parent(hydro_anchor, null, mount_options)
		sluice_node = sg
	else:
		var plain := AnimatableBody3D.new()
		plain.name = "SluiceGate"
		plain.position = SLUICE_LOCAL_OPEN
		var gm := MeshInstance3D.new()
		gm.name = "GateMesh"
		var legacy_box := BoxMesh.new()
		legacy_box.size = Vector3(0.28, 1.05, 1.48)
		gm.mesh = legacy_box
		plain.add_child(gm)
		var gc := CollisionShape3D.new()
		gc.name = "GateCollider"
		var gs := BoxShape3D.new()
		gs.size = Vector3(0.28, 1.18, 1.56)
		gc.shape = gs
		plain.add_child(gc)
		hydro_anchor.add_child(plain)
		sluice_node = plain

	return {
		"scene_root": scene_root,
		"hydro_anchor": hydro_anchor,
		"sluice_gate": sluice_node,
		"waterwheel": wheel,
		"bucket": bucket,
		"mpm": mpm,
	}


static func _collider_world_aabb(col: CollisionShape3D) -> AABB:
	var bs: BoxShape3D = col.shape as BoxShape3D
	var h: Vector3 = bs.size * 0.5
	var xf: Transform3D = col.global_transform
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for sx: float in [-1.0, 1.0]:
		for sy: float in [-1.0, 1.0]:
			for sz: float in [-1.0, 1.0]:
				var wp: Vector3 = xf * Vector3(sx * h.x, sy * h.y, sz * h.z)
				mn = Vector3(minf(mn.x, wp.x), minf(mn.y, wp.y), minf(mn.z, wp.z))
				mx = Vector3(maxf(mx.x, wp.x), maxf(mx.y, wp.y), maxf(mx.z, wp.z))
	return AABB(mn, mx - mn)


static func _build_array_prism(size: Vector3) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var h: Vector3 = size * 0.5
	var p000 := Vector3(-h.x, -h.y, -h.z)
	var p001 := Vector3(-h.x, -h.y, h.z)
	var p010 := Vector3(-h.x, h.y, -h.z)
	var p011 := Vector3(-h.x, h.y, h.z)
	var p100 := Vector3(h.x, -h.y, -h.z)
	var p101 := Vector3(h.x, -h.y, h.z)
	var p110 := Vector3(h.x, h.y, -h.z)
	var p111 := Vector3(h.x, h.y, h.z)
	var emit_q := func(a: Vector3, b: Vector3, c: Vector3, d: Vector3) -> void:
		st.add_vertex(a); st.add_vertex(c); st.add_vertex(b)
		st.add_vertex(a); st.add_vertex(d); st.add_vertex(c)
	emit_q.call(p011, p111, p110, p010)
	emit_q.call(p000, p100, p101, p001)
	emit_q.call(p001, p101, p111, p011)
	emit_q.call(p100, p000, p010, p110)
	emit_q.call(p101, p100, p110, p111)
	emit_q.call(p000, p001, p011, p010)
	st.generate_normals()
	return st.commit()
