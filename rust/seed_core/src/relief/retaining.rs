//! WP-050-K (`台基与拱券支撑`): Continuous contour-following masonry retaining walls,
//! stepped buttresses, safety parapets, bridge abutments, and dry drainage weep-holes
//! (`seed_core::relief::retaining`).
//!
//! Generates deterministic, canonically sorted [`RetainingWallRun`] records (and rich
//! architectural [`RetainingWallDetail`] sidecars for `WP-050-N` `seed_plinth_builder.gd`
//! `MC-05/06/13` masonry instantiation) across all four hillside city sources:
//! 1. Explicit `BoundaryMode::RetainingWall` [`CliffEdgeSpec`] polylines,
//! 2. Stepped parcel-to-parcel & parcel-to-street elevation jumps (`>= 0.75 m`),
//! 3. Climbing street switchbacks & side-slope terraces,
//! 4. Vaulted bridge abutments & wing-walls (strictly preserving under-bridge and
//!    under-vault passable clearances!).
//!
//! Guarantees ZERO encroachment into `ReliefSitePlan::protected_volumes` and ZERO
//! blockage of crossing under-bridge / vaulted passage streets.

use serde::{Deserialize, Serialize};

#[path = "arcade.rs"]
pub mod arcade;

pub use arcade::{
    ArcadeClearancePolicy, ArcadeOpeningKind, ArcadeOpeningRequest, SolvedArcadeRun,
    arcade_runs_digest, derive_openings_for_arcade_wall, solve_arcade_runs,
    solve_arcade_runs_on_field, solve_composition_arcades,
    verify_no_solid_backing_blocks_passable_arches,
};

use super::composition_spec::{ArcadeWallSpec, CompositionSpec};
use super::streets::{BRIDGE_DECK_THICKNESS_Q, detect_multilayer_crossings};
use super::types::{
    BoundaryMode, CliffEdgeSpec, MIN_PEDESTRIAN_CLEARANCE_Q, MacroField, PLINTH_EMBED_Q,
    ParcelSolution, ProtectedVolume, Q, ReliefMaterialId, ReliefSitePlan, RetainingWallRun,
    Sha256, SolvedParcel, StreetEdge, StreetGraph, StreetKind, meters_to_q, point_in_polygon_xz,
    point_to_segment_distance_2d, polygon_signed_area_xz, q_to_meters,
};

// ---------------------------------------------------------------------------
// Engineering Constants (Astra Spec Sections 3.1.C, 4.2, 4.3, 4.4, 10.1)
// ---------------------------------------------------------------------------

/// Minimum elevation drop triggering an automatic parcel/street masonry retaining wall (`0.75 m`).
pub const MIN_RETAINING_DROP_M: f64 = 0.75;

/// Target spacing between consecutive vertices along a retaining wall polyline (`2.0 m`).
pub const RETAINING_SEGMENT_STEP_M: f64 = 2.0;

/// Minimum continuous sub-run length required to emit a retaining wall run (`1.0 m`).
pub const MIN_RETAINING_RUN_LENGTH_M: f64 = 1.0;

/// Minimum retaining wall masonry thickness (`0.60 m = 1200 Q`, within `0.5-3.0 m` spec band).
pub const MIN_RETAINING_THICKNESS_Q: Q = Q(1_200);

/// Maximum retaining wall masonry thickness (`3.0 m = 6000 Q`, Spec Section 3.1.C).
pub const MAX_RETAINING_THICKNESS_Q: Q = Q(6_000);

/// Standard bridge abutment masonry wing-wall thickness (`1.60 m = 3200 Q`).
pub const BRIDGE_ABUTMENT_THICKNESS_Q: Q = Q(3_200);

/// Wall height above which stepped exterior buttresses are added (`2.5 m`).
pub const BUTTRESS_HEIGHT_THRESHOLD_M: f64 = 2.5;

/// Wall drop height above which a safety parapet coping is added (`1.8 m`).
pub const PARAPET_DROP_THRESHOLD_M: f64 = 1.8;

/// Standard stone safety parapet height above walkable terrace/street deck (`0.95 m = 1900 Q`).
pub const PARAPET_HEIGHT_Q: Q = Q(1_900);

/// Low curb/coping lip height for shallow retaining walls (`0.25 m = 500 Q`).
pub const CURB_COPING_HEIGHT_Q: Q = Q(500);

/// Horizontal clearance kept around a parcel entrance doorway on frontage retaining edges (`1.6 m`).
pub const ENTRANCE_STAIR_GAP_HALF_M: f64 = 1.6;

/// Horizontal buffer kept clear of any crossing lower-layer / under-bridge street (`0.85 m`).
pub const UNDERPASS_HORIZONTAL_BUFFER_M: f64 = 0.85;

/// Vertical deck-above-ground threshold identifying an elevated bridge span (`2.4 m`).
pub const BRIDGE_ELEVATED_CLEARANCE_M: f64 = 2.4;

/// Length of masonry abutment wing-walls at each end of an elevated bridge (`3.5 m`).
pub const BRIDGE_ABUTMENT_RUN_LEN_M: f64 = 3.5;

// ---------------------------------------------------------------------------
// Architectural Detail Types (for WP-050-N `seed_plinth_builder.gd`)
// ---------------------------------------------------------------------------

/// Origin category of a retaining wall run for `WP-050-N` module selection.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RetainingRunCategory {
    /// Authored `CliffEdgeSpec` with `BoundaryMode::RetainingWall` (e.g., MC-13 blind arcade).
    ExplicitCliffWall,
    /// Stepped terrace wall between adjacent parcels at different elevations.
    ParcelToParcelStep,
    /// Retaining wall between a parcel pad and an adjacent street.
    ParcelToStreetStep,
    /// Downhill terrace edge or uphill hillside cut retaining a parcel pad.
    ParcelHillsideEdge,
    /// Climbing street or switchback outer retaining wall & parapet.
    ClimbingStreetWall,
    /// Masonry bridge abutment & wing-wall framing a vaulted bridge head.
    BridgeAbutment,
}

/// Parapet / coping balustrade specification running atop a retaining wall.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ParapetSpec {
    pub height_q: Q,
    pub thickness_q: Q,
    pub has_crenellated_coping: bool,
    pub material: ReliefMaterialId,
    pub module_hint: String,
}

/// Exterior counterfort buttress placed along a tall retaining wall or switchback turn.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct WallButtressPlacement {
    pub point_index: usize,
    pub x_q: Q,
    pub z_q: Q,
    pub top_y_q: Q,
    pub base_y_q: Q,
    pub projection_q: Q,
    pub width_q: Q,
}

/// Dry masonry weep-hole drainage opening along the base of a retaining wall.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct WeepHolePlacement {
    pub x_q: Q,
    pub z_q: Q,
    pub invert_y_q: Q,
    pub diameter_q: Q,
}

/// Rich companion architectural detail paired with a [`RetainingWallRun`] for `WP-050-N`
/// and `WP-060-P` (`seed_plinth_builder.gd` / `seed_arcade_builder.gd`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RetainingWallDetail {
    pub run_id: String,
    pub category: RetainingRunCategory,
    pub max_height_q: Q,
    pub total_length_m: f64,
    pub parapet: Option<ParapetSpec>,
    pub buttresses: Vec<WallButtressPlacement>,
    pub weep_holes: Vec<WeepHolePlacement>,
    pub module_hint: String,
    /// Full v0.6 monumental vaulted arcade facade attached to tall cliff/terrace retaining runs
    /// (`height >= 6.0 m`, `length >= 10.0 m`) replacing flat blind stickers with `6-12 m` vaults
    /// and `0.8-1.2 m` physical recess depth.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub arcade_facade: Option<arcade::SolvedArcadeRun>,
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points
// ---------------------------------------------------------------------------

/// Build all continuous, segmented, deterministic masonry [`RetainingWallRun`]s across:
/// - Explicit `BoundaryMode::RetainingWall` [`CliffEdgeSpec`] polylines,
/// - Stepped parcel-to-parcel & parcel-to-street elevation jumps (`>= 0.75 m`),
/// - Climbing street switchbacks & hillside road edges,
/// - Vaulted bridge abutments (strictly preserving under-bridge passable clearances!).
///
/// Output is strictly sorted by `id`, deduplicated against overlapping runs, and guaranteed
/// to have zero encroachment into `plan.protected_volumes`.
pub fn build_retaining_runs(
    plan: &ReliefSitePlan,
    parcels: &ParcelSolution,
    streets: &StreetGraph,
    field: &dyn MacroField,
) -> Vec<RetainingWallRun> {
    build_retaining_runs_with_details(plan, parcels, streets, field)
        .into_iter()
        .map(|(run, _)| run)
        .collect()
}

