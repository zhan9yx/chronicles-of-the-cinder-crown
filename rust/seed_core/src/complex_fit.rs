//! Deterministic architectural complex mating, projection-basis span solver,
//! and whole-site assembly validation (Blueprint §3.5 407B).
//!
//! Hard invariants:
//! - `mate(a, b, axis) -> MateOutcome::Joint | MateOutcome::Gap`
//! - Projection basis is strictly derived from normal `axis`:
//!     Axis::X => (Axis::Y, Axis::Z)
//!     Axis::Y => (Axis::X, Axis::Z)
//!     Axis::Z => (Axis::X, Axis::Y)
//!   Never conflates X-normal spans with X or swaps transverse axes.
//! - Rejects disjoint, overlapping, reversed-facing, transverse-disjoint,
//!   rotor-sweep-colliding, and unapproved repeat-floor parameter states.
//! - Whole-site validation (`validate_complex_site`) verifies every pair across
//!   2-story corners and 10x module arrays so single-module pass never masks
//!   whole-site failure.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Canonical schema version for 407B complex fit fixtures.
pub const COMPLEX_FIT_SCHEMA_VERSION: &str = "complex_fit_v1";

/// Cardinal 3D axis used for boundary plane normal and transverse projection basis.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum Axis {
    X,
    Y,
    Z,
}

impl Axis {
    pub fn index(self) -> usize {
        match self {
            Self::X => 0,
            Self::Y => 1,
            Self::Z => 2,
        }
    }

    /// Returns the exact transverse projection basis `(u_axis, v_axis)` for this normal axis.
    /// Matches `BoundaryPairs.js:55`: `[i, j] = [0, 1, 2].filter(k => k !== axis)`.
    pub fn transverse_axes(self) -> (Axis, Axis) {
        match self {
            Self::X => (Axis::Y, Axis::Z),
            Self::Y => (Axis::X, Axis::Z),
            Self::Z => (Axis::X, Axis::Y),
        }
    }
}

/// Integer-millimeter axis-aligned bounding box.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CellBoundsMm {
    pub min_mm: [i64; 3],
    pub max_mm: [i64; 3],
}

/// Architectural module cell positioned in integer millimeters (bottom-centered on X/Z, min at Y).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ComplexCell {
    pub id: String,
    pub prototype_id: String,
    pub plan_id: String,
    pub position_mm: [i64; 3],
    pub size_mm: [i64; 3],
    #[serde(default)]
    pub floor_index: u32,
    #[serde(default)]
    pub rot_y_deg: i32,
    #[serde(default)]
    pub repeat_params: BTreeMap<String, String>,
    #[serde(default)]
    pub rotor_sweep_mm: Option<CellBoundsMm>,
    #[serde(default)]
    pub water_ports: Vec<String>,
}

impl ComplexCell {
    /// Computes exact integer-millimeter bounds matching `BoundaryPairs.js:cellBounds`.
    pub fn bounds_mm(&self) -> Option<CellBoundsMm> {
        if self.size_mm[0] <= 0 || self.size_mm[1] <= 0 || self.size_mm[2] <= 0 {
            return None;
        }
        let half_x = self.size_mm[0] / 2;
        let half_z = self.size_mm[2] / 2;
        let min_x = self.position_mm[0].checked_sub(half_x)?;
        let min_y = self.position_mm[1];
        let min_z = self.position_mm[2].checked_sub(half_z)?;
        let max_x = min_x.checked_add(self.size_mm[0])?;
        let max_y = min_y.checked_add(self.size_mm[1])?;
        let max_z = min_z.checked_add(self.size_mm[2])?;
        Some(CellBoundsMm {
            min_mm: [min_x, min_y, min_z],
            max_mm: [max_x, max_y, max_z],
        })
    }
}

/// Valid mating joint between cell `a` (+axis face) and cell `b` (-axis face).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Joint {
    pub a_id: String,
    pub b_id: String,
    pub axis: Axis,
    pub plane_mm: i64,
    pub u_axis: Axis,
    pub v_axis: Axis,
    pub span_u_mm: [i64; 2],
    pub span_v_mm: [i64; 2],
}

/// Explicit rejection reason when two cells cannot mate cleanly along `axis`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GapReason {
    InvalidBounds,
    DisjointOnAxis,
    OverlapOnAxis,
    ReversedFacing,
    TransverseSpanDisjoint,
    RotorSweepCollision,
    UnapprovedRepeatParam,
    SiteBoundsExceeded,
}

