//! Acceptance `C` tests for M4 Wave W407 Seat 407B (`seed_core::complex_fit`).
//!
//! Verifies:
//! 1. `INSTALLED_TICKETS` registers `"407B"`.
//! 2. Exact transverse projection basis for X -> (Y, Z), Y -> (X, Z), Z -> (X, Y)
//!    including the BoundaryPairs.js:55 / PrototypeLibrary.js:2653 wrong-axis counterexample.
//! 3. All 3 axes tested for joint, disjoint, overlap, and reversed facing.
//! 4. 2-story corner assembly and 10x module array loaded from `407b.json` pass whole-site validation.
//! 5. Counterexamples: single-module pass does NOT pass whole-site when an interior module overlaps;
//!    unapproved repeat-floor parameter and rotor sweep collision are rejected.

use seed_core::complex_fit::{
    Axis, CellBoundsMm, ComplexCell, GapReason, MateOutcome, mate, validate_complex_site,
};
use serde::Deserialize;
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Deserialize)]
struct Fixture407b {
    ticket: String,
    prototype_count: usize,
    two_story_corner_cells: Vec<ComplexCell>,
    ten_module_array_cells: Vec<ComplexCell>,
}

fn load_fixture_407b() -> Fixture407b {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let path = manifest_dir
        .join("fixtures")
        .join("native")
        .join("407b.json");
    let raw = fs::read_to_string(&path)
        .unwrap_or_else(|e| panic!("failed to read {}: {}", path.display(), e));
    serde_json::from_str(&raw)
        .unwrap_or_else(|e| panic!("failed to parse {}: {}", path.display(), e))
}

fn make_cell(id: &str, pos: [i64; 3], size: [i64; 3]) -> ComplexCell {
    ComplexCell {
        id: id.to_string(),
        prototype_id: "cx_courtyard_hotel_lobby".to_string(),
        plan_id: "courtyard_hotel".to_string(),
        position_mm: pos,
        size_mm: size,
        floor_index: 0,
        rot_y_deg: 0,
        repeat_params: BTreeMap::new(),
        rotor_sweep_mm: None,
        water_ports: Vec::new(),
    }
}

#[test]
fn ticket_407b_is_registered_in_installed_tickets() {
    assert!(seed_core::INSTALLED_TICKETS.contains(&"407B"));
}

#[test]
fn transverse_projection_basis_and_wrong_axis_counterexample() {
    assert_eq!(Axis::X.transverse_axes(), (Axis::Y, Axis::Z));
    assert_eq!(Axis::Y.transverse_axes(), (Axis::X, Axis::Z));
    assert_eq!(Axis::Z.transverse_axes(), (Axis::X, Axis::Y));

    // Wrong-axis counterexample: A and B have distinct Y (height 4m) vs Z (depth 10m).
    // When mating along X, span_u MUST be Y [0, 4000] and span_v MUST be Z [-5000, 5000].
    let a = make_cell("a", [0, 0, 0], [8000, 4000, 10000]);
    let b = make_cell("b", [8000, 0, 0], [8000, 4000, 10000]);
    match mate(&a, &b, Axis::X) {
        MateOutcome::Joint(j) => {
            assert_eq!(j.u_axis, Axis::Y);
            assert_eq!(j.v_axis, Axis::Z);
            assert_eq!(j.span_u_mm, [0, 4000]);
            assert_eq!(j.span_v_mm, [-5000, 5000]);
        }
        other => panic!("expected Joint along X, got {:?}", other),
    }
}

#[test]
fn all_three_axes_detect_joint_disjoint_overlap_and_reversed() {
    let cases = [
        (Axis::X, [8000, 0, 0], [9000, 0, 0], [7000, 0, 0], [-8000, 0, 0]),
        (Axis::Y, [0, 4000, 0], [0, 5000, 0], [0, 3000, 0], [0, -4000, 0]),
        (Axis::Z, [0, 0, 8000], [0, 0, 9000], [0, 0, 7000], [0, 0, -8000]),
    ];

    for (axis, pos_joint, pos_disjoint, pos_overlap, pos_rev) in cases {
        let a = make_cell("a", [0, 0, 0], [8000, 4000, 8000]);
        let b_joint = make_cell("b_j", pos_joint, [8000, 4000, 8000]);
        let b_disj = make_cell("b_d", pos_disjoint, [8000, 4000, 8000]);
        let b_ov = make_cell("b_o", pos_overlap, [8000, 4000, 8000]);
        let b_rev = make_cell("b_r", pos_rev, [8000, 4000, 8000]);

        assert!(matches!(mate(&a, &b_joint, axis), MateOutcome::Joint(_)));
        assert!(matches!(
            mate(&a, &b_disj, axis),
            MateOutcome::Gap(g) if g.reason == GapReason::DisjointOnAxis
        ));
        assert!(matches!(
            mate(&a, &b_ov, axis),
            MateOutcome::Gap(g) if g.reason == GapReason::OverlapOnAxis
        ));
        assert!(matches!(
            mate(&a, &b_rev, axis),
            MateOutcome::Gap(g) if g.reason == GapReason::ReversedFacing
        ));
    }
}

#[test]
fn fixture_22_prototypes_two_story_corner_and_ten_module_array_validate() {
    let fixture = load_fixture_407b();
    assert_eq!(fixture.ticket, "407B");
    assert_eq!(fixture.prototype_count, 22);

    let approved: BTreeSet<String> = ["window_bay", "balcony_trim"]
        .into_iter()
        .map(String::from)
        .collect();

    let corner = validate_complex_site(&fixture.two_story_corner_cells, &approved, None);
    assert!(corner.ok, "2-story corner errors: {:?}", corner.errors);
    assert_eq!(corner.module_count, 4);
    assert_eq!(corner.joints.len(), 4);

    let array = validate_complex_site(&fixture.ten_module_array_cells, &approved, None);
    assert!(array.ok, "10-module array errors: {:?}", array.errors);
    assert_eq!(array.module_count, 10);
    assert_eq!(array.joints.len(), 9);

    // Counterexample: shifting one interior module in the 10x array breaks whole-site even though other pairs pass.
    let mut bad_array = fixture.ten_module_array_cells.clone();
    bad_array[5].position_mm[0] -= 500;
    let bad_report = validate_complex_site(&bad_array, &approved, None);
    assert!(!bad_report.ok);

    // Counterexample: unapproved repeat-floor parameter rejected.
    let mut bad_repeat = fixture.two_story_corner_cells.clone();
    bad_repeat[2]
        .repeat_params
        .insert("load_bearing_width".to_string(), "12m".to_string());
    let repeat_report = validate_complex_site(&bad_repeat, &approved, None);
    assert!(!repeat_report.ok);

    // Counterexample: rotor sweep collision rejected.
    let mut rotor_a = make_cell("rotor_a", [0, 0, 0], [8000, 4000, 8000]);
    rotor_a.rotor_sweep_mm = Some(CellBoundsMm {
        min_mm: [3500, 500, -1000],
        max_mm: [5500, 3500, 1000],
    });
    let rotor_b = make_cell("rotor_b", [8000, 0, 0], [8000, 4000, 8000]);
    assert!(matches!(
        mate(&rotor_a, &rotor_b, Axis::X),
        MateOutcome::Gap(g) if g.reason == GapReason::RotorSweepCollision
    ));
}