/// Build `(RetainingWallRun, RetainingWallDetail)` pairs carrying concrete parapet,
/// buttress, weep-hole, and `MC` module metadata for `WP-050-N` (`seed_plinth_builder.gd`).
pub fn build_retaining_runs_with_details(
    plan: &ReliefSitePlan,
    parcels: &ParcelSolution,
    streets: &StreetGraph,
    field: &dyn MacroField,
) -> Vec<(RetainingWallRun, RetainingWallDetail)> {
    let canonical = plan.canonicalized();

    // Canonicalize parcels and streets so output is 100% input-order invariant.
    let mut sorted_parcels: Vec<&SolvedParcel> = parcels.parcels.iter().collect();
    sorted_parcels.sort_by(|a, b| a.parcel_id.cmp(&b.parcel_id));

    let mut sorted_edges: Vec<&StreetEdge> = streets.edges.iter().collect();
    sorted_edges.sort_by(|a, b| a.id.cmp(&b.id));

    // Precompute under-bridge / lower-layer crossing corridors so retaining walls NEVER block them.
    let underpass_corridors = collect_underpass_corridors(streets, &sorted_edges, field);

    let mut collected: Vec<(RetainingWallRun, RetainingWallDetail)> = Vec::new();
    let mut existing_polylines: Vec<Vec<[f64; 2]>> = Vec::new();

    // 1. Explicit `BoundaryMode::RetainingWall` CliffEdgeSpec polylines (highest priority).
    for cliff in &canonical.cliff_edges {
        if cliff.mode != BoundaryMode::RetainingWall || cliff.polyline_xz.len() < 2 {
            continue;
        }
        let samples = sample_explicit_cliff_wall(cliff, &sorted_parcels, &sorted_edges, field);
        let mat = resolve_retaining_material(&cliff.material);
        let thickness_q = resolve_cliff_wall_thickness(cliff, &samples);
        let module_hint = resolve_cliff_module_hint(&cliff.material);

        let runs = split_and_emit_runs(
            &format!("rw_cliff_{}", cliff.id),
            RetainingRunCategory::ExplicitCliffWall,
            &samples,
            thickness_q,
            mat,
            module_hint,
            false,
            &canonical.protected_volumes,
            &underpass_corridors,
            None,
        );
        for (run, detail) in runs {
            existing_polylines.push(run_points_m(&run));
            collected.push((run, detail));
        }
    }

    // 2. Vaulted bridge abutments & wing-walls (preserving all under-bridge clearances!).
    for edge in &sorted_edges {
        if !is_elevated_bridge_edge(edge, field, &underpass_corridors) {
            continue;
        }
        let abutments = build_bridge_abutment_runs(
            edge,
            &canonical.protected_volumes,
            &underpass_corridors,
            field,
        );
        for (run, detail) in abutments {
            if !overlaps_existing_wall(&run_points_m(&run), &existing_polylines, 1.25) {
                existing_polylines.push(run_points_m(&run));
                collected.push((run, detail));
            }
        }
    }

    // 3. Stepped parcel-to-parcel, parcel-to-street, and parcel hillside edges (>= 0.75 m drop).
    for parcel in &sorted_parcels {
        let parcel_runs = build_parcel_retaining_runs(
            parcel,
            &sorted_parcels,
            &sorted_edges,
            &canonical.protected_volumes,
            &underpass_corridors,
            &existing_polylines,
            field,
        );
        for (run, detail) in parcel_runs {
            existing_polylines.push(run_points_m(&run));
            collected.push((run, detail));
        }
    }

    // 4. Climbing street switchbacks & side-slope retaining walls/parapets.
    for edge in &sorted_edges {
        if is_elevated_bridge_edge(edge, field, &underpass_corridors) {
            continue;
        }
        let street_runs = build_street_retaining_runs(
            edge,
            &sorted_parcels,
            &sorted_edges,
            &canonical.protected_volumes,
            &underpass_corridors,
            &existing_polylines,
            field,
        );
        for (run, detail) in street_runs {
            existing_polylines.push(run_points_m(&run));
            collected.push((run, detail));
        }
    }

    collected.sort_by(|a, b| a.0.id.cmp(&b.0.id));
    collected
}

/// Solve all monumental vaulted arcade retaining walls declared in a v0.6 [`CompositionSpec`],
/// cross-referencing street frontages, Citadel grand stairs, optional v0.5 [`StreetGraph`],
/// protected volumes, and optional terrain [`MacroField`].
pub fn solve_v06_arcade_retaining_walls(
    spec: &CompositionSpec,
    streets: Option<&StreetGraph>,
    field: Option<&dyn MacroField>,
) -> Vec<arcade::SolvedArcadeRun> {
    arcade::solve_composition_arcades(spec, streets, field)
}

/// Upgrade a qualifying tall [`RetainingWallRun`] (`height >= 6.0 m`, `length >= 10.0 m`) into a
/// full multi-tier vaulted [`arcade::SolvedArcadeRun`] with `6.0-12.0 m` arch spans and
/// `0.8-1.2 m` physical recess depth.
pub fn build_retaining_run_arcade_facade(
    run: &RetainingWallRun,
    detail: &RetainingWallDetail,
    openings: &[arcade::ArcadeOpeningRequest],
    clearance: &arcade::ArcadeClearancePolicy,
) -> Option<arcade::SolvedArcadeRun> {
    if run.points_xz_q.len() < 2
        || detail.total_length_m < 10.0
        || detail.max_height_q.to_meters() < 6.0
    {
        return None;
    }

    let poly: Vec<[f64; 2]> = run
        .points_xz_q
        .iter()
        .map(|p| [p[0].to_meters(), p[1].to_meters()])
        .collect();
    let base_y = run
        .base_y_q
        .iter()
        .map(|q| q.to_meters())
        .fold(f64::INFINITY, f64::min)
        + q_to_meters(PLINTH_EMBED_Q);
    let top_y = run
        .top_y_q
        .iter()
        .map(|q| q.to_meters())
        .fold(f64::NEG_INFINITY, f64::max);
    if !base_y.is_finite() || !top_y.is_finite() || top_y - base_y < 5.5 {
        return None;
    }

    let height_m = top_y - base_y;
    let tier_count: u8 = if height_m >= 24.0 {
        3
    } else if height_m >= 14.0 {
        2
    } else {
        1
    };
    let arch_span_m = if detail.total_length_m >= 40.0 {
        9.0
    } else if detail.total_length_m >= 20.0 {
        8.0
    } else {
        7.0
    };
    let recess_depth_m = if height_m >= 18.0 { 1.1 } else { 0.95 };

    let wall_spec = ArcadeWallSpec {
        id: run.id.clone(),
        district_id: "retaining_upgrade".to_string(),
        polyline_xz: poly,
        base_elevation_m: base_y,
        top_elevation_m: top_y,
        max_blank_run_m: arcade::ARCADE_MAX_BLANK_WALL_RUN_M,
        arch_span_m,
        recess_depth_m,
        tier_count,
        buttress_spacing_m: arch_span_m,
        passable_arch_ids: Vec::new(),
        material_palette: "aldermere_warm_limestone".to_string(),
        module_asset_ids: vec![detail.module_hint.clone()],
    };

    let mut eff_clearance = clearance.clone();
    eff_clearance.wall_thickness_m = eff_clearance
        .wall_thickness_m
        .max(run.thickness_q.to_meters())
        .max(arcade::ARCADE_MIN_WALL_THICKNESS_M);

    arcade::solve_arcade_runs(&wall_spec, openings, &eff_clearance)
        .into_iter()
        .next()
}

/// Verify that NO solid backing segment of any [`arcade::SolvedArcadeRun`] blocks the passable
/// under-bridge / under-vault clearance of any crossing lower-layer street in `streets`.
pub fn arcade_runs_preserve_underbridge_clearances(
    runs: &[arcade::SolvedArcadeRun],
    streets: &StreetGraph,
    field: &dyn MacroField,
) -> bool {
    let mut sorted_edges: Vec<&StreetEdge> = streets.edges.iter().collect();
    sorted_edges.sort_by(|a, b| a.id.cmp(&b.id));
    let corridors = collect_underpass_corridors(streets, &sorted_edges, field);
    if corridors.is_empty() {
        return true;
    }

    for run in runs {
        for seg in &run.solid_backing_segments {
            let ax = seg.start_xz_q[0].to_meters();
            let az = seg.start_xz_q[1].to_meters();
            let bx = seg.end_xz_q[0].to_meters();
            let bz = seg.end_xz_q[1].to_meters();
            let lo_y = seg.lo_y_q.to_meters();
            let hi_y = seg.hi_y_q.to_meters();
            for frac in [0.0, 0.5, 1.0] {
                let x = ax + (bx - ax) * frac;
                let z = az + (bz - az) * frac;
                if point_blocks_underpass_corridor(x, z, lo_y, hi_y, &corridors, 0.0) {
                    return false;
                }
            }
        }
    }
    true
}