/// Diagnostic gap record returned when `mate(a, b, axis)` fails.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Gap {
    pub a_id: String,
    pub b_id: String,
    pub axis: Axis,
    pub reason: GapReason,
    pub delta_mm: i64,
    pub u_axis: Axis,
    pub v_axis: Axis,
    pub span_u_mm: [i64; 2],
    pub span_v_mm: [i64; 2],
}

/// Outcome of `mate(a, b, axis)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum MateOutcome {
    Joint(Joint),
    Gap(Gap),
}

/// Whole-site validation report returned by [`validate_complex_site`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SiteFitReport {
    pub ok: bool,
    pub module_count: usize,
    pub joints: Vec<Joint>,
    pub errors: Vec<String>,
}

fn aabb_strictly_overlaps(a: CellBoundsMm, b: CellBoundsMm) -> bool {
    a.min_mm[0] < b.max_mm[0]
        && a.max_mm[0] > b.min_mm[0]
        && a.min_mm[1] < b.max_mm[1]
        && a.max_mm[1] > b.min_mm[1]
        && a.min_mm[2] < b.max_mm[2]
        && a.max_mm[2] > b.min_mm[2]
}

/// Blueprint §3.5 407B canonical entry point:
/// `mate(a, b, axis) -> MateOutcome::Joint | MateOutcome::Gap`.
///
/// Expects `a`'s positive `axis` face (`a.max[axis]`) to meet `b`'s negative `axis` face
/// (`b.min[axis]`), projecting transverse contact spans onto `(u_axis, v_axis) = axis.transverse_axes()`.
pub fn mate(a: &ComplexCell, b: &ComplexCell, axis: Axis) -> MateOutcome {
    let (u_axis, v_axis) = axis.transverse_axes();
    let ax = axis.index();
    let u = u_axis.index();
    let v = v_axis.index();

    let (ba, bb) = match (a.bounds_mm(), b.bounds_mm()) {
        (Some(ba), Some(bb)) => (ba, bb),
        _ => {
            return MateOutcome::Gap(Gap {
                a_id: a.id.clone(),
                b_id: b.id.clone(),
                axis,
                reason: GapReason::InvalidBounds,
                delta_mm: 0,
                u_axis,
                v_axis,
                span_u_mm: [0, 0],
                span_v_mm: [0, 0],
            });
        }
    };

    let span_u = [ba.min_mm[u].max(bb.min_mm[u]), ba.max_mm[u].min(bb.max_mm[u])];
    let span_v = [ba.min_mm[v].max(bb.min_mm[v]), ba.max_mm[v].min(bb.max_mm[v])];

    // Check rotor sweep collision if either module declares a moving rotor envelope.
    if let Some(sweep_a) = a.rotor_sweep_mm {
        if aabb_strictly_overlaps(sweep_a, bb) {
            return MateOutcome::Gap(Gap {
                a_id: a.id.clone(),
                b_id: b.id.clone(),
                axis,
                reason: GapReason::RotorSweepCollision,
                delta_mm: 0,
                u_axis,
                v_axis,
                span_u_mm: span_u,
                span_v_mm: span_v,
            });
        }
    }
    if let Some(sweep_b) = b.rotor_sweep_mm {
        if aabb_strictly_overlaps(sweep_b, ba) {
            return MateOutcome::Gap(Gap {
                a_id: a.id.clone(),
                b_id: b.id.clone(),
                axis,
                reason: GapReason::RotorSweepCollision,
                delta_mm: 0,
                u_axis,
                v_axis,
                span_u_mm: span_u,
                span_v_mm: span_v,
            });
        }
    }

    // Reversed facing: b is flush on the negative side of a (b.max == a.min).
    if bb.max_mm[ax] == ba.min_mm[ax] {
        return MateOutcome::Gap(Gap {
            a_id: a.id.clone(),
            b_id: b.id.clone(),
            axis,
            reason: GapReason::ReversedFacing,
            delta_mm: bb.min_mm[ax].saturating_sub(ba.max_mm[ax]),
            u_axis,
            v_axis,
            span_u_mm: span_u,
            span_v_mm: span_v,
        });
    }

    // Normal axis gap (disjoint).
    if ba.max_mm[ax] < bb.min_mm[ax] {
        return MateOutcome::Gap(Gap {
            a_id: a.id.clone(),
            b_id: b.id.clone(),
            axis,
            reason: GapReason::DisjointOnAxis,
            delta_mm: bb.min_mm[ax].saturating_sub(ba.max_mm[ax]),
            u_axis,
            v_axis,
            span_u_mm: span_u,
            span_v_mm: span_v,
        });
    }
    if bb.max_mm[ax] < ba.min_mm[ax] {
        return MateOutcome::Gap(Gap {
            a_id: a.id.clone(),
            b_id: b.id.clone(),
            axis,
            reason: GapReason::ReversedFacing,
            delta_mm: bb.max_mm[ax].saturating_sub(ba.min_mm[ax]),
            u_axis,
            v_axis,
            span_u_mm: span_u,
            span_v_mm: span_v,
        });
    }

    // Normal axis overlap (interpenetration).
    if ba.max_mm[ax] > bb.min_mm[ax] {
        return MateOutcome::Gap(Gap {
            a_id: a.id.clone(),
            b_id: b.id.clone(),
            axis,
            reason: GapReason::OverlapOnAxis,
            delta_mm: bb.min_mm[ax].saturating_sub(ba.max_mm[ax]),
            u_axis,
            v_axis,
            span_u_mm: span_u,
            span_v_mm: span_v,
        });
    }

    // Flush plane: verify transverse overlap strictly positive on BOTH u_axis and v_axis.
    if span_u[0] >= span_u[1] || span_v[0] >= span_v[1] {
        return MateOutcome::Gap(Gap {
            a_id: a.id.clone(),
            b_id: b.id.clone(),
            axis,
            reason: GapReason::TransverseSpanDisjoint,
            delta_mm: 0,
            u_axis,
            v_axis,
            span_u_mm: span_u,
            span_v_mm: span_v,
        });
    }

    MateOutcome::Joint(Joint {
        a_id: a.id.clone(),
        b_id: b.id.clone(),
        axis,
        plane_mm: ba.max_mm[ax],
        u_axis,
        v_axis,
        span_u_mm: span_u,
        span_v_mm: span_v,
    })
}

/// Validates an entire assembled complex site:
/// - Rejects duplicate cell IDs and invalid dimensions.
/// - Rejects any strict 3D overlap between any pair of modules (single-module pass != site pass).
/// - Enforces approved repeat-floor parameter whitelist on repeated floors (`floor_index > 0`).
/// - Checks site plan core domain bounds when provided.
pub fn validate_complex_site(
    cells: &[ComplexCell],
    approved_repeat_keys: &BTreeSet<String>,
    site_domain_mm: Option<CellBoundsMm>,
) -> SiteFitReport {
    let mut errors: Vec<String> = Vec::new();
    let mut joints: Vec<Joint> = Vec::new();
    let mut seen_ids: BTreeSet<&str> = BTreeSet::new();
    let mut bounds_list: Vec<Option<CellBoundsMm>> = Vec::with_capacity(cells.len());

    for cell in cells {
        if cell.id.trim().is_empty() || !seen_ids.insert(cell.id.as_str()) {
            errors.push(format!("duplicate or empty cell id '{}'", cell.id));
        }
        let b = cell.bounds_mm();
        if b.is_none() {
            errors.push(format!("invalid dimensions on cell '{}'", cell.id));
        }
        if let (Some(cb), Some(domain)) = (b, site_domain_mm) {
            if cb.min_mm[0] < domain.min_mm[0]
                || cb.max_mm[0] > domain.max_mm[0]
                || cb.min_mm[2] < domain.min_mm[2]
                || cb.max_mm[2] > domain.max_mm[2]
            {
                errors.push(format!("cell '{}' exceeds site domain bounds", cell.id));
            }
        }
        if cell.floor_index > 0 {
            for key in cell.repeat_params.keys() {
                if !approved_repeat_keys.contains(key) {
                    errors.push(format!(
                        "unapproved repeat-floor parameter '{}' on cell '{}'",
                        key, cell.id
                    ));
                }
            }
        }
        bounds_list.push(b);
    }

    for i in 0..cells.len() {
        for j in (i + 1)..cells.len() {
            if let (Some(ba), Some(bb)) = (bounds_list[i], bounds_list[j]) {
                if aabb_strictly_overlaps(ba, bb) {
                    errors.push(format!(
                        "site overlap between '{}' and '{}'",
                        cells[i].id, cells[j].id
                    ));
                    continue;
                }
            }
            for axis in [Axis::X, Axis::Y, Axis::Z] {
                if let MateOutcome::Joint(joint) = mate(&cells[i], &cells[j], axis) {
                    joints.push(joint);
                } else if let MateOutcome::Joint(joint) = mate(&cells[j], &cells[i], axis) {
                    joints.push(joint);
                }
            }
        }
    }

    SiteFitReport {
        ok: errors.is_empty(),
        module_count: cells.len(),
        joints,
        errors,
    }
}

// ---------------------------------------------------------------------------
// M2-07: Structural bearing pad grading for assembled complexes
// ---------------------------------------------------------------------------