/// Verify that NO [`RetainingWallRun`] blocks the passable under-bridge / under-vault clearance
/// of any crossing lower-layer street or vaulted passageway in `streets`.
pub fn retaining_runs_preserve_underbridge_clearances(
    runs: &[RetainingWallRun],
    streets: &StreetGraph,
    field: &dyn MacroField,
) -> bool {
    let mut sorted_edges: Vec<&StreetEdge> = streets.edges.iter().collect();
    sorted_edges.sort_by(|a, b| a.id.cmp(&b.id));
    let corridors = collect_underpass_corridors(streets, &sorted_edges, field);
    if corridors.is_empty() {
        return true;
    }

    for run in runs {
        for idx in 0..run.points_xz_q.len() {
            let x = run.points_xz_q[idx][0].to_meters();
            let z = run.points_xz_q[idx][1].to_meters();
            let base_y = run.base_y_q[idx].to_meters();
            let top_y = run.top_y_q[idx].to_meters();
            if point_blocks_underpass_corridor(x, z, base_y, top_y, &corridors, 0.0) {
                return false;
            }
        }
    }
    true
}

/// Compute a canonical order-invariant FIPS 180-4 SHA-256 digest over a slice of [`RetainingWallRun`]s.
pub fn retaining_runs_digest(runs: &[RetainingWallRun]) -> [u8; 32] {
    let mut sorted: Vec<&RetainingWallRun> = runs.iter().collect();
    sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut h = Sha256::new();
    h.update(b"SEED_RETAINING_V5");
    h.update(&(sorted.len() as u64).to_le_bytes());
    for r in sorted {
        h.update(&(r.id.len() as u32).to_le_bytes());
        h.update(r.id.as_bytes());
        h.update(&[boundary_mode_code(r.mode)]);
        h.update(&r.thickness_q.0.to_le_bytes());
        h.update(&r.material.0.to_le_bytes());
        h.update(&[u8::from(r.has_buttresses)]);
        let weep_bits = if r.drain_weep_interval_m == 0.0 {
            0.0_f32.to_bits()
        } else {
            r.drain_weep_interval_m.to_bits()
        };
        h.update(&weep_bits.to_le_bytes());
        h.update(&r.owner_id.to_le_bytes());
        h.update(&(r.points_xz_q.len() as u32).to_le_bytes());
        for i in 0..r.points_xz_q.len() {
            h.update(&r.points_xz_q[i][0].0.to_le_bytes());
            h.update(&r.points_xz_q[i][1].0.to_le_bytes());
            h.update(&r.top_y_q[i].0.to_le_bytes());
            h.update(&r.base_y_q[i].0.to_le_bytes());
        }
    }
    h.finalize()
}

// ---------------------------------------------------------------------------
// Internal Sample & Underpass Corridor Structures
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct WallProfileSample {
    x: f64,
    z: f64,
    top_y_m: f64,
    base_y_m: f64,
    drop_m: f64,
    is_sharp_bend: bool,
}

/// 3D passable corridor beneath an elevated bridge or through a vaulted passage / rock arch.
#[derive(Debug, Clone)]
struct UnderpassCorridor {
    edge_id: String,
    waypoints_xyz: Vec<[f64; 3]>,
    half_width_m: f64,
    headroom_m: f64,
}

fn collect_underpass_corridors(
    streets: &StreetGraph,
    sorted_edges: &[&StreetEdge],
    field: &dyn MacroField,
) -> Vec<UnderpassCorridor> {
    let mut corridors = Vec::new();
    let crossings = detect_multilayer_crossings(streets);

    // 1. Every lower-layer edge involved in an explicit multi-layer crossing.
    let mut added_ids: Vec<String> = Vec::new();
    for cr in &crossings {
        if added_ids.contains(&cr.under_edge_id) {
            continue;
        }
        if let Some(edge) = sorted_edges.iter().find(|e| e.id == cr.under_edge_id) {
            let pts: Vec<[f64; 3]> = edge
                .waypoints_q
                .iter()
                .map(|p| [p[0].to_meters(), p[1].to_meters(), p[2].to_meters()])
                .collect();
            if pts.len() >= 2 {
                let headroom = cr
                    .clear_headroom_q
                    .to_meters()
                    .max(MIN_PEDESTRIAN_CLEARANCE_Q.to_meters() + 1.0);
                corridors.push(UnderpassCorridor {
                    edge_id: edge.id.clone(),
                    waypoints_xyz: pts,
                    half_width_m: (edge.width_q.to_meters() * 0.5).max(2.0),
                    headroom_m: headroom,
                });
                added_ids.push(edge.id.clone());
            }
        }
    }

    // 2. Named vaulted passageways / under-bridge / rock arch trails on layer 0.
    for edge in sorted_edges {
        if added_ids.contains(&edge.id) {
            continue;
        }
        let lower = edge.id.to_ascii_lowercase();
        let is_passage = lower.contains("vaulted")
            || lower.contains("passage")
            || lower.contains("under")
            || lower.contains("arch")
            || lower.contains("tunnel")
            || edge.clearance_above_q < Q::MAX;
        if is_passage && edge.layer <= 0 && edge.waypoints_q.len() >= 2 {
            let pts: Vec<[f64; 3]> = edge
                .waypoints_q
                .iter()
                .map(|p| [p[0].to_meters(), p[1].to_meters(), p[2].to_meters()])
                .collect();
            let headroom = if edge.clearance_above_q < Q::MAX {
                edge.clearance_above_q.to_meters().max(3.5)
            } else {
                4.5
            };
            corridors.push(UnderpassCorridor {
                edge_id: edge.id.clone(),
                waypoints_xyz: pts,
                half_width_m: (edge.width_q.to_meters() * 0.5).max(2.0),
                headroom_m: headroom,
            });
            added_ids.push(edge.id.clone());
        }
    }

    // 3. Open central span beneath every elevated bridge (`t in [0.18, 0.82]` along bridge).
    for edge in sorted_edges {
        if edge.waypoints_q.len() < 2 {
            continue;
        }
        let lower = edge.id.to_ascii_lowercase();
        let elevated_hint = edge.layer > 0
            || lower.contains("bridge")
            || lower.contains("viaduct")
            || lower.contains("overpass");
        if !elevated_hint {
            continue;
        }
        let total_len = polyline_len_q(&edge.waypoints_q);
        if total_len < 6.0 {
            continue;
        }
        let mut span_pts = Vec::new();
        let steps = 8_usize;
        for k in 0..=steps {
            let t = 0.20 + 0.60 * (k as f64) / (steps as f64);
            let p = sample_polyline_q(&edge.waypoints_q, t * total_len);
            let ground_y = field.sample_macro(p[0], p[2]).elevation;
            let soffit_y = p[1] - BRIDGE_DECK_THICKNESS_Q.to_meters();
            if soffit_y - ground_y >= MIN_PEDESTRIAN_CLEARANCE_Q.to_meters() {
                span_pts.push([p[0], ground_y, p[2]]);
            }
        }
        if span_pts.len() >= 2 {
            let max_headroom = span_pts
                .iter()
                .map(|p| {
                    let deck_y = nearest_point_y_on_q_polyline(&edge.waypoints_q, p[0], p[2]);
                    (deck_y - BRIDGE_DECK_THICKNESS_Q.to_meters() - p[1]).max(3.0)
                })
                .fold(3.0_f64, f64::max);
            corridors.push(UnderpassCorridor {
                edge_id: format!("under_span_{}", edge.id),
                waypoints_xyz: span_pts,
                half_width_m: (edge.width_q.to_meters() * 0.5).max(2.5),
                headroom_m: max_headroom,
            });
        }
    }

    corridors.sort_by(|a, b| a.edge_id.cmp(&b.edge_id));
    corridors
}

fn point_blocks_underpass_corridor(
    x: f64,
    z: f64,
    base_y: f64,
    top_y: f64,
    corridors: &[UnderpassCorridor],
    extra_buffer_m: f64,
) -> bool {
    for corr in corridors {
        let clear_r = corr.half_width_m + extra_buffer_m;
        for seg in corr.waypoints_xyz.windows(2) {
            let a = seg[0];
            let b = seg[1];
            let d_xz = point_to_segment_distance_2d([x, z], [a[0], a[2]], [b[0], b[2]]);
            if d_xz < clear_r {
                let vx = b[0] - a[0];
                let vz = b[2] - a[2];
                let l2 = vx * vx + vz * vz;
                let t_seg = if l2 > 1e-12 {
                    (((x - a[0]) * vx + (z - a[2]) * vz) / l2).clamp(0.0, 1.0)
                } else {
                    0.0
                };
                let floor_y = a[1] + t_seg * (b[1] - a[1]);
                let ceil_y = floor_y + corr.headroom_m;
                // Vertical overlap with the passable air tunnel `[floor_y + 0.2, ceil_y - 0.2]`.
                if top_y > floor_y + 0.20 && base_y < ceil_y - 0.20 {
                    return true;
                }
            }
        }
    }
    false
}

fn is_elevated_bridge_edge(
    edge: &StreetEdge,
    field: &dyn MacroField,
    corridors: &[UnderpassCorridor],
) -> bool {
    if edge.waypoints_q.len() < 2 {
        return false;
    }
    if edge.layer > 0 {
        return true;
    }
    let lower = edge.id.to_ascii_lowercase();
    if lower.contains("bridge") || lower.contains("viaduct") || lower.contains("overpass") {
        return true;
    }
    if edge.kind != StreetKind::SwitchbackBridge {
        return false;
    }
    // Check whether central portion of this SwitchbackBridge spans high above ground or another street.
    let total_len = polyline_len_q(&edge.waypoints_q);
    if total_len < 4.0 {
        return false;
    }
    let mid = sample_polyline_q(&edge.waypoints_q, 0.5 * total_len);
    let ground_y = field.sample_macro(mid[0], mid[2]).elevation;
    if mid[1] - ground_y >= BRIDGE_ELEVATED_CLEARANCE_M {
        return true;
    }
    corridors
        .iter()
        .any(|c| c.edge_id == format!("under_span_{}", edge.id))
}

// ---------------------------------------------------------------------------
// Source 1: Explicit `BoundaryMode::RetainingWall` CliffEdgeSpec Polylines
// ---------------------------------------------------------------------------

fn sample_explicit_cliff_wall(
    cliff: &CliffEdgeSpec,
    parcels: &[&SolvedParcel],
    edges: &[&StreetEdge],
    field: &dyn MacroField,
) -> Vec<WallProfileSample> {
    let dense = densify_polyline_2d(&cliff.polyline_xz, RETAINING_SEGMENT_STEP_M);
    let embed_m = q_to_meters(PLINTH_EMBED_Q);
    let mut out = Vec::with_capacity(dense.len());

    for (i, &[x, z]) in dense.iter().enumerate() {
        let normal = polyline_normal_at(&dense, i);
        let p_left = [x + normal[0] * 1.8, z + normal[1] * 1.8];
        let p_right = [x - normal[0] * 1.8, z - normal[1] * 1.8];

        let e_c = sample_effective_surface(x, z, parcels, edges, field);
        let e_l = sample_effective_surface(p_left[0], p_left[1], parcels, edges, field);
        let e_r = sample_effective_surface(p_right[0], p_right[1], parcels, edges, field);

        let mut hi_m = e_c.max(e_l).max(e_r);
        let mut lo_m = e_c.min(e_l).min(e_r);

        // Honor explicitly authored top/toe profile elevations when local terrain is flatter.
        if let Some(auth_top) = cliff.top_profile.elevation_m {
            if hi_m < auth_top && (auth_top - hi_m) <= 12.0 {
                hi_m = auth_top;
            }
        }
        if let Some(auth_toe) = cliff.toe_profile.elevation_m {
            if lo_m > auth_toe && (lo_m - auth_toe) <= 12.0 {
                lo_m = auth_toe;
            }
        }
        if hi_m - lo_m < MIN_RETAINING_DROP_M {
            if let (Some(t), Some(b)) = (
                cliff.top_profile.elevation_m,
                cliff.toe_profile.elevation_m,
            ) {
                if t > b + 0.5 {
                    hi_m = t;
                    lo_m = b;
                } else {
                    hi_m = lo_m + MIN_RETAINING_DROP_M;
                }
            } else {
                hi_m = lo_m + MIN_RETAINING_DROP_M;
            }
        }

        let drop_m = (hi_m - lo_m).max(MIN_RETAINING_DROP_M);
        let top_lip = if drop_m >= PARAPET_DROP_THRESHOLD_M {
            q_to_meters(PARAPET_HEIGHT_Q)
        } else {
            q_to_meters(CURB_COPING_HEIGHT_Q)
        };
        let is_sharp_bend = polyline_is_sharp_bend(&dense, i);
        out.push(WallProfileSample {
            x,
            z,
            top_y_m: hi_m + top_lip,
            base_y_m: lo_m - embed_m,
            drop_m,
            is_sharp_bend,
        });
    }

    out
}

fn resolve_cliff_wall_thickness(cliff: &CliffEdgeSpec, samples: &[WallProfileSample]) -> Q {
    let max_drop = samples.iter().map(|s| s.drop_m).fold(0.0_f64, f64::max);
    let hint = cliff
        .top_profile
        .influence_width_m
        .max(cliff.toe_profile.influence_width_m);
    let base_m = if hint >= 0.5 {
        hint.clamp(0.6, 2.6)
    } else if max_drop >= 5.0 {
        1.8
    } else if max_drop >= 2.5 {
        1.25
    } else {
        0.9
    };
    meters_to_q(base_m)
        .unwrap_or(MIN_RETAINING_THICKNESS_Q)
        .clamp(MIN_RETAINING_THICKNESS_Q, MAX_RETAINING_THICKNESS_Q)
}