use crate::relief::foundation::bearing_graph::{
    BearingGradingAudit, BearingGradingError, BuildingBearingSolution, BuildingBearingSpec,
    BuildingGradingPolicy, ClearanceObstacle, DoorSpec, StructuralGroundField,
    audit_building_bearing, solve_building_bearing,
};
use crate::relief::site_contract::PointQ;
use crate::relief::types::{Q, Q_PER_MM};

/// Exterior cell face carrying a complex entrance.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DoorFace {
    PosX,
    NegX,
    PosZ,
    NegZ,
}

/// Entrance declared on a ground-floor complex cell face.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ComplexDoorSpec {
    pub door_id: String,
    pub cell_id: String,
    pub face: DoorFace,
    /// Offset of the door centre along the face from the face centre (mm).
    #[serde(default)]
    pub offset_mm: i64,
    pub width_mm: i64,
}

/// Complex graded onto a single structural bearing pad.
#[derive(Debug, Clone, PartialEq)]
pub struct GradedComplexSite {
    /// Cells shifted vertically so every ground-floor module seats on the solved pad.
    pub cells: Vec<ComplexCell>,
    pub pad_y_mm: i64,
    pub bearing: BuildingBearingSolution,
    pub audit: BearingGradingAudit,
    pub fit: SiteFitReport,
}

fn cell_footprint_q(b: &CellBoundsMm) -> Vec<PointQ> {
    vec![
        PointQ::from_raw(b.min_mm[0] * Q_PER_MM, b.min_mm[2] * Q_PER_MM),
        PointQ::from_raw(b.max_mm[0] * Q_PER_MM, b.min_mm[2] * Q_PER_MM),
        PointQ::from_raw(b.max_mm[0] * Q_PER_MM, b.max_mm[2] * Q_PER_MM),
        PointQ::from_raw(b.min_mm[0] * Q_PER_MM, b.max_mm[2] * Q_PER_MM),
    ]
}

/// Build the M2-07 bearing spec from every ground-floor (`floor_index == 0`) cell footprint.
pub fn complex_bearing_spec(
    complex_id: &str,
    cells: &[ComplexCell],
    doors: &[ComplexDoorSpec],
) -> Result<BuildingBearingSpec, BearingGradingError> {
    let invalid = |reason: String| BearingGradingError::InvalidSpec {
        id: complex_id.to_string(),
        reason,
    };
    let mut ground_cells: Vec<&ComplexCell> = cells.iter().filter(|c| c.floor_index == 0).collect();
    ground_cells.sort_by(|a, b| a.id.cmp(&b.id));
    if ground_cells.is_empty() {
        return Err(invalid("complex has no ground-floor cells".to_string()));
    }
    let mut footprints = Vec::with_capacity(ground_cells.len());
    let mut index_of: BTreeMap<&str, (usize, CellBoundsMm)> = BTreeMap::new();
    for (i, c) in ground_cells.iter().enumerate() {
        let b = c
            .bounds_mm()
            .ok_or_else(|| invalid(format!("invalid dimensions on cell '{}'", c.id)))?;
        footprints.push(cell_footprint_q(&b));
        index_of.insert(c.id.as_str(), (i, b));
    }
    let mut door_specs = Vec::with_capacity(doors.len());
    for d in doors {
        let &(fi, b) = index_of
            .get(d.cell_id.as_str())
            .ok_or_else(|| invalid(format!("door '{}' references non-ground cell '{}'", d.door_id, d.cell_id)))?;
        let cx = (b.min_mm[0] + b.max_mm[0]) / 2 + d.offset_mm;
        let cz = (b.min_mm[2] + b.max_mm[2]) / 2 + d.offset_mm;
        let (x, z) = match d.face {
            DoorFace::PosX => (b.max_mm[0], cz),
            DoorFace::NegX => (b.min_mm[0], cz),
            DoorFace::PosZ => (cx, b.max_mm[2]),
            DoorFace::NegZ => (cx, b.min_mm[2]),
        };
        door_specs.push(DoorSpec::new(
            d.door_id.clone(),
            fi,
            PointQ::from_raw(x * Q_PER_MM, z * Q_PER_MM),
            Q(d.width_mm * Q_PER_MM),
        ));
    }
    Ok(BuildingBearingSpec {
        building_id: complex_id.to_string(),
        footprints,
        doors: door_specs,
        min_sill_upstand_q: Q::ZERO,
    })
}