// ---------------------------------------------------------------------------
// Source 2: Stepped Parcel-to-Parcel & Parcel-to-Street Elevation Jumps
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn build_parcel_retaining_runs(
    parcel: &SolvedParcel,
    all_parcels: &[&SolvedParcel],
    all_edges: &[&StreetEdge],
    protected: &[ProtectedVolume],
    corridors: &[UnderpassCorridor],
    existing_walls: &[Vec<[f64; 2]>],
    field: &dyn MacroField,
) -> Vec<(RetainingWallRun, RetainingWallDetail)> {
    let mut out = Vec::new();
    let n = parcel.polygon_xz.len();
    if n < 3 {
        return out;
    }

    let ccw = polygon_signed_area_xz(&parcel.polygon_xz) > 0.0;
    let p_y = parcel.elevation_q.to_meters();
    let embed_m = q_to_meters(PLINTH_EMBED_Q);
    let ent_xz = [
        parcel.entrance_xyz_q[0].to_meters(),
        parcel.entrance_xyz_q[2].to_meters(),
    ];

    for e_idx in 0..n {
        let a = parcel.polygon_xz[e_idx];
        let b = parcel.polygon_xz[(e_idx + 1) % n];
        let edge_len = dist_2d(a, b);
        if edge_len < MIN_RETAINING_RUN_LENGTH_M {
            continue;
        }
        let dx = (b[0] - a[0]) / edge_len;
        let dz = (b[1] - a[1]) / edge_len;
        // Outward unit normal for polygon winding.
        let mut outward = if ccw { [dz, -dx] } else { [-dz, dx] };
        let mid = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
        if point_in_polygon_xz(
            mid[0] + outward[0] * 0.25,
            mid[1] + outward[1] * 0.25,
            &parcel.polygon_xz,
        ) {
            outward = [-outward[0], -outward[1]];
        }

        let is_frontage = (parcel.frontage_edge as usize) == e_idx;
        let steps = (edge_len / RETAINING_SEGMENT_STEP_M).ceil().max(2.0) as usize;

        let mut samples_parcel_step: Vec<Option<WallProfileSample>> = Vec::with_capacity(steps + 1);
        let mut samples_street_step: Vec<Option<WallProfileSample>> = Vec::with_capacity(steps + 1);
        let mut samples_hillside: Vec<Option<WallProfileSample>> = Vec::with_capacity(steps + 1);

        for k in 0..=steps {
            let t = (k as f64) / (steps as f64);
            let px = a[0] + (b[0] - a[0]) * t;
            let pz = a[1] + (b[1] - a[1]) * t;

            // Leave doorway stair opening on frontage edge right at the parcel entrance.
            if is_frontage && dist_2d([px, pz], ent_xz) < ENTRANCE_STAIR_GAP_HALF_M {
                samples_parcel_step.push(None);
                samples_street_step.push(None);
                samples_hillside.push(None);
                continue;
            }

            // Probe just outside the parcel edge (`1.25 m` outward).
            let ox = px + outward[0] * 1.25;
            let oz = pz + outward[1] * 1.25;
            let wall_x = px + outward[0] * 0.35;
            let wall_z = pz + outward[1] * 0.35;

            // Skip if an explicit retaining wall already covers this exact edge.
            if point_near_any_polyline([wall_x, wall_z], existing_walls, 2.0) {
                samples_parcel_step.push(None);
                samples_street_step.push(None);
                samples_hillside.push(None);
                continue;
            }

            // Check 1: Neighbor parcel across this edge.
            let nbr_y = find_neighbor_parcel_elevation(parcel, [ox, oz], outward, all_parcels);
            // Check 2: Adjacent street across this edge.
            let street_y = find_adjacent_street_y([ox, oz], p_y, all_edges);
            // Check 3: Natural ground outside.
            let nat_y = field.sample_macro(ox, oz).elevation;

            if let Some(ny) = nbr_y {
                let drop = p_y - ny;
                // Only emit from the HIGHER parcel facing the LOWER parcel (zero duplicate walls!).
                if drop >= MIN_RETAINING_DROP_M {
                    let parapet = if drop >= PARAPET_DROP_THRESHOLD_M {
                        q_to_meters(PARAPET_HEIGHT_Q)
                    } else {
                        q_to_meters(CURB_COPING_HEIGHT_Q)
                    };
                    samples_parcel_step.push(Some(WallProfileSample {
                        x: wall_x,
                        z: wall_z,
                        top_y_m: p_y + parapet,
                        base_y_m: ny - embed_m,
                        drop_m: drop,
                        is_sharp_bend: k == 0 || k == steps,
                    }));
                    samples_street_step.push(None);
                    samples_hillside.push(None);
                    continue;
                }
            }

            if let Some(sy) = street_y {
                let drop = p_y - sy;
                if drop >= MIN_RETAINING_DROP_M {
                    let parapet = if drop >= PARAPET_DROP_THRESHOLD_M && !is_frontage {
                        q_to_meters(PARAPET_HEIGHT_Q)
                    } else {
                        q_to_meters(CURB_COPING_HEIGHT_Q)
                    };
                    samples_parcel_step.push(None);
                    samples_street_step.push(Some(WallProfileSample {
                        x: wall_x,
                        z: wall_z,
                        top_y_m: p_y + parapet,
                        base_y_m: sy - embed_m,
                        drop_m: drop,
                        is_sharp_bend: k == 0 || k == steps,
                    }));
                    samples_hillside.push(None);
                    continue;
                } else if !is_frontage && (sy - p_y) >= MIN_RETAINING_DROP_M {
                    // Street is higher than this parcel's side/back edge -> retaining wall along street drop.
                    let rise = sy - p_y;
                    samples_parcel_step.push(None);
                    samples_street_step.push(Some(WallProfileSample {
                        x: wall_x,
                        z: wall_z,
                        top_y_m: sy + q_to_meters(CURB_COPING_HEIGHT_Q),
                        base_y_m: p_y - embed_m,
                        drop_m: rise,
                        is_sharp_bend: k == 0 || k == steps,
                    }));
                    samples_hillside.push(None);
                    continue;
                }
            }

            // Hillside drop or localized uphill cut along an exposed parcel boundary.
            if nbr_y.is_none() {
                let down_drop = p_y - nat_y;
                let up_cut = nat_y - p_y;
                if down_drop >= MIN_RETAINING_DROP_M {
                    let parapet = if down_drop >= PARAPET_DROP_THRESHOLD_M && !is_frontage {
                        q_to_meters(PARAPET_HEIGHT_Q)
                    } else {
                        q_to_meters(CURB_COPING_HEIGHT_Q)
                    };
                    samples_parcel_step.push(None);
                    samples_street_step.push(None);
                    samples_hillside.push(Some(WallProfileSample {
                        x: wall_x,
                        z: wall_z,
                        top_y_m: p_y + parapet,
                        base_y_m: nat_y - embed_m,
                        drop_m: down_drop,
                        is_sharp_bend: k == 0 || k == steps,
                    }));
                    continue;
                } else if !is_frontage && up_cut >= MIN_RETAINING_DROP_M {
                    samples_parcel_step.push(None);
                    samples_street_step.push(None);
                    samples_hillside.push(Some(WallProfileSample {
                        x: wall_x,
                        z: wall_z,
                        top_y_m: nat_y + q_to_meters(CURB_COPING_HEIGHT_Q),
                        base_y_m: p_y - embed_m,
                        drop_m: up_cut,
                        is_sharp_bend: k == 0 || k == steps,
                    }));
                    continue;
                }
            }

            samples_parcel_step.push(None);
            samples_street_step.push(None);
            samples_hillside.push(None);
        }

        // Flush contiguous runs for each category on this edge.
        for (cat, suffix, opt_samples, module_hint) in [
            (
                RetainingRunCategory::ParcelToParcelStep,
                "pstep",
                samples_parcel_step,
                "mc13_parcel_terrace_wall",
            ),
            (
                RetainingRunCategory::ParcelToStreetStep,
                "sstep",
                samples_street_step,
                "mc11_street_retaining_wall",
            ),
            (
                RetainingRunCategory::ParcelHillsideEdge,
                "hill",
                samples_hillside,
                "mc13_hillside_retaining_wall",
            ),
        ] {
            for (sub_i, chunk) in split_optional_samples(&opt_samples).into_iter().enumerate() {
                let max_d = chunk.iter().map(|s| s.drop_m).fold(0.0_f64, f64::max);
                let thick_m = if max_d >= 4.0 {
                    1.4
                } else if max_d >= 2.0 {
                    1.0
                } else {
                    0.75
                };
                let thick_q = meters_to_q(thick_m)
                    .unwrap_or(MIN_RETAINING_THICKNESS_Q)
                    .clamp(MIN_RETAINING_THICKNESS_Q, MAX_RETAINING_THICKNESS_Q);
                let base_id = format!("rw_parcel_{}_e{}_{}_{:02}", parcel.parcel_id, e_idx, suffix, sub_i);
                let emitted = split_and_emit_runs(
                    &base_id,
                    cat,
                    &chunk,
                    thick_q,
                    ReliefMaterialId::RETAINING_MASONRY,
                    module_hint,
                    false,
                    protected,
                    corridors,
                    None,
                );
                out.extend(emitted);
            }
        }
    }

    out
}

fn find_neighbor_parcel_elevation(
    self_parcel: &SolvedParcel,
    probe_xz: [f64; 2],
    outward: [f64; 2],
    all_parcels: &[&SolvedParcel],
) -> Option<f64> {
    let probes = [
        probe_xz,
        [probe_xz[0] + outward[0] * 1.5, probe_xz[1] + outward[1] * 1.5],
        [probe_xz[0] + outward[0] * 3.0, probe_xz[1] + outward[1] * 3.0],
    ];
    for p in probes {
        for other in all_parcels {
            if other.parcel_id == self_parcel.parcel_id {
                continue;
            }
            if point_in_polygon_xz(p[0], p[1], &other.polygon_xz) {
                return Some(other.elevation_q.to_meters());
            }
        }
    }
    None
}

fn find_adjacent_street_y(
    probe_xz: [f64; 2],
    ref_y_m: f64,
    all_edges: &[&StreetEdge],
) -> Option<f64> {
    let mut best: Option<(f64, f64)> = None;
    for edge in all_edges {
        if edge.layer > 0 {
            continue;
        }
        let reach = (edge.width_q.to_meters() * 0.5 + 2.5).max(4.0);
        for seg in edge.waypoints_q.windows(2) {
            let a = [seg[0][0].to_meters(), seg[0][2].to_meters()];
            let b = [seg[1][0].to_meters(), seg[1][2].to_meters()];
            let d = point_to_segment_distance_2d(probe_xz, a, b);
            if d <= reach {
                let vx = b[0] - a[0];
                let vz = b[1] - a[1];
                let l2 = vx * vx + vz * vz;
                let t = if l2 > 1e-12 {
                    (((probe_xz[0] - a[0]) * vx + (probe_xz[1] - a[1]) * vz) / l2).clamp(0.0, 1.0)
                } else {
                    0.0
                };
                let sy = seg[0][1].to_meters() + t * (seg[1][1].to_meters() - seg[0][1].to_meters());
                if (sy - ref_y_m).abs() <= 14.0 {
                    if best.map(|(bd, _)| d < bd).unwrap_or(true) {
                        best = Some((d, sy));
                    }
                }
            }
        }
    }
    best.map(|(_, y)| y)
}