/// M2-07: seat a whole complex on one structural bearing pad (zero floating module corners,
/// zero blocked doors), shift every module vertically onto it, and re-run whole-site fit.
#[allow(clippy::too_many_arguments)]
pub fn grade_complex_site(
    complex_id: &str,
    cells: &[ComplexCell],
    doors: &[ComplexDoorSpec],
    ground: &dyn StructuralGroundField,
    obstacles: &[ClearanceObstacle],
    policy: &BuildingGradingPolicy,
    approved_repeat_keys: &BTreeSet<String>,
    site_domain_mm: Option<CellBoundsMm>,
) -> Result<GradedComplexSite, BearingGradingError> {
    let spec = complex_bearing_spec(complex_id, cells, doors)?;
    let bearing = solve_building_bearing(&spec, ground, obstacles, policy)?;
    let audit = audit_building_bearing(&bearing, ground, obstacles, policy);
    let pad_y_mm = bearing.pad_y_q.0.div_euclid(Q_PER_MM);
    let base_y_mm = cells
        .iter()
        .filter(|c| c.floor_index == 0)
        .map(|c| c.position_mm[1])
        .min()
        .unwrap_or(pad_y_mm);
    let delta = pad_y_mm - base_y_mm;
    let shifted: Vec<ComplexCell> = cells
        .iter()
        .map(|c| {
            let mut s = c.clone();
            s.position_mm[1] += delta;
            if let Some(sweep) = s.rotor_sweep_mm.as_mut() {
                sweep.min_mm[1] += delta;
                sweep.max_mm[1] += delta;
            }
            s
        })
        .collect();
    let fit = validate_complex_site(&shifted, approved_repeat_keys, site_domain_mm);
    if !fit.ok {
        return Err(BearingGradingError::InvalidSpec {
            id: complex_id.to_string(),
            reason: fit.errors.join("; "),
        });
    }
    Ok(GradedComplexSite {
        cells: shifted,
        pad_y_mm,
        bearing,
        audit,
        fit,
    })
}

#[cfg(test)]
mod m2_07_tests {
    use super::*;
    use crate::relief::foundation::bearing_graph::{FnStructuralGround, StructuralGroundSample};
    use crate::relief::street_section::SurfaceZone;

    fn cell(id: &str, x_mm: i64, floor: u32) -> ComplexCell {
        ComplexCell {
            id: id.to_string(),
            prototype_id: "bay".to_string(),
            plan_id: "t".to_string(),
            position_mm: [x_mm, i64::from(floor) * 3_000, 8_000],
            size_mm: [4_000, 3_000, 5_000],
            floor_index: floor,
            rot_y_deg: 0,
            repeat_params: BTreeMap::new(),
            rotor_sweep_mm: None,
            water_ports: Vec::new(),
        }
    }

    fn door(face: DoorFace) -> ComplexDoorSpec {
        ComplexDoorSpec { door_id: "c#d".to_string(), cell_id: "a".to_string(), face, offset_mm: 0, width_mm: 1_200 }
    }

    #[test]
    fn complex_fit_bearing_spec_uses_ground_floor_cells_only() {
        let cells = vec![cell("a", 4_000, 0), cell("b", 8_000, 0), cell("a_up", 4_000, 1)];
        let spec = complex_bearing_spec("c", &cells, &[door(DoorFace::NegZ)]).unwrap();
        assert_eq!(spec.footprints.len(), 2);
        assert_eq!(spec.doors[0].footprint_index, 0);
        assert_eq!(spec.doors[0].sill_xz, PointQ::from_raw(4_000 * Q_PER_MM, 5_500 * Q_PER_MM));
        let mut bad = door(DoorFace::PosX);
        bad.cell_id = "a_up".to_string();
        assert!(matches!(complex_bearing_spec("c", &cells, &[bad]), Err(BearingGradingError::InvalidSpec { .. })));
    }

    #[test]
    fn complex_fit_grade_shifts_every_floor_onto_the_pad() {
        let ground = FnStructuralGround(|p: PointQ| {
            let zone = if p.z_q.0 < 5_500 * Q_PER_MM { SurfaceZone::Sidewalk } else { SurfaceZone::Natural };
            Some(StructuralGroundSample::new(Q(7_000 * Q_PER_MM), zone))
        });
        let cells = vec![cell("a", 4_000, 0), cell("b", 8_000, 0), cell("a_up", 4_000, 1)];
        let graded = grade_complex_site(
            "c",
            &cells,
            &[door(DoorFace::NegZ)],
            &ground,
            &[],
            &BuildingGradingPolicy::default(),
            &BTreeSet::new(),
            None,
        )
        .expect("flat complex grades");
        assert!(graded.audit.ok, "{:?}", graded.audit);
        assert_eq!(graded.pad_y_mm, 7_000);
        let up = graded.cells.iter().find(|c| c.id == "a_up").unwrap();
        assert_eq!(up.position_mm[1], 10_000);
    }
}