// ---------------------------------------------------------------------------
// Source 3: Climbing Street Switchbacks & Side-Slope Retaining Walls
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn build_street_retaining_runs(
    edge: &StreetEdge,
    parcels: &[&SolvedParcel],
    all_edges: &[&StreetEdge],
    protected: &[ProtectedVolume],
    corridors: &[UnderpassCorridor],
    existing_walls: &[Vec<[f64; 2]>],
    field: &dyn MacroField,
) -> Vec<(RetainingWallRun, RetainingWallDetail)> {
    let mut out = Vec::new();
    if edge.waypoints_q.len() < 2 {
        return out;
    }

    let dense_xyz = densify_polyline_3d_q(&edge.waypoints_q, RETAINING_SEGMENT_STEP_M);
    if dense_xyz.len() < 2 {
        return out;
    }
    let dense_2d: Vec<[f64; 2]> = dense_xyz.iter().map(|p| [p[0], p[2]]).collect();
    let half_w = (edge.width_q.to_meters() * 0.5).max(2.0);
    let offset_m = half_w + 0.55;
    let embed_m = q_to_meters(PLINTH_EMBED_Q);
    let is_switchback = edge.kind == StreetKind::SwitchbackBridge
        || edge.kind == StreetKind::StairStreet
        || edge.grade > 0.08;

    for (side_tag, sign) in [("L", 1.0_f64), ("R", -1.0_f64)] {
        let mut opt_samples: Vec<Option<WallProfileSample>> = Vec::with_capacity(dense_xyz.len());
        let mut any_sharp = false;

        for i in 0..dense_xyz.len() {
            let p = dense_xyz[i];
            let n = polyline_normal_at(&dense_2d, i);
            let wx = p[0] + n[0] * offset_m * sign;
            let wz = p[2] + n[1] * offset_m * sign;

            // Skip inside parcel pads, near existing walls, or crossing another street deck.
            if parcels.iter().any(|par| point_in_polygon_xz(wx, wz, &par.polygon_xz)) {
                opt_samples.push(None);
                continue;
            }
            if point_near_any_polyline([wx, wz], existing_walls, 2.0) {
                opt_samples.push(None);
                continue;
            }
            if point_hits_other_street([wx, wz], p[1], &edge.id, all_edges) {
                opt_samples.push(None);
                continue;
            }

            let ground_y = field.sample_macro(wx, wz).elevation;
            let down_drop = p[1] - ground_y;
            let up_cut = ground_y - p[1];
            let sharp = polyline_is_sharp_bend(&dense_2d, i);
            if sharp {
                any_sharp = true;
            }

            if down_drop >= MIN_RETAINING_DROP_M {
                let parapet = if down_drop >= PARAPET_DROP_THRESHOLD_M || is_switchback {
                    q_to_meters(PARAPET_HEIGHT_Q)
                } else {
                    q_to_meters(CURB_COPING_HEIGHT_Q)
                };
                opt_samples.push(Some(WallProfileSample {
                    x: wx,
                    z: wz,
                    top_y_m: p[1] + parapet,
                    base_y_m: ground_y - embed_m,
                    drop_m: down_drop,
                    is_sharp_bend: sharp,
                }));
            } else if up_cut >= 1.25 {
                opt_samples.push(Some(WallProfileSample {
                    x: wx,
                    z: wz,
                    top_y_m: ground_y + q_to_meters(CURB_COPING_HEIGHT_Q),
                    base_y_m: p[1] - embed_m,
                    drop_m: up_cut,
                    is_sharp_bend: sharp,
                }));
            } else {
                opt_samples.push(None);
            }
        }

        for (sub_i, chunk) in split_optional_samples(&opt_samples).into_iter().enumerate() {
            let max_d = chunk.iter().map(|s| s.drop_m).fold(0.0_f64, f64::max);
            let thick_m = if any_sharp || max_d >= 4.0 {
                1.35
            } else if max_d >= 2.0 {
                1.0
            } else {
                0.75
            };
            let thick_q = meters_to_q(thick_m)
                .unwrap_or(MIN_RETAINING_THICKNESS_Q)
                .clamp(MIN_RETAINING_THICKNESS_Q, MAX_RETAINING_THICKNESS_Q);
            let base_id = format!("rw_street_{}_{}_{:02}", edge.id, side_tag, sub_i);
            let module_hint = if edge.kind == StreetKind::StairStreet {
                "mc09_stair_parapet_retaining_wall"
            } else if is_switchback {
                "mc13_switchback_buttress_wall"
            } else {
                "mc11_street_terrace_wall"
            };
            let emitted = split_and_emit_runs(
                &base_id,
                RetainingRunCategory::ClimbingStreetWall,
                &chunk,
                thick_q,
                ReliefMaterialId::RETAINING_MASONRY,
                module_hint,
                any_sharp && max_d >= 1.5,
                protected,
                corridors,
                None,
            );
            out.extend(emitted);
        }
    }

    out
}

fn point_hits_other_street(
    pt: [f64; 2],
    y_m: f64,
    self_edge_id: &str,
    all_edges: &[&StreetEdge],
) -> bool {
    for other in all_edges {
        if other.id == self_edge_id || other.layer > 0 {
            continue;
        }
        let hw = (other.width_q.to_meters() * 0.5).max(1.5);
        for seg in other.waypoints_q.windows(2) {
            let a = [seg[0][0].to_meters(), seg[0][2].to_meters()];
            let b = [seg[1][0].to_meters(), seg[1][2].to_meters()];
            if point_to_segment_distance_2d(pt, a, b) < hw {
                let oy = 0.5 * (seg[0][1].to_meters() + seg[1][1].to_meters());
                if (oy - y_m).abs() < 2.2 {
                    return true;
                }
            }
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Source 4: Vaulted Bridge Abutments & Wing-Walls (Preserving Under-Bridge Clearance!)
// ---------------------------------------------------------------------------

fn build_bridge_abutment_runs(
    edge: &StreetEdge,
    protected: &[ProtectedVolume],
    corridors: &[UnderpassCorridor],
    field: &dyn MacroField,
) -> Vec<(RetainingWallRun, RetainingWallDetail)> {
    let mut out = Vec::new();
    let total_len = polyline_len_q(&edge.waypoints_q);
    if total_len < 3.0 {
        return out;
    }

    let half_w = (edge.width_q.to_meters() * 0.5).max(2.5);
    let embed_m = q_to_meters(PLINTH_EMBED_Q);
    let abut_len = BRIDGE_ABUTMENT_RUN_LEN_M.min(total_len * 0.22).max(1.5);
    let self_under_span = format!("under_span_{}", edge.id);

    // Emit start abutment (0..abut_len) and end abutment (total_len - abut_len..total_len)
    // on BOTH left and right flanks as splayed masonry wing-walls.
    let ends: [(&str, f64, f64); 2] = [
        ("start", 0.0, abut_len),
        ("end", (total_len - abut_len).max(0.0), total_len),
    ];

    for (end_tag, s0, s1) in ends {
        if s1 - s0 < 1.0 {
            continue;
        }
        let p0 = sample_polyline_q(&edge.waypoints_q, s0);
        let p1 = sample_polyline_q(&edge.waypoints_q, s1);
        let tx = p1[0] - p0[0];
        let tz = p1[2] - p0[2];
        let seg_len = (tx * tx + tz * tz).sqrt();
        if seg_len < 0.5 {
            continue;
        }
        let ux = tx / seg_len;
        let uz = tz / seg_len;
        let nx = -uz;
        let nz = ux;

        for (side_tag, sign) in [("L", 1.0_f64), ("R", -1.0_f64)] {
            let steps = 3_usize;
            let mut samples = Vec::with_capacity(steps + 1);
            for k in 0..=steps {
                let u = (k as f64) / (steps as f64);
                let s = s0 + (s1 - s0) * u;
                let cp = sample_polyline_q(&edge.waypoints_q, s);
                // Splay wing-wall slightly outward away from the span mouth.
                let splay_t = if end_tag == "start" { 1.0 - u } else { u };
                let lat = half_w + 0.5 + 0.65 * splay_t;
                let wx = cp[0] + nx * lat * sign;
                let wz = cp[2] + nz * lat * sign;
                let ground_y = field.sample_macro(wx, wz).elevation;
                let drop_m = (cp[1] - ground_y).max(1.2);
                let base_y = ground_y.min(cp[1] - 1.2) - embed_m;
                samples.push(WallProfileSample {
                    x: wx,
                    z: wz,
                    top_y_m: cp[1] + q_to_meters(PARAPET_HEIGHT_Q),
                    base_y_m: base_y,
                    drop_m,
                    is_sharp_bend: k == 0 || k == steps,
                });
            }

            let base_id = format!("rw_abutment_{}_{}_{}", edge.id, end_tag, side_tag);
            let emitted = split_and_emit_runs(
                &base_id,
                RetainingRunCategory::BridgeAbutment,
                &samples,
                BRIDGE_ABUTMENT_THICKNESS_Q,
                ReliefMaterialId::BRIDGE_MASONRY,
                "mc05_bridge_abutment_wingwall",
                true,
                protected,
                corridors,
                Some(&self_under_span),
            );
            out.extend(emitted);
        }
    }

    out
}

// ---------------------------------------------------------------------------
// Protected-Volume & Underpass Clipping + Detail Assembly
// ---------------------------------------------------------------------------

#[allow(clippy::too_many_arguments)]
fn split_and_emit_runs(
    base_id: &str,
    category: RetainingRunCategory,
    samples: &[WallProfileSample],
    thickness_q: Q,
    material: ReliefMaterialId,
    module_hint: &str,
    force_buttresses: bool,
    protected: &[ProtectedVolume],
    corridors: &[UnderpassCorridor],
    ignore_corridor_id: Option<&str>,
) -> Vec<(RetainingWallRun, RetainingWallDetail)> {
    if samples.len() < 2 {
        return Vec::new();
    }

    // Filter points that violate ProtectedVolumes or underpass corridors, splitting into clean sub-runs.
    let mut sub_runs: Vec<Vec<WallProfileSample>> = Vec::new();
    let mut current: Vec<WallProfileSample> = Vec::new();

    for &s in samples {
        let pv_hit = sample_intrudes_protected(s, protected);
        let underpass_hit = corridors.iter().any(|c| {
            if ignore_corridor_id == Some(c.edge_id.as_str()) {
                return false;
            }
            point_blocks_underpass_corridor(
                s.x,
                s.z,
                s.base_y_m,
                s.top_y_m,
                std::slice::from_ref(c),
                UNDERPASS_HORIZONTAL_BUFFER_M,
            )
        });

        if pv_hit || underpass_hit {
            if current.len() >= 2 {
                sub_runs.push(std::mem::take(&mut current));
            } else {
                current.clear();
            }
        } else {
            current.push(s);
        }
    }
    if current.len() >= 2 {
        sub_runs.push(current);
    }

    let multi = sub_runs.len() > 1;
    let mut out = Vec::with_capacity(sub_runs.len());

    for (idx, chunk) in sub_runs.into_iter().enumerate() {
        let run_len_m = samples_length_m(&chunk);
        if run_len_m < MIN_RETAINING_RUN_LENGTH_M {
            continue;
        }

        let id = if multi {
            format!("{base_id}_seg_{idx:02}")
        } else {
            base_id.to_string()
        };

        let mut points_xz_q = Vec::with_capacity(chunk.len());
        let mut top_y_q = Vec::with_capacity(chunk.len());
        let mut base_y_q = Vec::with_capacity(chunk.len());
        let mut max_drop_m = 0.0_f64;
        let mut max_height_q = Q::ZERO;
        let mut has_sharp_bend = false;

        for s in &chunk {
            let xq = meters_to_q(s.x).unwrap_or(Q::ZERO);
            let zq = meters_to_q(s.z).unwrap_or(Q::ZERO);
            let tq = meters_to_q(s.top_y_m).unwrap_or(Q::ZERO);
            let bq = meters_to_q(s.base_y_m)
                .unwrap_or(Q::ZERO)
                .min(Q(tq.0.saturating_sub(PLINTH_EMBED_Q.0)));
            let hq = Q(tq.0.saturating_sub(bq.0));
            if hq > max_height_q {
                max_height_q = hq;
            }
            if s.drop_m > max_drop_m {
                max_drop_m = s.drop_m;
            }
            if s.is_sharp_bend {
                has_sharp_bend = true;
            }
            points_xz_q.push([xq, zq]);
            top_y_q.push(tq);
            base_y_q.push(bq);
        }

        let has_buttresses =
            force_buttresses || max_drop_m >= BUTTRESS_HEIGHT_THRESHOLD_M || (has_sharp_bend && max_drop_m >= 2.0);
        let drain_weep_interval_m: f32 = if max_drop_m >= 4.0 {
            2.5
        } else if max_drop_m >= 2.0 {
            3.5
        } else {
            4.5
        };

        let parapet = if max_drop_m >= PARAPET_DROP_THRESHOLD_M {
            Some(ParapetSpec {
                height_q: PARAPET_HEIGHT_Q,
                thickness_q: Q(900), // 0.45 m stone parapet wall
                has_crenellated_coping: matches!(
                    category,
                    RetainingRunCategory::ExplicitCliffWall | RetainingRunCategory::BridgeAbutment
                ),
                material: ReliefMaterialId::ASHLAR,
                module_hint: "mc13_stone_parapet_coping".to_string(),
            })
        } else {
            None
        };

        // Place concrete buttresses spaced ~4.5 m apart (and at sharp bends) where tall enough.
        let mut buttresses = Vec::new();
        if has_buttresses {
            let mut accum_m = 2.5_f64; // allow near start/bend
            for i in 0..chunk.len() {
                if i > 0 {
                    accum_m += dist_2d([chunk[i - 1].x, chunk[i - 1].z], [chunk[i].x, chunk[i].z]);
                }
                let place_here = (chunk[i].drop_m >= BUTTRESS_HEIGHT_THRESHOLD_M || chunk[i].is_sharp_bend)
                    && (accum_m >= 4.5 || (force_buttresses && (i == 0 || i + 1 == chunk.len())));
                if place_here {
                    accum_m = 0.0;
                    let proj_m = (chunk[i].drop_m * 0.18).clamp(0.75, 1.5);
                    buttresses.push(WallButtressPlacement {
                        point_index: i,
                        x_q: points_xz_q[i][0],
                        z_q: points_xz_q[i][1],
                        top_y_q: Q(top_y_q[i].0.saturating_sub(CURB_COPING_HEIGHT_Q.0)),
                        base_y_q: base_y_q[i],
                        projection_q: meters_to_q(proj_m).unwrap_or(Q(1_800)),
                        width_q: Q(1_600), // 0.80 m buttress face width
                    });
                }
            }
        }

        // Place concrete dry drainage weep-holes along wall base at `drain_weep_interval_m`.
        let mut weep_holes = Vec::new();
        let interval = f64::from(drain_weep_interval_m).max(1.0);
        let mut dist_since_weep = interval * 0.5;
        for i in 0..chunk.len() {
            if i > 0 {
                dist_since_weep += dist_2d([chunk[i - 1].x, chunk[i - 1].z], [chunk[i].x, chunk[i].z]);
            }
            if dist_since_weep >= interval {
                dist_since_weep = 0.0;
                let invert_y_q = Q(base_y_q[i].0.saturating_add(PLINTH_EMBED_Q.0 + Q(300).0))
                    .min(Q(top_y_q[i].0.saturating_sub(Q(400).0)));
                weep_holes.push(WeepHolePlacement {
                    x_q: points_xz_q[i][0],
                    z_q: points_xz_q[i][1],
                    invert_y_q,
                    diameter_q: Q(400), // 0.20 m stone weep drain opening
                });
            }
        }
        if weep_holes.is_empty() && !chunk.is_empty() {
            let mid = chunk.len() / 2;
            let invert_y_q = Q(base_y_q[mid].0.saturating_add(PLINTH_EMBED_Q.0 + Q(250).0))
                .min(top_y_q[mid]);
            weep_holes.push(WeepHolePlacement {
                x_q: points_xz_q[mid][0],
                z_q: points_xz_q[mid][1],
                invert_y_q,
                diameter_q: Q(400),
            });
        }

        let owner_id = retaining_owner_id(&id);
        let run = RetainingWallRun {
            id: id.clone(),
            mode: BoundaryMode::RetainingWall,
            points_xz_q,
            top_y_q,
            base_y_q,
            thickness_q,
            material,
            has_buttresses,
            drain_weep_interval_m,
            owner_id,
        };
        let mut detail = RetainingWallDetail {
            run_id: id,
            category,
            max_height_q,
            total_length_m: run_len_m,
            parapet,
            buttresses,
            weep_holes,
            module_hint: module_hint.to_string(),
            arcade_facade: None,
        };
        if category == RetainingRunCategory::ExplicitCliffWall
            && max_height_q.to_meters() >= 6.0
            && run_len_m >= 10.0
        {
            let clearance = arcade::ArcadeClearancePolicy::with_protected_volumes(protected.to_vec());
            detail.arcade_facade = build_retaining_run_arcade_facade(&run, &detail, &[], &clearance);
        }
        out.push((run, detail));
    }

    out
}

fn sample_intrudes_protected(s: WallProfileSample, protected: &[ProtectedVolume]) -> bool {
    let mid_y = 0.5 * (s.base_y_m + s.top_y_m);
    let ys = [s.base_y_m, mid_y, s.top_y_m];
    for vol in protected {
        for &y in &ys {
            if vol.contains_point(s.x, y, s.z) {
                return true;
            }
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Surface, Material & Polyline Helpers
// ---------------------------------------------------------------------------

fn sample_effective_surface(
    x: f64,
    z: f64,
    parcels: &[&SolvedParcel],
    edges: &[&StreetEdge],
    field: &dyn MacroField,
) -> f64 {
    for p in parcels {
        if point_in_polygon_xz(x, z, &p.polygon_xz) {
            return p.elevation_q.to_meters();
        }
    }
    for e in edges {
        if e.layer > 0 {
            continue;
        }
        let hw = (e.width_q.to_meters() * 0.5).max(2.0);
        for seg in e.waypoints_q.windows(2) {
            let a = [seg[0][0].to_meters(), seg[0][2].to_meters()];
            let b = [seg[1][0].to_meters(), seg[1][2].to_meters()];
            if point_to_segment_distance_2d([x, z], a, b) <= hw {
                let vx = b[0] - a[0];
                let vz = b[1] - a[1];
                let l2 = vx * vx + vz * vz;
                let t = if l2 > 1e-12 {
                    (((x - a[0]) * vx + (z - a[1]) * vz) / l2).clamp(0.0, 1.0)
                } else {
                    0.0
                };
                return seg[0][1].to_meters() + t * (seg[1][1].to_meters() - seg[0][1].to_meters());
            }
        }
    }
    field.sample_macro(x, z).elevation
}

fn resolve_retaining_material(key: &str) -> ReliefMaterialId {
    let lower = key.trim().to_ascii_lowercase();
    if lower.contains("bridge") || lower.contains("mc05") || lower.contains("abutment") {
        return ReliefMaterialId::BRIDGE_MASONRY;
    }
    if lower.contains("retaining")
        || lower.contains("arcade")
        || lower.contains("mc13")
        || lower.contains("parapet")
        || lower.contains("masonry")
    {
        return ReliefMaterialId::RETAINING_MASONRY;
    }
    let parsed = ReliefMaterialId::from_key(key);
    if parsed == ReliefMaterialId::UNKNOWN_SOLID || parsed == ReliefMaterialId::AIR {
        ReliefMaterialId::RETAINING_MASONRY
    } else {
        parsed
    }
}

fn resolve_cliff_module_hint(material_key: &str) -> &'static str {
    let lower = material_key.trim().to_ascii_lowercase();
    if lower.contains("blind_arcade") || lower.contains("mc13") {
        "mc13_colossal_blind_arcade_retaining_wall"
    } else if lower.contains("bridge") || lower.contains("mc05") {
        "mc05_masonry_bridge_retaining_wall"
    } else {
        "mc13_coursed_masonry_retaining_wall"
    }
}

fn retaining_owner_id(id: &str) -> u32 {
    let mut h: u32 = 0x811c_9dc5;
    for &b in id.as_bytes() {
        h ^= u32::from(b);
        h = h.wrapping_mul(0x0100_0193);
    }
    0x7000_0000 | (h & 0x0fff_ffff).max(1)
}

const fn boundary_mode_code(mode: BoundaryMode) -> u8 {
    match mode {
        BoundaryMode::NaturalCliff => 0,
        BoundaryMode::RetainingWall => 1,
        BoundaryMode::WalkableBank => 2,
    }
}

#[inline]
fn dist_2d(a: [f64; 2], b: [f64; 2]) -> f64 {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    (dx * dx + dz * dz).sqrt()
}

fn densify_polyline_2d(pts: &[[f64; 2]], max_step: f64) -> Vec<[f64; 2]> {
    if pts.len() < 2 {
        return pts.to_vec();
    }
    let step = max_step.max(0.5);
    let mut out = Vec::new();
    for seg in pts.windows(2) {
        let len = dist_2d(seg[0], seg[1]);
        let n = (len / step).ceil().max(1.0) as usize;
        for k in 0..n {
            let t = (k as f64) / (n as f64);
            let p = [
                seg[0][0] + (seg[1][0] - seg[0][0]) * t,
                seg[0][1] + (seg[1][1] - seg[0][1]) * t,
            ];
            if out.last().map(|&prev| dist_2d(prev, p) > 1e-4).unwrap_or(true) {
                out.push(p);
            }
        }
    }
    if let Some(&last) = pts.last() {
        if out.last().map(|&prev| dist_2d(prev, last) > 1e-4).unwrap_or(true) {
            out.push(last);
        }
    }
    out
}

fn densify_polyline_3d_q(pts: &[[Q; 3]], max_step: f64) -> Vec<[f64; 3]> {
    if pts.len() < 2 {
        return pts
            .iter()
            .map(|p| [p[0].to_meters(), p[1].to_meters(), p[2].to_meters()])
            .collect();
    }
    let step = max_step.max(0.5);
    let mut out: Vec<[f64; 3]> = Vec::new();
    for seg in pts.windows(2) {
        let a = [seg[0][0].to_meters(), seg[0][1].to_meters(), seg[0][2].to_meters()];
        let b = [seg[1][0].to_meters(), seg[1][1].to_meters(), seg[1][2].to_meters()];
        let len = dist_2d([a[0], a[2]], [b[0], b[2]]);
        let n = (len / step).ceil().max(1.0) as usize;
        for k in 0..n {
            let t = (k as f64) / (n as f64);
            let p = [
                a[0] + (b[0] - a[0]) * t,
                a[1] + (b[1] - a[1]) * t,
                a[2] + (b[2] - a[2]) * t,
            ];
            if out
                .last()
                .map(|prev| dist_2d([prev[0], prev[2]], [p[0], p[2]]) > 1e-4)
                .unwrap_or(true)
            {
                out.push(p);
            }
        }
    }
    if let Some(last) = pts.last() {
        let l = [last[0].to_meters(), last[1].to_meters(), last[2].to_meters()];
        if out
            .last()
            .map(|prev| dist_2d([prev[0], prev[2]], [l[0], l[2]]) > 1e-4)
            .unwrap_or(true)
        {
            out.push(l);
        }
    }
    out
}

fn polyline_normal_at(pts: &[[f64; 2]], idx: usize) -> [f64; 2] {
    let n = pts.len();
    if n < 2 {
        return [1.0, 0.0];
    }
    let (a, b) = if idx == 0 {
        (pts[0], pts[1])
    } else if idx + 1 >= n {
        (pts[n - 2], pts[n - 1])
    } else {
        (pts[idx - 1], pts[idx + 1])
    };
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len = (dx * dx + dz * dz).sqrt();
    if len > 1e-9 {
        [-dz / len, dx / len]
    } else {
        [1.0, 0.0]
    }
}

fn polyline_is_sharp_bend(pts: &[[f64; 2]], idx: usize) -> bool {
    if idx == 0 || idx + 1 >= pts.len() {
        return false;
    }
    let v0 = [pts[idx][0] - pts[idx - 1][0], pts[idx][1] - pts[idx - 1][1]];
    let v1 = [pts[idx + 1][0] - pts[idx][0], pts[idx + 1][1] - pts[idx][1]];
    let l0 = (v0[0] * v0[0] + v0[1] * v0[1]).sqrt();
    let l1 = (v1[0] * v1[0] + v1[1] * v1[1]).sqrt();
    if l0 <= 1e-6 || l1 <= 1e-6 {
        return false;
    }
    let dot = (v0[0] * v1[0] + v0[1] * v1[1]) / (l0 * l1);
    dot < 0.55 // turn angle > ~56 deg
}

fn polyline_len_q(pts: &[[Q; 3]]) -> f64 {
    let mut sum = 0.0;
    for w in pts.windows(2) {
        sum += dist_2d(
            [w[0][0].to_meters(), w[0][2].to_meters()],
            [w[1][0].to_meters(), w[1][2].to_meters()],
        );
    }
    sum
}

fn sample_polyline_q(pts: &[[Q; 3]], target_s: f64) -> [f64; 3] {
    if pts.is_empty() {
        return [0.0, 0.0, 0.0];
    }
    if pts.len() == 1 || target_s <= 0.0 {
        return [pts[0][0].to_meters(), pts[0][1].to_meters(), pts[0][2].to_meters()];
    }
    let mut accum = 0.0;
    for w in pts.windows(2) {
        let a = [w[0][0].to_meters(), w[0][1].to_meters(), w[0][2].to_meters()];
        let b = [w[1][0].to_meters(), w[1][1].to_meters(), w[1][2].to_meters()];
        let seg_len = dist_2d([a[0], a[2]], [b[0], b[2]]);
        if accum + seg_len >= target_s && seg_len > 1e-9 {
            let t = ((target_s - accum) / seg_len).clamp(0.0, 1.0);
            return [
                a[0] + (b[0] - a[0]) * t,
                a[1] + (b[1] - a[1]) * t,
                a[2] + (b[2] - a[2]) * t,
            ];
        }
        accum += seg_len;
    }
    let last = pts[pts.len() - 1];
    [last[0].to_meters(), last[1].to_meters(), last[2].to_meters()]
}

fn nearest_point_y_on_q_polyline(pts: &[[Q; 3]], x: f64, z: f64) -> f64 {
    let mut best_d = f64::INFINITY;
    let mut best_y = 0.0;
    for w in pts.windows(2) {
        let ax = w[0][0].to_meters();
        let ay = w[0][1].to_meters();
        let az = w[0][2].to_meters();
        let bx = w[1][0].to_meters();
        let by = w[1][1].to_meters();
        let bz = w[1][2].to_meters();
        let d = point_to_segment_distance_2d([x, z], [ax, az], [bx, bz]);
        if d < best_d {
            let vx = bx - ax;
            let vz = bz - az;
            let l2 = vx * vx + vz * vz;
            let t = if l2 > 1e-12 {
                (((x - ax) * vx + (z - az) * vz) / l2).clamp(0.0, 1.0)
            } else {
                0.0
            };
            best_d = d;
            best_y = ay + t * (by - ay);
        }
    }
    best_y
}

fn samples_length_m(samples: &[WallProfileSample]) -> f64 {
    let mut sum = 0.0;
    for w in samples.windows(2) {
        sum += dist_2d([w[0].x, w[0].z], [w[1].x, w[1].z]);
    }
    sum
}

fn split_optional_samples(opts: &[Option<WallProfileSample>]) -> Vec<Vec<WallProfileSample>> {
    let mut out = Vec::new();
    let mut cur = Vec::new();
    for item in opts {
        if let Some(s) = item {
            cur.push(*s);
        } else if cur.len() >= 2 {
            out.push(std::mem::take(&mut cur));
        } else {
            cur.clear();
        }
    }
    if cur.len() >= 2 {
        out.push(cur);
    }
    out
}

fn run_points_m(run: &RetainingWallRun) -> Vec<[f64; 2]> {
    run.points_xz_q
        .iter()
        .map(|p| [p[0].to_meters(), p[1].to_meters()])
        .collect()
}

fn point_near_any_polyline(pt: [f64; 2], polys: &[Vec<[f64; 2]>], tol_m: f64) -> bool {
    for poly in polys {
        for seg in poly.windows(2) {
            if point_to_segment_distance_2d(pt, seg[0], seg[1]) <= tol_m {
                return true;
            }
        }
    }
    false
}

fn overlaps_existing_wall(poly: &[[f64; 2]], existing: &[Vec<[f64; 2]>], tol_m: f64) -> bool {
    if poly.is_empty() {
        return false;
    }
    let mut hit = 0usize;
    for &p in poly {
        if point_near_any_polyline(p, existing, tol_m) {
            hit += 1;
        }
    }
    hit * 2 >= poly.len()
}
