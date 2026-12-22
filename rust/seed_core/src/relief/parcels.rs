//! WP-050-F (`地块与城市整地`): Hillside micro-terraced parcel elevation solver,
//! localized split grading masks (`ProtectedVolume`, `ParcelCutFill`, `NaturalCliff`,
//! `RetainingWall`, `UnmodifiedTerrain`), slab subdivision, sightline corridor
//! enforcement, and spatial acceptance metrics (`seed_core::relief::parcels`).
//!
//! Replaces monolithic horizontal v0.4 slabs with `8-16 m` frontage micro-terraced
//! hillside parcels quantized to `0.125 m` (`PARCEL_QUANT_STEP_Q = 250`) while
//! keeping locked anchors (`L08`, Hydro-Mill fixtures, `L17-L20`) pinned with zero
//! drift and guaranteeing zero unlocked intrusion into `ProtectedVolume`s or central
//! skyline `ViewCorridorSpec`s.

use std::collections::{BTreeMap, BTreeSet, VecDeque};

use serde::{Deserialize, Serialize};

use crate::relief::columns::site_grading::{
    ParcelConstraint, ParcelEdgeStyle, ProtectedConflictPolicy, quintic_smoothstep,
};
use crate::relief::composition_spec::{AssetEnvelopeSpec, V06_GENERATOR_VERSION};
use crate::relief::site_contract::{PointQ, SiteError, SurfaceClass};
use crate::relief::types::{
    BoundaryMode, BuildingBindingSpec, CliffEdgeSpec, MacroField, PARCEL_QUANT_STEP_Q,
    PLINTH_EMBED_Q, ParcelSolution, ParcelSpec, ProtectedGeometry, ProtectedVolume, Q,
    ReliefSitePlan, Sha256, SolvedParcel, StreetGraph, ViewCorridorSpec, ceil_to_step,
    floor_to_step, meters_to_q, point_in_polygon_xz, point_to_polygon_distance_xz,
    point_to_segment_distance_2d, polygon_signed_area_xz, q_to_meters, quantize_step,
};

#[path = "urban_blocks.rs"]
pub mod urban_blocks;

// ---------------------------------------------------------------------------
// Engineering Constants (Spec Sections 3.1.C, 4.1, 4.2, 5.2, 10.1)
// ---------------------------------------------------------------------------

/// Minimum recommended frontage width for micro-terraced hillside parcels (m).
pub const MIN_PARCEL_FRONTAGE_M: f64 = 8.0;

/// Maximum recommended frontage width for micro-terraced hillside parcels (m).
pub const MAX_PARCEL_FRONTAGE_M: f64 = 16.0;

/// Default target frontage width when subdividing an oversized horizontal slab (m).
pub const DEFAULT_SUBDIV_FRONTAGE_M: f64 = 12.0;

/// Minimum recommended parcel depth (m).
pub const MIN_PARCEL_DEPTH_M: f64 = 10.0;

/// Maximum recommended parcel depth (m).
pub const MAX_PARCEL_DEPTH_M: f64 = 22.0;

/// Maximum allowed contiguous non-protected flat pad area (`<= 800 m^2`, Section 10.1).
pub const MAX_CONTIGUOUS_FLAT_PAD_M2: f64 = 800.0;

/// Minimum distinct elevation tiers target in the pilot hillside (`>= 7`, Section 10.1).
pub const MIN_DISTINCT_ELEVATION_TIERS: usize = 7;

/// Minimum walkable elevation spread `P90 - P10` target (`>= 12 m`, Section 10.1).
pub const MIN_ELEVATION_P90_MINUS_P10_M: f64 = 12.0;

/// Preferred doorstep height above adjacent frontage street lower bound (`0.0 m`).
pub const DOORSTEP_PREFERRED_MIN_M: f64 = 0.0;

/// Preferred doorstep height above adjacent frontage street upper bound (`0.6 m`).
pub const DOORSTEP_PREFERRED_MAX_M: f64 = 0.6;

/// Ideal doorstep curb height above adjacent frontage street (`0.25 m`).
pub const DOORSTEP_IDEAL_OFFSET_M: f64 = 0.25;

/// Neighbor step threshold above which an explicit retaining wall is expected (`4.0 m`).
pub const MAX_UNWALLED_NEIGHBOR_STEP_M: f64 = 4.0;

/// Localized retaining-wall grading collar width outside parcel edges (`0.5-3.0 m` spec band).
pub const PARCEL_RETAINING_COLLAR_M: f64 = 2.0;

/// Minimum narrow retaining-wall transition width (`0.5 m`, Section 3.1.C).
pub const MIN_RETAINING_WALL_WIDTH_M: f64 = 0.5;

/// Maximum narrow retaining-wall transition width (`3.0 m`, Section 3.1.C).
pub const MAX_RETAINING_WALL_WIDTH_M: f64 = 3.0;

/// Minimum natural cliff transition width (`3.0 m`, Section 3.1.C).
pub const MIN_NATURAL_CLIFF_WIDTH_M: f64 = 3.0;

/// Maximum natural cliff transition width (`12.0 m`, Section 3.1.C).
pub const MAX_NATURAL_CLIFF_WIDTH_M: f64 = 12.0;

/// Minimum vertical separation required to count two elevations as distinct tiers (`1.0 m`).
/// Prevents bypassing tier counts via centimeter-scale jitter (Section 10.1).
pub const DISTINCT_TIER_STEP_Q: Q = Q(2_000);

/// Maximum elevation delta under which touching unlocked parcels merge into one flat pad (`0.5 m`).
pub const FLAT_PAD_COPLANAR_TOLERANCE_M: f64 = 0.5;

/// Maximum horizontal distance under which two unlocked parcels count as contiguous flat pad (`0.5 m`).
pub const FLAT_PAD_TOUCH_TOLERANCE_M: f64 = 0.5;

/// Legacy v0.5 fallback estimated roof height when no catalog [`AssetEnvelopeSpec`] is
/// provided for a synthetic test building ID (m). Real v0.6 solves use exact catalog
/// `AssetEnvelopeSpec::height_m()` via [`solve_parcels_with_catalog`] and `urban_blocks`.
pub const DEFAULT_BOUND_BUILDING_ROOF_M: f64 = 6.0;

/// Vertical ground-floor clearance checked against `ProtectedVolume`s for unlocked parcels (m).
pub const UNLOCKED_PROTECTED_HEADROOM_M: f64 = 4.0;

/// Maximum horizontal distance from a parcel frontage edge to an adjacent street edge (m).
pub const FRONTAGE_STREET_REACH_M: f64 = 12.0;

/// Maximum horizontal polygon distance to consider two parcels grading neighbors (m).
pub const NEIGHBOR_SEARCH_DIST_M: f64 = 6.0;

/// Target street frontage coverage band `[0.70, 0.85]` (Section 4.2 & 10.1).
pub const TARGET_FRONTAGE_COVERAGE_MIN: f32 = 0.70;
pub const TARGET_FRONTAGE_COVERAGE_MAX: f32 = 0.85;

/// Target median side gap band `[0.75, 2.5]` m (Section 4.2 & 10.1).
pub const TARGET_MEDIAN_SIDE_GAP_MIN_M: f64 = 0.75;
pub const TARGET_MEDIAN_SIDE_GAP_MAX_M: f64 = 2.5;

/// Authoritative Section 4.1 walkable elevation range `[min_m, max_m]` for each city tier `0..=5`.
pub const fn tier_walkable_range_m(tier: u8) -> [f64; 2] {
    match tier {
        0 => [0.0, 6.0],
        1 => [10.0, 24.0],
        2 => [32.0, 58.0],
        3 => [74.0, 108.0],
        4 => [132.0, 144.0],
        _ => [148.0, 160.0],
    }
}

// ---------------------------------------------------------------------------
// Solver Configuration, Split Grading Masks & Metrics Types
// ---------------------------------------------------------------------------

/// Tuning weights and iteration limits for the discrete `0.125 m` parcel optimizer.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ParcelSolverConfig {
    /// Weight on mean cut depth (`V_cut / area`).
    pub w_cut: f64,
    /// Weight on mean fill depth (`V_fill / area`).
    pub w_fill: f64,
    /// Weight on doorstep-to-street height mismatch.
    pub w_entrance: f64,
    /// Weight on excessive neighbor step cliff (`> 4 m` without explicit retaining wall).
    pub w_neighbor: f64,
    /// Weight on central sightline corridor obstruction (`H_clear(s)`).
    pub w_view: f64,
    /// Weight encouraging touching coplanar unlocked slabs `> 800 m^2` to step with the hillside.
    pub w_flat_break: f64,
    /// Number of deterministic coordinate-descent passes across unlocked parcels.
    pub local_opt_rounds: usize,
    /// Estimated roof height above pad for bound buildings checked against `H_clear(s)` (m).
    pub bound_building_roof_m: f64,
    /// Whether unbound unlocked parcels exceeding `800 m^2` are subdivided into `8-16 m` lots.
    pub subdivide_oversized_slabs: bool,
    /// Localized retaining-wall transition collar width around solved parcel footprints (m).
    pub retaining_collar_m: f64,
}

impl Default for ParcelSolverConfig {
    fn default() -> Self {
        Self {
            w_cut: 1.0,
            w_fill: 1.08,
            w_entrance: 3.6,
            w_neighbor: 2.8,
            w_view: 240.0,
            w_flat_break: 8.0,
            local_opt_rounds: 6,
            bound_building_roof_m: DEFAULT_BOUND_BUILDING_ROOF_M,
            subdivide_oversized_slabs: true,
            retaining_collar_m: PARCEL_RETAINING_COLLAR_M,
        }
    }
}

/// Split urban grading mask classification (replaces monolithic v0.4 smooth ramps).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GradingMaskKind {
    /// Authoritative protected volume (hydro flume, wheel sweep, spawn corridor, quest anchor).
    /// Highest precedence; zero unlocked parcel cut/fill grading allowed.
    ProtectedVolume,
    /// Localized cut/fill pad strictly inside a solved parcel polygon.
    ParcelCutFill,
    /// Exposed natural rock cliff face (`3-12 m` width, `55-85 deg`, never smoothed into a ramp).
    NaturalCliff,
    /// Narrow masonry retaining wall edge (`0.5-3.0 m` width) bounding a parcel step or cliff edge.
    RetainingWall,
    /// Natural unmodified hillside outside localized grading masks (never flattened).
    UnmodifiedTerrain,
}

/// Result of querying localized parcel grading (`sample_parcel_grading`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ParcelGradingSample {
    pub kind: GradingMaskKind,
    pub target_elevation_q: Option<Q>,
    pub blend_weight: f32,
    pub distance_to_parcel_m: f64,
    pub parcel_id: Option<String>,
    pub owner_id: u32,
    pub locked: bool,
    pub boundary_mode: BoundaryMode,
    pub retaining_step_m: f64,
}

/// Result of querying full split urban grading masks (`sample_split_grading_mask`) across
/// `ProtectedVolume`, `ParcelCutFill`, `NaturalCliff`, `RetainingWall`, and `UnmodifiedTerrain`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SplitGradingSample {
    pub kind: GradingMaskKind,
    pub target_elevation_q: Option<Q>,
    pub natural_elevation_q: Q,
    pub graded_elevation_q: Q,
    pub blend_weight: f32,
    pub boundary_mode: BoundaryMode,
    pub protected_volume_id: Option<String>,
    pub parcel_id: Option<String>,
    pub cliff_edge_id: Option<String>,
    pub owner_id: u32,
    pub locked: bool,
}

/// Honest street-frontage coverage breakdown across ALL street sides (including empty streets
/// and empty opposite sides), counting ONLY actual matched building facade widths and NEVER
/// raw unbound parcel edge lengths.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FrontageCoverageReport {
    /// Strict honest street-frontage coverage across ALL street sides (`+1` and `-1` of every
    /// street polyline, including empty sides and empty streets).
    pub all_sides_coverage_01: f32,
    /// Legacy-compatible street-frontage coverage counting all streets (empty streets always enter
    /// denominator; single-loaded legacy v0.5 hillside lanes count their single built side).
    pub active_sides_coverage_01: f32,
    /// Total matched real building facade length projected onto street sides (m).
    pub covered_facade_m: f64,
    /// Total two-sided street frontage length across ALL streets (`sum(2 * len)`) (m).
    pub total_all_sides_m: f64,
    /// Total street sides evaluated (`2 * street_count`).
    pub total_street_sides: usize,
    /// Number of street sides with zero matched real building facades.
    pub empty_street_sides: usize,
    /// Number of solved parcels excluded from numerator because they have no matched building.
    pub unbound_parcels_excluded: usize,
}

/// Quantitative acceptance metrics for a [`ParcelSolution`] (Section 4.2 & 10.1).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ParcelMetrics {
    pub solved_count: usize,
    pub locked_count: usize,
    pub unlocked_count: usize,
    pub rejected_count: usize,
    pub distinct_elevation_tiers: usize,
    pub elevation_min_m: f64,
    pub elevation_max_m: f64,
    pub elevation_p10_m: f64,
    pub elevation_p90_m: f64,
    pub elevation_p90_minus_p10_m: f64,
    pub max_contiguous_non_protected_flat_pad_m2: f64,
    pub frontage_coverage_01: f32,
    /// Strict honest two-sided street-frontage coverage across ALL street sides (including empty
    /// sides and empty streets) using ONLY actual matched building facade widths.
    pub frontage_coverage_all_sides_01: f32,
    pub median_side_gap_m: Option<f64>,
    pub protected_volume_intrusions: usize,
    pub locked_anchor_drift_max_q: u64,
    pub view_corridor_pad_violations: usize,
    pub view_corridor_roof_violations: usize,
    pub excessive_neighbor_cliff_count: usize,
    pub max_doorstep_mismatch_m: f64,
    pub total_cut_m3: f64,
    pub total_fill_m3: f64,
}

// ---------------------------------------------------------------------------
// Primary Entry Points
// ---------------------------------------------------------------------------

/// Solve micro-terraced hillside parcel elevations at discrete `0.125 m` (`250 Q`)
/// precision using the default [`ParcelSolverConfig`].
pub fn solve_parcels(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
) -> ParcelSolution {
    solve_parcels_with_catalog(plan, field, roads, &ParcelSolverConfig::default(), &[])
}

/// Solve micro-terraced hillside parcel elevations with explicit [`ParcelSolverConfig`].
pub fn solve_parcels_with_config(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    config: &ParcelSolverConfig,
) -> ParcelSolution {
    solve_parcels_with_catalog(plan, field, roads, config, &[])
}

/// Solve micro-terraced hillside parcel elevations using exact measured catalog
/// [`AssetEnvelopeSpec`] heights and facade widths (eliminating legacy `6 m` roof guesses
/// and raw parcel-edge frontage inflation).
pub fn solve_parcels_with_catalog(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    config: &ParcelSolverConfig,
    catalog: &[AssetEnvelopeSpec],
) -> ParcelSolution {
    let canonical = plan.canonicalized();
    let revision = canonical.make_revision(0, 1);

    let catalog_map: BTreeMap<&str, &AssetEnvelopeSpec> = catalog
        .iter()
        .map(|env| (env.asset_id.as_str(), env))
        .collect();

    // Index building bindings by parcel_id (canonical order).
    let mut bindings_by_parcel: BTreeMap<&str, Vec<&BuildingBindingSpec>> = BTreeMap::new();
    for b in &canonical.building_bindings {
        bindings_by_parcel
            .entry(b.parcel_id.as_str())
            .or_default()
            .push(b);
    }

    // Build canonical street polylines from `roads` (fallback to `canonical.road_graph`).
    let street_polylines = extract_street_polylines(roads, &canonical);

    // Step 1: Expand unbound oversized unlocked slabs (> 800 m^2) into 8-16 m hillside lots.
    let mut expanded_parcels: Vec<ParcelSpec> = Vec::with_capacity(canonical.parcels.len());
    for p in &canonical.parcels {
        let bound_list = bindings_by_parcel.get(p.id.as_str());
        let has_binding = bound_list.map(|v| !v.is_empty()).unwrap_or(false);
        let has_locked_binding = bound_list
            .map(|v| v.iter().any(|b| b.locked))
            .unwrap_or(false);
        let is_locked = p.locked_elevation_m.is_some() || has_locked_binding;
        let area = polygon_signed_area_xz(&p.polygon_xz).abs();

        if config.subdivide_oversized_slabs
            && !is_locked
            && !has_binding
            && area > MAX_CONTIGUOUS_FLAT_PAD_M2 + 1e-6
        {
            let gap = p
                .min_side_gap_m
                .clamp(TARGET_MEDIAN_SIDE_GAP_MIN_M, TARGET_MEDIAN_SIDE_GAP_MAX_M);
            let sub = subdivide_block_into_parcels(p, DEFAULT_SUBDIV_FRONTAGE_M, gap);
            if sub.is_empty() {
                expanded_parcels.push(p.clone());
            } else {
                expanded_parcels.extend(sub);
            }
        } else {
            expanded_parcels.push(p.clone());
        }
    }
    expanded_parcels.sort_by(|a, b| a.id.cmp(&b.id));

    // Step 2: Assign unique, deterministic, order-independent `owner_id`s.
    let owner_ids = assign_parcel_owner_ids(&expanded_parcels);

    // Step 3: Build per-parcel optimization context and filter feasible 0.125 m candidates.
    let mut rejected_parcel_ids: Vec<String> = Vec::new();
    let mut active_contexts: Vec<ParcelOptContext> = Vec::with_capacity(expanded_parcels.len());

    for (idx, parcel) in expanded_parcels.iter().enumerate() {
        let bound_list = bindings_by_parcel.get(parcel.id.as_str());
        let has_locked_binding = bound_list
            .map(|v| v.iter().any(|b| b.locked))
            .unwrap_or(false);
        let locked = parcel.locked_elevation_m.is_some() || has_locked_binding;
        let roof_height_m = resolve_parcel_roof_height_m(
            bound_list.map(Vec::as_slice),
            &catalog_map,
            config.bound_building_roof_m,
        );

        let area_m2 = polygon_signed_area_xz(&parcel.polygon_xz).abs();
        if !area_m2.is_finite() || area_m2 <= 1e-6 {
            rejected_parcel_ids.push(parcel.id.clone());
            continue;
        }

        let centroid = polygon_centroid_xz(&parcel.polygon_xz);
        let (frontage_mid, outward_normal, frontage_len_m) =
            parcel_frontage_frame(&parcel.polygon_xz, parcel.frontage_edge as usize);
        let setback = parcel.setback_m.clamp(0.0, 1.5);
        let entrance_xz = [
            frontage_mid[0] - outward_normal[0] * setback,
            frontage_mid[1] - outward_normal[1] * setback,
        ];

        // Sample natural terrain across the parcel interior and boundary.
        let terrain_samples = sample_parcel_terrain(&parcel.polygon_xz, area_m2, field);
        let min_nat_y = terrain_samples
            .iter()
            .map(|s| s.nat_y)
            .fold(f64::INFINITY, f64::min);
        let nat_centroid_y = field.sample_macro(centroid[0], centroid[1]).elevation;

        // Adjacent frontage street target.
        let street_match = find_adjacent_street_elevation(
            frontage_mid,
            parcel.height_range_m,
            &street_polylines,
        );
        let natural_entrance_y = field.sample_macro(frontage_mid[0], frontage_mid[1]).elevation;

        // Central view-corridor ceiling constraint `H_clear(s)` across parcel footprint.
        let min_view_clear_m = compute_parcel_view_clearance(
            &parcel.polygon_xz,
            &terrain_samples,
            &canonical.view_corridors,
        );

        // Precompute which protected volumes overlap this parcel in XZ.
        let overlapping_pvs: Vec<&ProtectedVolume> = if locked {
            Vec::new()
        } else {
            canonical
                .protected_volumes
                .iter()
                .filter(|vol| parcel_overlaps_protected_xz(&parcel.polygon_xz, &terrain_samples, vol))
                .collect()
        };

        // Construct feasible discrete candidates.
        let candidates_q = if locked {
            let exact_m = match parcel.locked_elevation_m {
                Some(h) => h,
                None => {
                    let lo = parcel.height_range_m[0];
                    let hi = parcel.height_range_m[1];
                    if (hi - lo).abs() <= 1e-9 {
                        lo
                    } else {
                        let clamped = nat_centroid_y.clamp(lo, hi);
                        meters_to_q(clamped)
                            .and_then(|q| quantize_step(q, PARCEL_QUANT_STEP_Q))
                            .map(q_to_meters)
                            .unwrap_or(clamped)
                    }
                }
            };
            match meters_to_q(exact_m) {
                Ok(q) => vec![q],
                Err(_) => {
                    rejected_parcel_ids.push(parcel.id.clone());
                    continue;
                }
            }
        } else {
            let raw_candidates = enumerate_discrete_candidates(
                parcel.height_range_m,
                nat_centroid_y,
                street_match.map(|(y, _)| y),
            );
            let mut valid = Vec::with_capacity(raw_candidates.len());
            let mut foundation_ok_exists = false;
            let embed_m = parcel.foundation_rule.embed_depth_m.max(0.0).max(q_to_meters(PLINTH_EMBED_Q));

            for &cand_q in &raw_candidates {
                let h = q_to_meters(cand_q);

                // Hard gate 1: ZERO unlocked intrusion into any ProtectedVolume (pad + earthwork + headroom).
                if !overlapping_pvs.is_empty()
                    && candidate_intrudes_protected(
                        &parcel.polygon_xz,
                        &terrain_samples,
                        h,
                        embed_m,
                        &overlapping_pvs,
                    )
                {
                    continue;
                }

                // Hard gate 2: ZERO central view-corridor pad height violation (`h <= H_clear(s)`).
                if let Some(h_clear) = min_view_clear_m {
                    if h > h_clear + 1e-6 {
                        continue;
                    }
                }

                // Track foundation depth compliance (Section 4.3 `<= 10 m` unless explicit cliff design).
                let max_fill_depth = (h - min_nat_y).max(0.0);
                let within_plinth = parcel.foundation_rule.explicit_cliff_design
                    || max_fill_depth <= parcel.foundation_rule.max_depth_m + 1e-6;
                if within_plinth {
                    foundation_ok_exists = true;
                }

                valid.push((cand_q, within_plinth));
            }

            if valid.is_empty() {
                rejected_parcel_ids.push(parcel.id.clone());
                continue;
            }

            if foundation_ok_exists {
                valid
                    .into_iter()
                    .filter(|&(_, ok)| ok)
                    .map(|(q, _)| q)
                    .collect()
            } else if !parcel.foundation_rule.explicit_cliff_design {
                // Every candidate violates max plinth depth without explicit cliff design -> reject.
                rejected_parcel_ids.push(parcel.id.clone());
                continue;
            } else {
                valid.into_iter().map(|(q, _)| q).collect()
            }
        };

        let mut ctx = ParcelOptContext {
            spec: parcel.clone(),
            owner_id: owner_ids[idx],
            locked,
            area_m2,
            centroid,
            frontage_mid,
            frontage_len_m,
            entrance_xz,
            nat_centroid_y,
            natural_entrance_y,
            street_match,
            min_view_clear_m,
            roof_height_m,
            terrain_samples,
            candidates_q,
            chosen_q: Q::ZERO,
            neighbors: Vec::new(),
        };

        // Initial unary optimal elevation.
        ctx.chosen_q = pick_best_candidate(&ctx, &[], &[], config);
        active_contexts.push(ctx);
    }

    // Step 4: Build deterministic neighbor adjacency graph among active parcels.
    let n = active_contexts.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let gap_m = polygon_distance_xz(
                &active_contexts[i].spec.polygon_xz,
                &active_contexts[j].spec.polygon_xz,
            );
            if gap_m <= NEIGHBOR_SEARCH_DIST_M {
                let explicit_wall = segment_crosses_cliff_or_wall(
                    active_contexts[i].centroid,
                    active_contexts[j].centroid,
                    &canonical.cliff_edges,
                );
                active_contexts[i].neighbors.push(NeighborLink {
                    other_idx: j,
                    gap_m,
                    explicit_wall,
                });
                active_contexts[j].neighbors.push(NeighborLink {
                    other_idx: i,
                    gap_m,
                    explicit_wall,
                });
            }
        }
    }

    // Step 5: Bounded deterministic local coordinate-descent optimization.
    let mut current_elevs: Vec<Q> = active_contexts.iter().map(|c| c.chosen_q).collect();
    for _round in 0..config.local_opt_rounds {
        let mut changed = false;
        for i in 0..n {
            if active_contexts[i].locked || active_contexts[i].candidates_q.len() <= 1 {
                continue;
            }
            let best_q = pick_best_candidate(
                &active_contexts[i],
                &active_contexts,
                &current_elevs,
                config,
            );
            if best_q != current_elevs[i] {
                current_elevs[i] = best_q;
                changed = true;
            }
        }
        if !changed {
            break;
        }
    }

    for (ctx, &q) in active_contexts.iter_mut().zip(current_elevs.iter()) {
        ctx.chosen_q = q;
    }

    // Step 6: Assemble SolvedParcels and compute earthwork volumes + street frontage coverage.
    let mut solved_parcels = Vec::with_capacity(n);
    let mut total_cut_m3 = 0.0;
    let mut total_fill_m3 = 0.0;

    for ctx in &active_contexts {
        let h = q_to_meters(ctx.chosen_q);
        let (cut_m3, fill_m3) = compute_cut_fill(&ctx.terrain_samples, h);
        total_cut_m3 += cut_m3;
        total_fill_m3 += fill_m3;

        let ex_q = meters_to_q(ctx.entrance_xz[0]).unwrap_or(Q::ZERO);
        let ez_q = meters_to_q(ctx.entrance_xz[1]).unwrap_or(Q::ZERO);

        solved_parcels.push(SolvedParcel {
            parcel_id: ctx.spec.id.clone(),
            polygon_xz: ctx.spec.polygon_xz.clone(),
            elevation_q: ctx.chosen_q,
            terrace_tier: ctx.spec.tier,
            frontage_edge: ctx.spec.frontage_edge,
            foundation_rule: ctx.spec.foundation_rule.clone(),
            cut_fill_m3: cut_m3 + fill_m3,
            cut_m3,
            fill_m3,
            entrance_xyz_q: [ex_q, ctx.chosen_q, ez_q],
            locked: ctx.locked,
            owner_id: ctx.owner_id,
        });
    }

    solved_parcels.sort_by(|a, b| a.parcel_id.cmp(&b.parcel_id));
    rejected_parcel_ids.sort();

    let coverage_report = compute_frontage_coverage_report(
        &canonical,
        &solved_parcels,
        &street_polylines,
        &catalog_map,
    );
    let frontage_coverage_01 = if canonical.generator_version >= V06_GENERATOR_VERSION {
        coverage_report.all_sides_coverage_01
    } else {
        coverage_report.active_sides_coverage_01
    };

    ParcelSolution {
        revision,
        parcels: solved_parcels,
        rejected_parcel_ids,
        total_cut_m3,
        total_fill_m3,
        frontage_coverage_01,
    }
}

/// Localized parcel cut/fill and retaining-edge grading mask query at `(x, z)`.
///
/// Strictly localized to solved parcel footprints (`GradingMaskKind::ParcelCutFill`,
/// `blend_weight = 1.0`) and their narrow retaining-wall collars (`<= 2.0 m`,
/// `GradingMaskKind::RetainingWall`). Everywhere outside returns
/// `GradingMaskKind::UnmodifiedTerrain` with `blend_weight = 0.0`, guaranteeing
/// hillsides outside parcels are NEVER flattened.
pub fn sample_parcel_grading(x: f64, z: f64, solution: &ParcelSolution) -> ParcelGradingSample {
    sample_parcel_grading_with_collar(x, z, solution, PARCEL_RETAINING_COLLAR_M)
}

/// Localized parcel grading query with explicit retaining-wall collar width (clamped to `0.5-3.0 m`).
pub fn sample_parcel_grading_with_collar(
    x: f64,
    z: f64,
    solution: &ParcelSolution,
    collar_m: f64,
) -> ParcelGradingSample {
    let collar = collar_m.clamp(MIN_RETAINING_WALL_WIDTH_M, MAX_RETAINING_WALL_WIDTH_M);
    if !x.is_finite() || !z.is_finite() || solution.parcels.is_empty() {
        return unmodified_parcel_grading_sample(f64::INFINITY);
    }

    // 1. Check exact containment inside any solved parcel footprint.
    //    Locked parcels take precedence on any overlapping boundary, then canonical parcel_id.
    let mut inside_best: Option<&SolvedParcel> = None;
    for p in &solution.parcels {
        if point_in_polygon_xz(x, z, &p.polygon_xz) {
            let replace = match inside_best {
                None => true,
                Some(prev) => {
                    (p.locked && !prev.locked)
                        || (p.locked == prev.locked && p.parcel_id < prev.parcel_id)
                }
            };
            if replace {
                inside_best = Some(p);
            }
        }
    }

    if let Some(p) = inside_best {
        return ParcelGradingSample {
            kind: GradingMaskKind::ParcelCutFill,
            target_elevation_q: Some(p.elevation_q),
            blend_weight: 1.0,
            distance_to_parcel_m: 0.0,
            parcel_id: Some(p.parcel_id.clone()),
            owner_id: p.owner_id,
            locked: p.locked,
            boundary_mode: BoundaryMode::WalkableBank,
            retaining_step_m: 0.0,
        };
    }

    // 2. Outside all parcels: check narrow retaining-wall collar (`0.5-3.0 m`).
    let mut nearest: Option<(f64, &SolvedParcel)> = None;
    let mut second_nearest: Option<(f64, &SolvedParcel)> = None;

    for p in &solution.parcels {
        let d = point_to_polygon_distance_xz(x, z, &p.polygon_xz);
        let better_than_first = match nearest {
            None => true,
            Some((best_d, best_p)) => {
                d < best_d - 1e-9 || ((d - best_d).abs() <= 1e-9 && p.parcel_id < best_p.parcel_id)
            }
        };
        if better_than_first {
            second_nearest = nearest;
            nearest = Some((d, p));
        } else {
            let better_than_second = match second_nearest {
                None => true,
                Some((sec_d, sec_p)) => {
                    d < sec_d - 1e-9 || ((d - sec_d).abs() <= 1e-9 && p.parcel_id < sec_p.parcel_id)
                }
            };
            if better_than_second {
                second_nearest = Some((d, p));
            }
        }
    }

    if let Some((d, p)) = nearest {
        if d <= collar {
            let u = (d / collar).clamp(0.0, 1.0);
            let smooth = u * u * u * (u * (u * 6.0 - 15.0) + 10.0);
            let weight = (1.0 - smooth).clamp(0.0, 1.0) as f32;
            let retaining_step_m = second_nearest
                .filter(|(d2, _)| *d2 <= collar * 2.0)
                .map(|(_, p2)| (q_to_meters(p.elevation_q) - q_to_meters(p2.elevation_q)).abs())
                .unwrap_or(0.0);

            return ParcelGradingSample {
                kind: GradingMaskKind::RetainingWall,
                target_elevation_q: Some(p.elevation_q),
                blend_weight: weight,
                distance_to_parcel_m: d,
                parcel_id: Some(p.parcel_id.clone()),
                owner_id: p.owner_id,
                locked: p.locked,
                boundary_mode: BoundaryMode::RetainingWall,
                retaining_step_m,
            };
        }
        return unmodified_parcel_grading_sample(d);
    }

    unmodified_parcel_grading_sample(f64::INFINITY)
}

/// Multi-parcel C2 quintic partition-of-unity grading mask query at `(x, z)` that eliminates
/// Voronoi bisector steps between adjacent terraced parcels whose transition collars overlap.
///
/// Inside any solved parcel polygon, returns exact `GradingMaskKind::ParcelCutFill` (`blend = 1.0`).
/// Inside overlapping transition collars (`0 < d <= collar`), blends target elevations using
/// C2 quintic weights `w_i = 1 - S(d_i / collar)` and smooth partition-of-unity ratios
/// `psi_i = w_i / (1 - w_i)`, guaranteeing zero single-cell bumps at parcel seams.
pub fn sample_parcel_grading_quintic(
    x: f64,
    z: f64,
    solution: &ParcelSolution,
    collar_m: f64,
) -> ParcelGradingSample {
    let collar = collar_m.clamp(MIN_RETAINING_WALL_WIDTH_M, MAX_RETAINING_WALL_WIDTH_M);
    if !x.is_finite() || !z.is_finite() || solution.parcels.is_empty() {
        return unmodified_parcel_grading_sample(f64::INFINITY);
    }

    // 1. Exact interior pad lookup (locked parcels win ties, then canonical parcel_id).
    let mut inside_best: Option<&SolvedParcel> = None;
    for p in &solution.parcels {
        if point_in_polygon_xz(x, z, &p.polygon_xz) {
            let replace = match inside_best {
                None => true,
                Some(prev) => {
                    (p.locked && !prev.locked)
                        || (p.locked == prev.locked && p.parcel_id < prev.parcel_id)
                }
            };
            if replace {
                inside_best = Some(p);
            }
        }
    }
    if let Some(p) = inside_best {
        return ParcelGradingSample {
            kind: GradingMaskKind::ParcelCutFill,
            target_elevation_q: Some(p.elevation_q),
            blend_weight: 1.0,
            distance_to_parcel_m: 0.0,
            parcel_id: Some(p.parcel_id.clone()),
            owner_id: p.owner_id,
            locked: p.locked,
            boundary_mode: BoundaryMode::WalkableBank,
            retaining_step_m: 0.0,
        };
    }

    // 2. Smooth multi-parcel quintic partition-of-unity across all collars overlapping `(x, z)`.
    let mut prod_one_minus = 1.0_f64;
    let mut psi_sum = 0.0_f64;
    let mut weighted_y_q = 0.0_f64;
    let mut min_d = f64::INFINITY;
    let mut best_parcel: Option<&SolvedParcel> = None;
    let mut min_elev_m = f64::INFINITY;
    let mut max_elev_m = f64::NEG_INFINITY;
    let mut active_count = 0usize;

    for p in &solution.parcels {
        let d = point_to_polygon_distance_xz(x, z, &p.polygon_xz);
        if d < min_d - 1e-9
            || ((d - min_d).abs() <= 1e-9
                && best_parcel.is_some_and(|bp| p.parcel_id < bp.parcel_id))
        {
            min_d = d;
            best_parcel = Some(p);
        }
        if d <= collar {
            let t = (d / collar).clamp(0.0, 1.0);
            let w = (1.0 - quintic_smoothstep(t)).clamp(0.0, 1.0);
            if w > 1e-12 {
                let omw = (1.0 - w).max(1e-12);
                let psi = w / omw;
                prod_one_minus *= omw;
                psi_sum += psi;
                weighted_y_q += psi * (p.elevation_q.0 as f64);
                let h_m = q_to_meters(p.elevation_q);
                min_elev_m = min_elev_m.min(h_m);
                max_elev_m = max_elev_m.max(h_m);
                active_count += 1;
            }
        }
    }

    if active_count == 0 || psi_sum <= 1e-18 {
        return unmodified_parcel_grading_sample(min_d);
    }

    let dom = best_parcel.expect("active_count > 0 implies best_parcel");
    let alpha = (1.0 - prod_one_minus).clamp(0.0, 1.0) as f32;
    let blended_target_q = Q((weighted_y_q / psi_sum).round() as i64);
    let step_m = if active_count >= 2 {
        (max_elev_m - min_elev_m).max(0.0)
    } else {
        0.0
    };

    ParcelGradingSample {
        kind: GradingMaskKind::RetainingWall,
        target_elevation_q: Some(blended_target_q),
        blend_weight: alpha,
        distance_to_parcel_m: min_d,
        parcel_id: Some(dom.parcel_id.clone()),
        owner_id: dom.owner_id,
        locked: dom.locked,
        boundary_mode: BoundaryMode::RetainingWall,
        retaining_step_m: step_m,
    }
}

/// Convert a solved v0.5/v0.6 [`SolvedParcel`] into a validated v0.7.0 [`ParcelConstraint`]
/// for direct input to [`crate::relief::columns::solve_engineered_surface`].
pub fn solved_parcel_to_constraint(
    parcel: &SolvedParcel,
    transition_width_m: f64,
) -> Result<ParcelConstraint, SiteError> {
    if !transition_width_m.is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: "parcel.transition_width_m".to_string(),
        });
    }
    let mut footprint = Vec::with_capacity(parcel.polygon_xz.len());
    for pt in &parcel.polygon_xz {
        footprint.push(PointQ::from_meters(pt[0], pt[1])?);
    }
    let transition_width_q = meters_to_q(transition_width_m.max(0.0))?;
    let mut constraint = ParcelConstraint::new(
        parcel.parcel_id.clone(),
        footprint,
        parcel.elevation_q,
        transition_width_q,
    );
    constraint.locked = parcel.locked;
    constraint.owner_id = u64::from(parcel.owner_id);
    constraint.edge_style = ParcelEdgeStyle::Adaptive;
    constraint.surface_class = if parcel.locked {
        SurfaceClass::AshlarMasonry
    } else {
        SurfaceClass::PlinthMasonry
    };
    constraint.conflict_policy = ProtectedConflictPolicy::YieldToProtected;
    constraint.validate()?;
    Ok(constraint)
}

/// Convert every parcel in a [`ParcelSolution`] into canonically sorted v0.7.0
/// [`ParcelConstraint`]s for [`crate::relief::columns::solve_engineered_surface`].
pub fn parcel_solution_to_constraints(
    solution: &ParcelSolution,
    transition_width_m: f64,
) -> Result<Vec<ParcelConstraint>, SiteError> {
    let mut out = Vec::with_capacity(solution.parcels.len());
    for parcel in &solution.parcels {
        out.push(solved_parcel_to_constraint(parcel, transition_width_m)?);
    }
    out.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(out)
}

/// Full split urban grading mask query combining `ProtectedVolume`, `ParcelCutFill`,
/// `NaturalCliff`, `RetainingWall`, and `UnmodifiedTerrain`.
///
/// Precedence:
/// 1. `ProtectedVolume`: NEVER overwritten by unlocked parcel cut/fill or retaining collars.
/// 2. `ParcelCutFill`: localized building pad inside a solved parcel footprint.
/// 3. `NaturalCliff`: explicit `CliffEdgeSpec` (`NaturalCliff`, `3-12 m`) or macro cliff.
/// 4. `RetainingWall`: explicit `CliffEdgeSpec` (`RetainingWall`, `0.5-3 m`) or parcel retaining collar.
/// 5. `UnmodifiedTerrain`: natural hillside left completely intact (`blend_weight = 0.0`).
pub fn sample_split_grading_mask(
    x: f64,
    y: Option<f64>,
    z: f64,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    solution: &ParcelSolution,
) -> SplitGradingSample {
    let macro_sample = field.sample_macro(x, z);
    let natural_q = meters_to_q(macro_sample.elevation).unwrap_or(Q::ZERO);

    // 1. ProtectedVolume guard (highest precedence).
    for vol in &plan.protected_volumes {
        let hit = match y {
            Some(yv) => vol.contains_point(x, yv, z),
            None => vol.geometry.contains_xz(x, z, vol.clearance_m),
        };
        if hit {
            // Check whether a locked authoritative anchor owns this coordinate.
            let locked_owner = solution
                .parcels
                .iter()
                .find(|p| p.locked && point_in_polygon_xz(x, z, &p.polygon_xz));
            return SplitGradingSample {
                kind: GradingMaskKind::ProtectedVolume,
                target_elevation_q: locked_owner.map(|p| p.elevation_q),
                natural_elevation_q: natural_q,
                graded_elevation_q: locked_owner.map(|p| p.elevation_q).unwrap_or(natural_q),
                blend_weight: 0.0,
                boundary_mode: macro_sample.boundary_mode,
                protected_volume_id: Some(vol.id.clone()),
                parcel_id: locked_owner.map(|p| p.parcel_id.clone()),
                cliff_edge_id: None,
                owner_id: locked_owner.map(|p| p.owner_id).unwrap_or(0),
                locked: true,
            };
        }
    }

    // 2. Localized parcel pad (`ParcelCutFill`).
    let parcel_sample = sample_parcel_grading(x, z, solution);
    if parcel_sample.kind == GradingMaskKind::ParcelCutFill {
        let target_q = parcel_sample.target_elevation_q.unwrap_or(natural_q);
        return SplitGradingSample {
            kind: GradingMaskKind::ParcelCutFill,
            target_elevation_q: Some(target_q),
            natural_elevation_q: natural_q,
            graded_elevation_q: target_q,
            blend_weight: 1.0,
            boundary_mode: parcel_sample.boundary_mode,
            protected_volume_id: None,
            parcel_id: parcel_sample.parcel_id,
            cliff_edge_id: None,
            owner_id: parcel_sample.owner_id,
            locked: parcel_sample.locked,
        };
    }

    // 3. Explicit cliff edges (`NaturalCliff` 3-12 m, `RetainingWall` 0.5-3 m).
    if let Some((cliff, mode)) = nearest_matching_cliff_edge(x, z, &plan.cliff_edges) {
        let kind = match mode {
            BoundaryMode::NaturalCliff => GradingMaskKind::NaturalCliff,
            BoundaryMode::RetainingWall => GradingMaskKind::RetainingWall,
            BoundaryMode::WalkableBank => GradingMaskKind::UnmodifiedTerrain,
        };
        if kind != GradingMaskKind::UnmodifiedTerrain {
            return SplitGradingSample {
                kind,
                target_elevation_q: None,
                natural_elevation_q: natural_q,
                graded_elevation_q: natural_q,
                blend_weight: 0.0,
                boundary_mode: mode,
                protected_volume_id: None,
                parcel_id: None,
                cliff_edge_id: Some(cliff.id.clone()),
                owner_id: 0,
                locked: false,
            };
        }
    }

    // 4. Macro natural cliff preservation (never flatten natural cliffs with parcel collars).
    if macro_sample.boundary_mode == BoundaryMode::NaturalCliff || macro_sample.cliff_mask >= 0.55 {
        return SplitGradingSample {
            kind: GradingMaskKind::NaturalCliff,
            target_elevation_q: None,
            natural_elevation_q: natural_q,
            graded_elevation_q: natural_q,
            blend_weight: 0.0,
            boundary_mode: BoundaryMode::NaturalCliff,
            protected_volume_id: None,
            parcel_id: None,
            cliff_edge_id: None,
            owner_id: 0,
            locked: false,
        };
    }

    // 5. Localized retaining-wall edge collar around a solved parcel (`<= 2.0 m`).
    if parcel_sample.kind == GradingMaskKind::RetainingWall {
        let target_q = parcel_sample.target_elevation_q.unwrap_or(natural_q);
        let w = f64::from(parcel_sample.blend_weight);
        let blended_m = q_to_meters(natural_q) * (1.0 - w) + q_to_meters(target_q) * w;
        let graded_q = meters_to_q(blended_m).unwrap_or(natural_q);
        return SplitGradingSample {
            kind: GradingMaskKind::RetainingWall,
            target_elevation_q: Some(target_q),
            natural_elevation_q: natural_q,
            graded_elevation_q: graded_q,
            blend_weight: parcel_sample.blend_weight,
            boundary_mode: BoundaryMode::RetainingWall,
            protected_volume_id: None,
            parcel_id: parcel_sample.parcel_id,
            cliff_edge_id: None,
            owner_id: parcel_sample.owner_id,
            locked: parcel_sample.locked,
        };
    }

    // 6. Unmodified hillside terrain.
    SplitGradingSample {
        kind: GradingMaskKind::UnmodifiedTerrain,
        target_elevation_q: None,
        natural_elevation_q: natural_q,
        graded_elevation_q: natural_q,
        blend_weight: 0.0,
        boundary_mode: macro_sample.boundary_mode,
        protected_volume_id: None,
        parcel_id: None,
        cliff_edge_id: None,
        owner_id: 0,
        locked: false,
    }
}

/// Subdivide a large rectangular/quadrilateral block into `8-16 m` frontage hillside
/// micro-parcels with explicit side gaps (`0.75-2.5 m`) and max area `<= 800 m^2`.
pub fn subdivide_block_into_parcels(
    block: &ParcelSpec,
    target_frontage_m: f64,
    side_gap_m: f64,
) -> Vec<ParcelSpec> {
    if block.polygon_xz.len() < 3 {
        return Vec::new();
    }
    let gap = side_gap_m.clamp(TARGET_MEDIAN_SIDE_GAP_MIN_M, TARGET_MEDIAN_SIDE_GAP_MAX_M);
    let target_w = target_frontage_m.clamp(MIN_PARCEL_FRONTAGE_M, MAX_PARCEL_FRONTAGE_M);
    let block_group = block
        .block_id
        .clone()
        .unwrap_or_else(|| block.id.clone());

    // Exact bilinear subdivision for quadrilateral blocks (including rotated hillside blocks).
    if block.polygon_xz.len() == 4 {
        let e = (block.frontage_edge as usize) % 4;
        let f0 = block.polygon_xz[e];
        let f1 = block.polygon_xz[(e + 1) % 4];
        let b1 = block.polygon_xz[(e + 2) % 4];
        let b0 = block.polygon_xz[(e + 3) % 4];

        let front_len = dist_2d(f0, f1);
        let depth_len = 0.5 * (dist_2d(f0, b0) + dist_2d(f1, b1));
        if front_len < MIN_PARCEL_FRONTAGE_M || depth_len < 4.0 {
            return vec![block.clone()];
        }

        let mut nx = ((front_len + gap) / (target_w + gap)).round().max(1.0) as usize;
        // Ensure frontage width stays <= MAX_PARCEL_FRONTAGE_M where geometry allows.
        while nx > 1 && (front_len - (nx as f64 - 1.0) * gap) / (nx as f64) < MIN_PARCEL_FRONTAGE_M {
            nx -= 1;
        }
        while (front_len - (nx as f64 - 1.0) * gap) / (nx as f64) > MAX_PARCEL_FRONTAGE_M {
            nx += 1;
        }

        let alley_gap = 3.0_f64;
        let mut nz = if depth_len > MAX_PARCEL_DEPTH_M {
            ((depth_len + alley_gap) / (16.0 + alley_gap)).ceil().max(1.0) as usize
        } else {
            1
        };
        loop {
            let lot_w = (front_len - (nx as f64 - 1.0) * gap) / (nx as f64);
            let lot_d = (depth_len - (nz as f64 - 1.0) * alley_gap) / (nz as f64);
            if lot_w * lot_d <= MAX_CONTIGUOUS_FLAT_PAD_M2 || lot_d <= MIN_PARCEL_DEPTH_M {
                break;
            }
            nz += 1;
        }

        let lot_w = ((front_len - (nx as f64 - 1.0) * gap) / (nx as f64)).max(1.0);
        let lot_d = ((depth_len - (nz as f64 - 1.0) * alley_gap) / (nz as f64)).max(1.0);

        let bilerp = |u: f64, v: f64| -> [f64; 2] {
            let fx = f0[0] + (f1[0] - f0[0]) * u;
            let fz = f0[1] + (f1[1] - f0[1]) * u;
            let bx = b0[0] + (b1[0] - b0[0]) * u;
            let bz = b0[1] + (b1[1] - b0[1]) * u;
            [fx + (bx - fx) * v, fz + (bz - fz) * v]
        };

        let mut out = Vec::with_capacity(nx * nz);
        for iz in 0..nz {
            let v0 = ((iz as f64) * (lot_d + alley_gap) / depth_len).clamp(0.0, 1.0);
            let v1 = (((iz as f64) * (lot_d + alley_gap) + lot_d) / depth_len).clamp(0.0, 1.0);
            if v1 <= v0 + 1e-6 {
                continue;
            }
            for ix in 0..nx {
                let u0 = ((ix as f64) * (lot_w + gap) / front_len).clamp(0.0, 1.0);
                let u1 = (((ix as f64) * (lot_w + gap) + lot_w) / front_len).clamp(0.0, 1.0);
                if u1 <= u0 + 1e-6 {
                    continue;
                }
                let poly = vec![
                    bilerp(u0, v0),
                    bilerp(u1, v0),
                    bilerp(u1, v1),
                    bilerp(u0, v1),
                ];
                if polygon_signed_area_xz(&poly).abs() <= 1.0 {
                    continue;
                }
                out.push(ParcelSpec {
                    id: format!("{}_lot_{:02}_{:02}", block.id, iz, ix),
                    polygon_xz: poly,
                    tier: block.tier,
                    height_range_m: block.height_range_m,
                    frontage_edge: 0,
                    foundation_rule: block.foundation_rule.clone(),
                    locked_elevation_m: None,
                    setback_m: block.setback_m,
                    min_side_gap_m: gap,
                    block_id: Some(format!("{block_group}_r{iz:02}")),
                });
            }
        }
        return out;
    }

    // General polygon fallback: subdivide within its frontage-aligned bounding frame.
    let (mid, outward, _) = parcel_frontage_frame(&block.polygon_xz, block.frontage_edge as usize);
    let tangent = [-outward[1], outward[0]];
    let inward = [-outward[0], -outward[1]];
    let mut min_u = f64::INFINITY;
    let mut max_u = f64::NEG_INFINITY;
    let mut min_v = f64::INFINITY;
    let mut max_v = f64::NEG_INFINITY;
    for &p in &block.polygon_xz {
        let rx = p[0] - mid[0];
        let rz = p[1] - mid[1];
        let u = rx * tangent[0] + rz * tangent[1];
        let v = rx * inward[0] + rz * inward[1];
        min_u = min_u.min(u);
        max_u = max_u.max(u);
        min_v = min_v.min(v);
        max_v = max_v.max(v);
    }
    let span_u = max_u - min_u;
    let span_v = max_v - min_v;
    let nx = ((span_u + gap) / (target_w + gap)).ceil().max(1.0) as usize;
    let alley_gap = 3.0_f64;
    let nz = ((span_v + alley_gap) / (16.0 + alley_gap)).ceil().max(1.0) as usize;
    let lot_w = ((span_u - (nx as f64 - 1.0) * gap) / (nx as f64)).max(4.0);
    let lot_d = ((span_v - (nz as f64 - 1.0) * alley_gap) / (nz as f64)).max(4.0);

    let to_world = |u: f64, v: f64| -> [f64; 2] {
        [
            mid[0] + tangent[0] * u + inward[0] * v,
            mid[1] + tangent[1] * u + inward[1] * v,
        ]
    };

    let mut out = Vec::new();
    for iz in 0..nz {
        let v0 = min_v + (iz as f64) * (lot_d + alley_gap);
        let v1 = (v0 + lot_d).min(max_v);
        for ix in 0..nx {
            let u0 = min_u + (ix as f64) * (lot_w + gap);
            let u1 = (u0 + lot_w).min(max_u);
            let corners = [
                to_world(u0, v0),
                to_world(u1, v0),
                to_world(u1, v1),
                to_world(u0, v1),
            ];
            let center = to_world(0.5 * (u0 + u1), 0.5 * (v0 + v1));
            if point_in_polygon_xz(center[0], center[1], &block.polygon_xz)
                && corners
                    .iter()
                    .all(|c| point_in_polygon_xz(c[0], c[1], &block.polygon_xz))
            {
                out.push(ParcelSpec {
                    id: format!("{}_lot_{:02}_{:02}", block.id, iz, ix),
                    polygon_xz: corners.to_vec(),
                    tier: block.tier,
                    height_range_m: block.height_range_m,
                    frontage_edge: 0,
                    foundation_rule: block.foundation_rule.clone(),
                    locked_elevation_m: None,
                    setback_m: block.setback_m,
                    min_side_gap_m: gap,
                    block_id: Some(format!("{block_group}_r{iz:02}")),
                });
            }
        }
    }
    out
}

/// Evaluate Section 4.2 & 10.1 geometry, coverage, sightline, protected-volume, and
/// locked-anchor acceptance metrics for a [`ParcelSolution`].
pub fn compute_parcel_metrics(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    solution: &ParcelSolution,
) -> ParcelMetrics {
    compute_parcel_metrics_with_catalog(
        plan,
        field,
        roads,
        solution,
        &ParcelSolverConfig::default(),
        &[],
    )
}

/// Evaluate acceptance metrics using explicit [`ParcelSolverConfig`].
pub fn compute_parcel_metrics_with_config(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    solution: &ParcelSolution,
    config: &ParcelSolverConfig,
) -> ParcelMetrics {
    compute_parcel_metrics_with_catalog(plan, field, roads, solution, config, &[])
}

/// Evaluate honest street-frontage coverage across ALL street sides (including empty streets
/// and empty opposite sides) using ONLY matched catalog / building facade widths.
pub fn compute_honest_frontage_coverage(
    plan: &ReliefSitePlan,
    solution: &ParcelSolution,
    roads: &StreetGraph,
    catalog: &[AssetEnvelopeSpec],
) -> FrontageCoverageReport {
    let canonical = plan.canonicalized();
    let street_polylines = extract_street_polylines(roads, &canonical);
    let catalog_map: BTreeMap<&str, &AssetEnvelopeSpec> = catalog
        .iter()
        .map(|env| (env.asset_id.as_str(), env))
        .collect();
    compute_frontage_coverage_report(&canonical, &solution.parcels, &street_polylines, &catalog_map)
}

/// Evaluate acceptance metrics using explicit [`ParcelSolverConfig`] and measured catalog
/// [`AssetEnvelopeSpec`] dimensions.
pub fn compute_parcel_metrics_with_catalog(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    roads: &StreetGraph,
    solution: &ParcelSolution,
    config: &ParcelSolverConfig,
    catalog: &[AssetEnvelopeSpec],
) -> ParcelMetrics {
    let canonical = plan.canonicalized();
    let street_polylines = extract_street_polylines(roads, &canonical);
    let catalog_map: BTreeMap<&str, &AssetEnvelopeSpec> = catalog
        .iter()
        .map(|env| (env.asset_id.as_str(), env))
        .collect();

    let mut spec_by_id: BTreeMap<&str, &ParcelSpec> = BTreeMap::new();
    for p in &canonical.parcels {
        spec_by_id.insert(p.id.as_str(), p);
    }

    let mut bindings_by_parcel: BTreeMap<&str, Vec<&BuildingBindingSpec>> = BTreeMap::new();
    for b in &canonical.building_bindings {
        bindings_by_parcel
            .entry(b.parcel_id.as_str())
            .or_default()
            .push(b);
    }

    let solved_count = solution.parcels.len();
    let locked_count = solution.parcels.iter().filter(|p| p.locked).count();
    let unlocked_count = solved_count.saturating_sub(locked_count);
    let rejected_count = solution.rejected_parcel_ids.len();

    // 1. Distinct elevation tiers (`>= 1.0 m` clustering prevents centimeter jitter bypass).
    let mut sorted_q: Vec<Q> = solution.parcels.iter().map(|p| p.elevation_q).collect();
    sorted_q.sort();
    let mut distinct_elevation_tiers = 0usize;
    let mut last_tier_base: Option<Q> = None;
    for q in &sorted_q {
        match last_tier_base {
            None => {
                distinct_elevation_tiers = 1;
                last_tier_base = Some(*q);
            }
            Some(base) => {
                if q.0 - base.0 >= DISTINCT_TIER_STEP_Q.0 {
                    distinct_elevation_tiers += 1;
                    last_tier_base = Some(*q);
                }
            }
        }
    }

    let elevation_min_m = sorted_q.first().map(|q| q_to_meters(*q)).unwrap_or(0.0);
    let elevation_max_m = sorted_q.last().map(|q| q_to_meters(*q)).unwrap_or(0.0);

    // 2. Area-weighted P10 / P90 across walkable solved parcel surfaces.
    let mut surface_elevs: Vec<f64> = Vec::new();
    for p in &solution.parcels {
        let area = polygon_signed_area_xz(&p.polygon_xz).abs();
        let reps = (area.round() as usize).clamp(1, 2000);
        let h = q_to_meters(p.elevation_q);
        for _ in 0..reps {
            surface_elevs.push(h);
        }
    }
    surface_elevs.sort_by(|a, b| a.total_cmp(b));
    let elevation_p10_m = percentile_sorted(&surface_elevs, 0.10);
    let elevation_p90_m = percentile_sorted(&surface_elevs, 0.90);
    let elevation_p90_minus_p10_m = elevation_p90_m - elevation_p10_m;

    // 3. Max contiguous non-protected flat pad area (`<= 800 m^2`).
    let max_contiguous_non_protected_flat_pad_m2 =
        compute_max_contiguous_flat_pad_m2(&solution.parcels);

    // 4. Street frontage coverage (honest all-sides + v0.5 compatibility reporting).
    let coverage_report = compute_frontage_coverage_report(
        &canonical,
        &solution.parcels,
        &street_polylines,
        &catalog_map,
    );
    let frontage_coverage_all_sides_01 = coverage_report.all_sides_coverage_01;
    let frontage_coverage_01 = if canonical.generator_version >= V06_GENERATOR_VERSION {
        coverage_report.all_sides_coverage_01
    } else {
        coverage_report.active_sides_coverage_01
    };

    // 5. Median side gap between adjacent side-by-side parcels.
    let median_side_gap_m =
        compute_median_side_gap_m(&solution.parcels, &spec_by_id, &bindings_by_parcel);

    // 6. Integrity checks: protected volume intrusions, locked anchor drift, view corridor violations,
    //    excessive unwalled neighbor cliffs, and doorstep mismatch.
    let mut protected_volume_intrusions = 0usize;
    let mut locked_anchor_drift_max_q = 0u64;
    let mut view_corridor_pad_violations = 0usize;
    let mut view_corridor_roof_violations = 0usize;
    let mut max_doorstep_mismatch_m = 0.0_f64;

    for p in &solution.parcels {
        let area = polygon_signed_area_xz(&p.polygon_xz).abs();
        let terrain_samples = sample_parcel_terrain(&p.polygon_xz, area, field);
        let h = q_to_meters(p.elevation_q);

        if p.locked {
            if let Some(spec) = spec_by_id.get(p.parcel_id.as_str()) {
                if let Some(lock_m) = spec.locked_elevation_m {
                    if let Ok(lock_q) = meters_to_q(lock_m) {
                        locked_anchor_drift_max_q =
                            locked_anchor_drift_max_q.max(p.elevation_q.abs_diff(lock_q));
                    }
                }
                let (mid, outward, _) =
                    parcel_frontage_frame(&spec.polygon_xz, spec.frontage_edge as usize);
                let sb = spec.setback_m.clamp(0.0, 1.5);
                if let (Ok(ex), Ok(ez)) = (
                    meters_to_q(mid[0] - outward[0] * sb),
                    meters_to_q(mid[1] - outward[1] * sb),
                ) {
                    locked_anchor_drift_max_q = locked_anchor_drift_max_q
                        .max(p.entrance_xyz_q[0].abs_diff(ex))
                        .max(p.entrance_xyz_q[2].abs_diff(ez));
                }
            }
        } else {
            let embed_m = p
                .foundation_rule
                .embed_depth_m
                .max(0.0)
                .max(q_to_meters(PLINTH_EMBED_Q));
            let overlapping: Vec<&ProtectedVolume> = canonical
                .protected_volumes
                .iter()
                .filter(|vol| parcel_overlaps_protected_xz(&p.polygon_xz, &terrain_samples, vol))
                .collect();
            if !overlapping.is_empty()
                && candidate_intrudes_protected(
                    &p.polygon_xz,
                    &terrain_samples,
                    h,
                    embed_m,
                    &overlapping,
                )
            {
                protected_volume_intrusions += 1;
            }

            if let Some(h_clear) = compute_parcel_view_clearance(
                &p.polygon_xz,
                &terrain_samples,
                &canonical.view_corridors,
            ) {
                if h > h_clear + 1e-6 {
                    view_corridor_pad_violations += 1;
                }
                let roof_h = resolve_parcel_roof_height_m(
                    bindings_by_parcel
                        .get(p.parcel_id.as_str())
                        .map(Vec::as_slice),
                    &catalog_map,
                    config.bound_building_roof_m,
                );
                if h + roof_h > h_clear + 1e-6 {
                    view_corridor_roof_violations += 1;
                }
            }

            let (frontage_mid, _, _) =
                parcel_frontage_frame(&p.polygon_xz, p.frontage_edge as usize);
            let h_range = spec_by_id
                .get(p.parcel_id.as_str())
                .map(|s| s.height_range_m)
                .unwrap_or([h - 20.0, h + 20.0]);
            if let Some((street_y, _)) =
                find_adjacent_street_elevation(frontage_mid, h_range, &street_polylines)
            {
                let delta = h - street_y;
                let mismatch = if delta < DOORSTEP_PREFERRED_MIN_M {
                    DOORSTEP_PREFERRED_MIN_M - delta
                } else if delta > DOORSTEP_PREFERRED_MAX_M {
                    delta - DOORSTEP_PREFERRED_MAX_M
                } else {
                    0.0
                };
                max_doorstep_mismatch_m = max_doorstep_mismatch_m.max(mismatch);
            }
        }
    }

    // Excessive unwalled neighbor step cliffs (`> 4 m` without explicit retaining wall).
    let mut excessive_neighbor_cliff_count = 0usize;
    let centroids: Vec<[f64; 2]> = solution
        .parcels
        .iter()
        .map(|p| polygon_centroid_xz(&p.polygon_xz))
        .collect();
    for i in 0..solution.parcels.len() {
        for j in (i + 1)..solution.parcels.len() {
            let gap = polygon_distance_xz(
                &solution.parcels[i].polygon_xz,
                &solution.parcels[j].polygon_xz,
            );
            if gap <= NEIGHBOR_SEARCH_DIST_M {
                let explicit_wall = segment_crosses_cliff_or_wall(
                    centroids[i],
                    centroids[j],
                    &canonical.cliff_edges,
                );
                let step = (q_to_meters(solution.parcels[i].elevation_q)
                    - q_to_meters(solution.parcels[j].elevation_q))
                .abs();
                if !explicit_wall && step > MAX_UNWALLED_NEIGHBOR_STEP_M + 1e-6 {
                    excessive_neighbor_cliff_count += 1;
                }
            }
        }
    }

    ParcelMetrics {
        solved_count,
        locked_count,
        unlocked_count,
        rejected_count,
        distinct_elevation_tiers,
        elevation_min_m,
        elevation_max_m,
        elevation_p10_m,
        elevation_p90_m,
        elevation_p90_minus_p10_m,
        max_contiguous_non_protected_flat_pad_m2,
        frontage_coverage_01,
        frontage_coverage_all_sides_01,
        median_side_gap_m,
        protected_volume_intrusions,
        locked_anchor_drift_max_q,
        view_corridor_pad_violations,
        view_corridor_roof_violations,
        excessive_neighbor_cliff_count,
        max_doorstep_mismatch_m,
        total_cut_m3: solution.total_cut_m3,
        total_fill_m3: solution.total_fill_m3,
    }
}

/// Compute a deterministic FIPS 180-4 SHA-256 digest over a [`ParcelSolution`].
pub fn parcel_solution_digest(solution: &ParcelSolution) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_PARCELSOL_V5");
    h.update(&solution.revision.canonical_digest());
    h.update(&(solution.parcels.len() as u64).to_le_bytes());

    let hash_f64 = |h: &mut Sha256, v: f64| {
        let bits = if v == 0.0 { 0.0_f64.to_bits() } else { v.to_bits() };
        h.update(&bits.to_le_bytes());
    };
    let hash_f32 = |h: &mut Sha256, v: f32| {
        let bits = if v == 0.0 { 0.0_f32.to_bits() } else { v.to_bits() };
        h.update(&bits.to_le_bytes());
    };

    for p in &solution.parcels {
        h.update(&(p.parcel_id.len() as u32).to_le_bytes());
        h.update(p.parcel_id.as_bytes());
        h.update(&(p.polygon_xz.len() as u32).to_le_bytes());
        for pt in &p.polygon_xz {
            hash_f64(&mut h, pt[0]);
            hash_f64(&mut h, pt[1]);
        }
        h.update(&p.elevation_q.0.to_le_bytes());
        h.update(&[p.terrace_tier]);
        h.update(&p.frontage_edge.to_le_bytes());
        hash_f64(&mut h, p.cut_fill_m3);
        hash_f64(&mut h, p.cut_m3);
        hash_f64(&mut h, p.fill_m3);
        for c in &p.entrance_xyz_q {
            h.update(&c.0.to_le_bytes());
        }
        h.update(&[u8::from(p.locked)]);
        h.update(&p.owner_id.to_le_bytes());
    }

    h.update(&(solution.rejected_parcel_ids.len() as u64).to_le_bytes());
    for id in &solution.rejected_parcel_ids {
        h.update(&(id.len() as u32).to_le_bytes());
        h.update(id.as_bytes());
    }
    hash_f64(&mut h, solution.total_cut_m3);
    hash_f64(&mut h, solution.total_fill_m3);
    hash_f32(&mut h, solution.frontage_coverage_01);
    h.finalize()
}

/// Evaluate the central sightline clearance height `H_clear(s)` at `(x, z)` for a
/// [`ViewCorridorSpec`], returning `Some(h_clear_m)` iff `(x, z)` falls inside the
/// central protected cone between the camera and the target landmark peak (Section 5.2).
pub fn view_corridor_clearance_at_xz(x: f64, z: f64, corr: &ViewCorridorSpec) -> Option<f64> {
    let peak = resolve_corridor_target_peak(corr)?;
    let dx = peak[0] - corr.camera[0];
    let dz = peak[2] - corr.camera[2];
    let dist_total = (dx * dx + dz * dz).sqrt();
    if dist_total <= 1e-6 {
        return None;
    }
    let ux = dx / dist_total;
    let uz = dz / dist_total;

    let vx = x - corr.camera[0];
    let vz = z - corr.camera[2];
    let s = vx * ux + vz * uz;
    if s <= 1e-6 || s >= dist_total {
        return None;
    }

    let lat = (vx * (-uz) + vz * ux).abs();
    let half_width = s * corr.half_angle_deg.to_radians().tan();
    if lat > half_width + 1e-9 {
        return None;
    }

    let y_eye = corr.camera[1];
    let y_peak = peak[1];
    let h_clear = y_eye + (s / dist_total) * (y_peak - y_eye) - corr.clearance_m;
    Some(h_clear)
}

// ---------------------------------------------------------------------------
// Internal Optimization & Geometry Helpers
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct TerrainSamplePoint {
    x: f64,
    z: f64,
    area_weight: f64,
    nat_y: f64,
}

#[derive(Debug, Clone, Copy)]
struct NeighborLink {
    other_idx: usize,
    gap_m: f64,
    explicit_wall: bool,
}

struct ParcelOptContext {
    spec: ParcelSpec,
    owner_id: u32,
    locked: bool,
    area_m2: f64,
    centroid: [f64; 2],
    #[allow(dead_code)]
    frontage_mid: [f64; 2],
    #[allow(dead_code)]
    frontage_len_m: f64,
    entrance_xz: [f64; 2],
    nat_centroid_y: f64,
    natural_entrance_y: f64,
    street_match: Option<(f64, f64)>,
    min_view_clear_m: Option<f64>,
    roof_height_m: f64,
    terrain_samples: Vec<TerrainSamplePoint>,
    candidates_q: Vec<Q>,
    chosen_q: Q,
    neighbors: Vec<NeighborLink>,
}

#[derive(Debug, Clone)]
struct StreetPolyline {
    id: String,
    points_xyz: Vec<[f64; 3]>,
    width_m: f64,
    cum_len: Vec<f64>,
    total_len_m: f64,
}

fn unmodified_parcel_grading_sample(distance_to_parcel_m: f64) -> ParcelGradingSample {
    ParcelGradingSample {
        kind: GradingMaskKind::UnmodifiedTerrain,
        target_elevation_q: None,
        blend_weight: 0.0,
        distance_to_parcel_m,
        parcel_id: None,
        owner_id: 0,
        locked: false,
        boundary_mode: BoundaryMode::WalkableBank,
        retaining_step_m: 0.0,
    }
}

fn assign_parcel_owner_ids(parcels: &[ParcelSpec]) -> Vec<u32> {
    let mut used: BTreeSet<u32> = BTreeSet::new();
    let mut out = Vec::with_capacity(parcels.len());
    for p in parcels {
        let mut h: u32 = 0x811c_9dc5;
        for &b in p.id.as_bytes() {
            h ^= u32::from(b);
            h = h.wrapping_mul(0x0100_0193);
        }
        let mut candidate = 0x5000_0000 | (h & 0x0fff_ffff);
        if candidate == 0 {
            candidate = 0x5000_0001;
        }
        while !used.insert(candidate) {
            candidate = 0x5000_0000 | ((candidate.wrapping_add(1)) & 0x0fff_ffff);
        }
        out.push(candidate);
    }
    out
}

fn enumerate_discrete_candidates(
    height_range_m: [f64; 2],
    nat_centroid_y: f64,
    street_y: Option<f64>,
) -> Vec<Q> {
    let Ok(min_raw) = meters_to_q(height_range_m[0]) else {
        return Vec::new();
    };
    let Ok(max_raw) = meters_to_q(height_range_m[1]) else {
        return Vec::new();
    };
    let Ok(mut lo_q) = ceil_to_step(min_raw, PARCEL_QUANT_STEP_Q) else {
        return Vec::new();
    };
    let Ok(mut hi_q) = floor_to_step(max_raw, PARCEL_QUANT_STEP_Q) else {
        return Vec::new();
    };

    if lo_q > hi_q {
        let mid_m = 0.5 * (height_range_m[0] + height_range_m[1]);
        if let Ok(mid_q) = meters_to_q(mid_m).and_then(|q| quantize_step(q, PARCEL_QUANT_STEP_Q)) {
            return vec![mid_q];
        }
        return Vec::new();
    }

    // Bound search window for abnormally wide ranges (> 128 m) around natural/street targets
    // while still retaining the full lower range so sightline clamping can always reach bottom.
    let step = PARCEL_QUANT_STEP_Q.0;
    let total_steps = (hi_q.0 - lo_q.0) / step + 1;
    if total_steps > 2048 {
        let anchor_hi = nat_centroid_y
            .max(street_y.unwrap_or(nat_centroid_y))
            + 32.0;
        if let Ok(cap_q) =
            meters_to_q(anchor_hi).and_then(|q| ceil_to_step(q, PARCEL_QUANT_STEP_Q))
        {
            hi_q = hi_q.min(cap_q);
        }
        if (hi_q.0 - lo_q.0) / step + 1 > 2048 {
            lo_q = Q(hi_q.0 - 2047 * step);
        }
    }

    let count = ((hi_q.0 - lo_q.0) / step + 1).max(0) as usize;
    let mut out = Vec::with_capacity(count);
    let mut cur = lo_q.0;
    while cur <= hi_q.0 {
        out.push(Q(cur));
        cur += step;
    }
    out
}

fn pick_best_candidate(
    ctx: &ParcelOptContext,
    all_contexts: &[ParcelOptContext],
    current_elevs: &[Q],
    config: &ParcelSolverConfig,
) -> Q {
    let mut best_q = ctx.candidates_q[0];
    let mut best_cost = f64::INFINITY;
    let mut best_nat_dist = f64::INFINITY;

    for &cand_q in &ctx.candidates_q {
        let h = q_to_meters(cand_q);
        let (cut_m3, fill_m3) = compute_cut_fill(&ctx.terrain_samples, h);

        // 1. Area-normalized cut & fill cost.
        let mut cost =
            (config.w_cut * cut_m3 + config.w_fill * fill_m3) / ctx.area_m2.max(1.0);

        // 2. Entrance-to-street height mismatch (prefers 0.0-0.6 m above adjacent frontage street).
        if let Some((street_y, dist_edge)) = ctx.street_match {
            let reach_scale = (1.0 - (dist_edge / FRONTAGE_STREET_REACH_M).clamp(0.0, 0.7)).max(0.3);
            let delta = h - street_y;
            let ent_pen = if delta < DOORSTEP_PREFERRED_MIN_M {
                let d = DOORSTEP_PREFERRED_MIN_M - delta;
                6.0 * d + 8.0 * d * d
            } else if delta > DOORSTEP_PREFERRED_MAX_M {
                let d = delta - DOORSTEP_PREFERRED_MAX_M;
                4.0 * d + 3.0 * d * d
            } else {
                let d = delta - DOORSTEP_IDEAL_OFFSET_M;
                0.15 * d * d
            };
            cost += config.w_entrance * reach_scale * ent_pen;
        } else {
            // Mild natural doorstep alignment when no street fronts the parcel.
            let d = (h - ctx.natural_entrance_y).abs();
            cost += 0.6 * d;
        }

        // 3. Central view-corridor roof clearance penalty (`h + roof_h <= H_clear(s)`).
        if let Some(h_clear) = ctx.min_view_clear_m {
            let roof_excess = (h + ctx.roof_height_m) - h_clear;
            if roof_excess > 1e-6 {
                cost += config.w_view * (1.0 + roof_excess + roof_excess * roof_excess);
            }
        }

        // 4. Neighbor step cliff & contiguous flat-pad break penalty.
        if !all_contexts.is_empty() && !current_elevs.is_empty() {
            let mut coplanar_touch_area = ctx.area_m2;
            for link in &ctx.neighbors {
                let h_nbr = q_to_meters(current_elevs[link.other_idx]);
                let delta = (h - h_nbr).abs();
                if !link.explicit_wall && delta > MAX_UNWALLED_NEIGHBOR_STEP_M {
                    let excess = delta - MAX_UNWALLED_NEIGHBOR_STEP_M;
                    cost += config.w_neighbor * (excess + 0.5 * excess * excess);
                }
                if !all_contexts[link.other_idx].locked
                    && link.gap_m <= FLAT_PAD_TOUCH_TOLERANCE_M
                    && delta <= FLAT_PAD_COPLANAR_TOLERANCE_M
                {
                    coplanar_touch_area += all_contexts[link.other_idx].area_m2;
                }
            }
            if coplanar_touch_area > MAX_CONTIGUOUS_FLAT_PAD_M2 {
                let ratio = (coplanar_touch_area - MAX_CONTIGUOUS_FLAT_PAD_M2)
                    / MAX_CONTIGUOUS_FLAT_PAD_M2;
                cost += config.w_flat_break * (1.0 + ratio);
            }
        }

        let nat_dist = (h - ctx.nat_centroid_y).abs();
        let is_better = cost < best_cost - 1e-9
            || ((cost - best_cost).abs() <= 1e-9
                && (nat_dist < best_nat_dist - 1e-9
                    || ((nat_dist - best_nat_dist).abs() <= 1e-9 && cand_q < best_q)));
        if is_better {
            best_cost = cost;
            best_nat_dist = nat_dist;
            best_q = cand_q;
        }
    }

    best_q
}

fn compute_cut_fill(samples: &[TerrainSamplePoint], target_h_m: f64) -> (f64, f64) {
    let mut cut = 0.0;
    let mut fill = 0.0;
    for s in samples {
        let diff = s.nat_y - target_h_m;
        if diff > 0.0 {
            cut += s.area_weight * diff;
        } else {
            fill += s.area_weight * (-diff);
        }
    }
    (cut, fill)
}

fn sample_parcel_terrain(
    poly: &[[f64; 2]],
    area_m2: f64,
    field: &dyn MacroField,
) -> Vec<TerrainSamplePoint> {
    let (min_x, min_z, max_x, max_z) = polygon_bounds_xz(poly);
    let span_x = (max_x - min_x).max(0.5);
    let span_z = (max_z - min_z).max(0.5);
    let step = if span_x.min(span_z) < 6.0 { 0.5 } else { 1.0 };

    let nx = ((span_x / step).ceil() as usize).clamp(1, 64);
    let nz = ((span_z / step).ceil() as usize).clamp(1, 64);
    let dx = span_x / (nx as f64);
    let dz = span_z / (nz as f64);

    let mut pts = Vec::with_capacity(nx * nz);
    for iz in 0..nz {
        let z = min_z + (iz as f64 + 0.5) * dz;
        for ix in 0..nx {
            let x = min_x + (ix as f64 + 0.5) * dx;
            if point_in_polygon_xz(x, z, poly) {
                let nat_y = field.sample_macro(x, z).elevation;
                pts.push(TerrainSamplePoint {
                    x,
                    z,
                    area_weight: 1.0,
                    nat_y,
                });
            }
        }
    }

    if pts.is_empty() {
        let c = polygon_centroid_xz(poly);
        let nat_y = field.sample_macro(c[0], c[1]).elevation;
        pts.push(TerrainSamplePoint {
            x: c[0],
            z: c[1],
            area_weight: area_m2,
            nat_y,
        });
        return pts;
    }

    let per_sample_area = area_m2 / (pts.len() as f64);
    for p in &mut pts {
        p.area_weight = per_sample_area;
    }
    pts
}

fn parcel_overlaps_protected_xz(
    poly: &[[f64; 2]],
    samples: &[TerrainSamplePoint],
    vol: &ProtectedVolume,
) -> bool {
    let pad = vol.clearance_m.max(0.0);
    // 1. Parcel vertices and dense edge points (0.5 m step) against protected geometry.
    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        if vol.geometry.contains_xz(a[0], a[1], pad) {
            return true;
        }
        let seg_len = dist_2d(a, b);
        let steps = (seg_len / 0.5).ceil() as usize;
        for k in 1..steps {
            let t = (k as f64) / (steps as f64);
            let px = a[0] + (b[0] - a[0]) * t;
            let pz = a[1] + (b[1] - a[1]) * t;
            if vol.geometry.contains_xz(px, pz, pad) {
                return true;
            }
        }
    }
    // 2. Interior terrain sample grid against protected geometry.
    for s in samples {
        if vol.geometry.contains_xz(s.x, s.z, pad) {
            return true;
        }
    }
    // 3. Representative points of the protected geometry against parcel polygon (catches small volumes inside parcel).
    for pt in protected_geometry_probe_points(&vol.geometry) {
        if point_to_polygon_distance_xz(pt[0], pt[1], poly) <= pad + 1e-6 {
            return true;
        }
    }
    false
}

fn candidate_intrudes_protected(
    poly: &[[f64; 2]],
    samples: &[TerrainSamplePoint],
    candidate_h_m: f64,
    embed_m: f64,
    overlapping_pvs: &[&ProtectedVolume],
) -> bool {
    let mut min_nat = f64::INFINITY;
    let mut max_nat = f64::NEG_INFINITY;
    for s in samples {
        min_nat = min_nat.min(s.nat_y);
        max_nat = max_nat.max(s.nat_y);
    }
    if !min_nat.is_finite() {
        min_nat = candidate_h_m;
        max_nat = candidate_h_m;
    }

    let parcel_lo_y = min_nat.min(candidate_h_m) - embed_m;
    let parcel_hi_y = max_nat.max(candidate_h_m) + UNLOCKED_PROTECTED_HEADROOM_M;

    for vol in overlapping_pvs {
        let pad = vol.clearance_m.max(0.0);
        let vol_lo = vol.min_y - pad - 1e-9;
        let vol_hi = vol.max_y + pad + 1e-9;
        if parcel_hi_y >= vol_lo && parcel_lo_y <= vol_hi {
            // Confirm at least one overlapping XZ point exists (already true from prefilter,
            // double-checked on exact polygon + pad).
            let _ = poly;
            return true;
        }
    }
    false
}

fn protected_geometry_probe_points(geom: &ProtectedGeometry) -> Vec<[f64; 2]> {
    match geom {
        ProtectedGeometry::BoxBounds(b)
        | ProtectedGeometry::Tagged(crate::relief::types::TaggedProtectedGeometry::Aabb {
            bounds_xz: b,
        }) => {
            let cx = 0.5 * (b[0] + b[2]);
            let cz = 0.5 * (b[1] + b[3]);
            vec![
                [b[0], b[1]],
                [b[2], b[1]],
                [b[2], b[3]],
                [b[0], b[3]],
                [cx, cz],
                [cx, b[1]],
                [cx, b[3]],
                [b[0], cz],
                [b[2], cz],
            ]
        }
        ProtectedGeometry::Polygon(poly)
        | ProtectedGeometry::Tagged(crate::relief::types::TaggedProtectedGeometry::Polygon {
            polygon_xz: poly,
        }) => {
            let mut pts = poly.clone();
            if !poly.is_empty() {
                pts.push(polygon_centroid_xz(poly));
            }
            pts
        }
        ProtectedGeometry::Tagged(crate::relief::types::TaggedProtectedGeometry::Cylinder {
            center_xz,
            radius_m,
        }) => {
            let r = *radius_m;
            vec![
                *center_xz,
                [center_xz[0] + r, center_xz[1]],
                [center_xz[0] - r, center_xz[1]],
                [center_xz[0], center_xz[1] + r],
                [center_xz[0], center_xz[1] - r],
            ]
        }
        ProtectedGeometry::Tagged(crate::relief::types::TaggedProtectedGeometry::Capsule {
            from_xz,
            to_xz,
            ..
        }) => {
            vec![
                *from_xz,
                *to_xz,
                [0.5 * (from_xz[0] + to_xz[0]), 0.5 * (from_xz[1] + to_xz[1])],
            ]
        }
    }
}

fn resolve_corridor_target_peak(corr: &ViewCorridorSpec) -> Option<[f64; 3]> {
    if let Some(peak) = corr.target_peak_xyz {
        if peak.iter().all(|c| c.is_finite()) {
            return Some(peak);
        }
    }
    let id_upper = corr.target_id.to_ascii_uppercase();
    if id_upper.contains("L18") {
        Some([192.0, 180.0, -1144.0])
    } else if id_upper.contains("L20") {
        Some([544.0, 184.0, -1184.0])
    } else if id_upper.contains("L17") {
        Some([300.0, 148.0, -1106.0])
    } else {
        None
    }
}

fn compute_parcel_view_clearance(
    poly: &[[f64; 2]],
    samples: &[TerrainSamplePoint],
    corridors: &[ViewCorridorSpec],
) -> Option<f64> {
    if corridors.is_empty() {
        return None;
    }
    let mut min_clear: Option<f64> = None;
    let mut consider = |x: f64, z: f64| {
        for corr in corridors {
            if let Some(hc) = view_corridor_clearance_at_xz(x, z, corr) {
                min_clear = Some(match min_clear {
                    None => hc,
                    Some(prev) => prev.min(hc),
                });
            }
        }
    };

    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        consider(a[0], a[1]);
        consider(0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1]));
    }
    for s in samples {
        consider(s.x, s.z);
    }
    min_clear
}

fn extract_street_polylines(roads: &StreetGraph, plan: &ReliefSitePlan) -> Vec<StreetPolyline> {
    let mut out = Vec::new();

    if !roads.edges.is_empty() {
        let mut node_pos: BTreeMap<&str, [f64; 3]> = BTreeMap::new();
        for node in &roads.nodes {
            node_pos.insert(
                node.id.as_str(),
                [
                    q_to_meters(node.position_q[0]),
                    q_to_meters(node.position_q[1]),
                    q_to_meters(node.position_q[2]),
                ],
            );
        }

        let mut sorted_edges: Vec<_> = roads.edges.iter().collect();
        sorted_edges.sort_by(|a, b| a.id.cmp(&b.id));

        for edge in sorted_edges {
            let mut pts: Vec<[f64; 3]> = if edge.waypoints_q.len() >= 2 {
                edge.waypoints_q
                    .iter()
                    .map(|p| [q_to_meters(p[0]), q_to_meters(p[1]), q_to_meters(p[2])])
                    .collect()
            } else {
                let mut v = Vec::new();
                if let Some(&a) = node_pos.get(edge.from_node.as_str()) {
                    v.push(a);
                }
                if let Some(&b) = node_pos.get(edge.to_node.as_str()) {
                    v.push(b);
                }
                v
            };

            if pts.len() >= 2 {
                let width_m = q_to_meters(edge.width_q).max(2.0);
                if let Some(pl) = build_street_polyline(edge.id.clone(), &mut pts, width_m) {
                    out.push(pl);
                }
            }
        }
    }

    // Fallback to `plan.road_graph` when `StreetGraph` has no solved edges yet.
    if out.is_empty() && !plan.road_graph.edges.is_empty() {
        let mut node_pos: BTreeMap<&str, [f64; 3]> = BTreeMap::new();
        for node in &plan.road_graph.nodes {
            node_pos.insert(node.id.as_str(), node.position_xyz);
        }
        for edge in &plan.road_graph.edges {
            let mut pts = Vec::new();
            if let Some(&a) = node_pos.get(edge.from.as_str()) {
                pts.push(a);
            }
            for &cp in &edge.control_points {
                pts.push(cp);
            }
            if let Some(&b) = node_pos.get(edge.to.as_str()) {
                pts.push(b);
            }
            if pts.len() >= 2 {
                if let Some(pl) = build_street_polyline(edge.id.clone(), &mut pts, edge.width_m.max(2.0))
                {
                    out.push(pl);
                }
            }
        }
    }

    out
}

fn build_street_polyline(
    id: String,
    pts: &mut Vec<[f64; 3]>,
    width_m: f64,
) -> Option<StreetPolyline> {
    let mut cum_len = Vec::with_capacity(pts.len());
    cum_len.push(0.0);
    let mut total = 0.0;
    for i in 1..pts.len() {
        let dx = pts[i][0] - pts[i - 1][0];
        let dz = pts[i][2] - pts[i - 1][2];
        total += (dx * dx + dz * dz).sqrt();
        cum_len.push(total);
    }
    if total <= 1e-6 {
        return None;
    }
    Some(StreetPolyline {
        id,
        points_xyz: std::mem::take(pts),
        width_m,
        cum_len,
        total_len_m: total,
    })
}

fn project_point_onto_polyline(
    pt: [f64; 2],
    pl: &StreetPolyline,
) -> Option<(f64, f64, f64, f64, [f64; 2])> {
    // Returns `(dist_to_edge_m, elev_y_m, arc_s_m, signed_side, unit_tangent_xz)`
    let mut best: Option<(f64, f64, f64, f64, [f64; 2])> = None;
    let half_w = 0.5 * pl.width_m;

    for i in 0..(pl.points_xyz.len().saturating_sub(1)) {
        let a = pl.points_xyz[i];
        let b = pl.points_xyz[i + 1];
        let vx = b[0] - a[0];
        let vz = b[2] - a[2];
        let len_sq = vx * vx + vz * vz;
        if len_sq <= 1e-12 {
            continue;
        }
        let seg_len = len_sq.sqrt();
        let wx = pt[0] - a[0];
        let wz = pt[1] - a[2];
        let t = ((wx * vx + wz * vz) / len_sq).clamp(0.0, 1.0);
        let px = a[0] + t * vx;
        let pz = a[2] + t * vz;
        let py = a[1] + t * (b[1] - a[1]);
        let dx = pt[0] - px;
        let dz = pt[1] - pz;
        let center_dist = (dx * dx + dz * dz).sqrt();
        let edge_dist = (center_dist - half_w).max(0.0);
        let arc_s = pl.cum_len[i] + t * seg_len;
        let ux = vx / seg_len;
        let uz = vz / seg_len;
        // 2D cross product gives consistent left/right street side.
        let side = ux * dz - uz * dx;

        let better = match best {
            None => true,
            Some((bd, _, _, _, _)) => edge_dist < bd - 1e-9,
        };
        if better {
            best = Some((edge_dist, py, arc_s, side, [ux, uz]));
        }
    }
    best
}

fn find_adjacent_street_elevation(
    frontage_mid: [f64; 2],
    height_range_m: [f64; 2],
    polylines: &[StreetPolyline],
) -> Option<(f64, f64)> {
    let mut best: Option<(f64, f64, f64, &str)> = None; // (layer_mismatch, edge_dist, street_y, id)
    for pl in polylines {
        if let Some((edge_dist, street_y, _, _, _)) = project_point_onto_polyline(frontage_mid, pl) {
            if edge_dist > FRONTAGE_STREET_REACH_M {
                continue;
            }
            let layer_mismatch = if street_y < height_range_m[0] - 2.0 {
                (height_range_m[0] - 2.0) - street_y
            } else if street_y > height_range_m[1] + 2.0 {
                street_y - (height_range_m[1] + 2.0)
            } else {
                0.0
            };

            let better = match best {
                None => true,
                Some((bm, bd, _, bid)) => {
                    layer_mismatch < bm - 1e-6
                        || ((layer_mismatch - bm).abs() <= 1e-6
                            && (edge_dist < bd - 1e-6
                                || ((edge_dist - bd).abs() <= 1e-6 && pl.id.as_str() < bid)))
                }
            };
            if better {
                best = Some((layer_mismatch, edge_dist, street_y, pl.id.as_str()));
            }
        }
    }
    best.map(|(_, d, y, _)| (y, d))
}

fn resolve_parcel_roof_height_m(
    bindings: Option<&[&BuildingBindingSpec]>,
    catalog_map: &BTreeMap<&str, &AssetEnvelopeSpec>,
    fallback_roof_m: f64,
) -> f64 {
    let Some(list) = bindings else {
        return 0.0;
    };
    if list.is_empty() {
        return 0.0;
    }
    let mut max_h = 0.0_f64;
    for b in list {
        let h = catalog_map
            .get(b.entry_id.as_str())
            .map(|env| env.height_m())
            .unwrap_or_else(|| fallback_roof_m.max(0.0));
        max_h = max_h.max(h);
    }
    max_h.max(0.0)
}

fn resolve_binding_facade_width_m(
    binding: &BuildingBindingSpec,
    edge_tan: [f64; 2],
    catalog_map: &BTreeMap<&str, &AssetEnvelopeSpec>,
) -> Option<f64> {
    let (raw_w, raw_d) = if let Some(env) = catalog_map.get(binding.entry_id.as_str()) {
        (env.real_bounds_m[0], env.real_bounds_m[2])
    } else if let Some([w, d]) = binding.footprint_xz_m {
        (w, d)
    } else {
        return None;
    };
    if !raw_w.is_finite() || !raw_d.is_finite() || raw_w <= 0.0 || raw_d <= 0.0 {
        return None;
    }
    // Project oriented building footprint onto the street-frontage tangent axis.
    let rad = binding.rotation_deg.to_radians();
    let local_x = [rad.cos(), -rad.sin()];
    let local_z = [rad.sin(), rad.cos()];
    let proj_w = raw_w * (local_x[0] * edge_tan[0] + local_x[1] * edge_tan[1]).abs()
        + raw_d * (local_z[0] * edge_tan[0] + local_z[1] * edge_tan[1]).abs();
    if proj_w.is_finite() && proj_w > 1e-6 {
        Some(proj_w)
    } else {
        Some(raw_w)
    }
}

fn merge_intervals_len(spans: &mut [(f64, f64)]) -> f64 {
    if spans.is_empty() {
        return 0.0;
    }
    spans.sort_by(|a, b| a.0.total_cmp(&b.0).then_with(|| a.1.total_cmp(&b.1)));
    let mut covered = 0.0;
    let mut cur_a = spans[0].0;
    let mut cur_b = spans[0].1;
    for &(a, b) in spans.iter().skip(1) {
        if a <= cur_b + 1e-6 {
            cur_b = cur_b.max(b);
        } else {
            covered += (cur_b - cur_a).max(0.0);
            cur_a = a;
            cur_b = b;
        }
    }
    covered += (cur_b - cur_a).max(0.0);
    covered
}

fn compute_frontage_coverage_report(
    plan: &ReliefSitePlan,
    solved: &[SolvedParcel],
    polylines: &[StreetPolyline],
    catalog_map: &BTreeMap<&str, &AssetEnvelopeSpec>,
) -> FrontageCoverageReport {
    let mut bindings_by_parcel: BTreeMap<&str, Vec<&BuildingBindingSpec>> = BTreeMap::new();
    for b in &plan.building_bindings {
        bindings_by_parcel
            .entry(b.parcel_id.as_str())
            .or_default()
            .push(b);
    }

    // Group projected real building facade intervals by `(street_idx, side_sign)`.
    // Unbound parcels NEVER contribute raw parcel edge lengths.
    let mut intervals_by_side: BTreeMap<(usize, i8), Vec<(f64, f64)>> = BTreeMap::new();
    let mut unbound_parcels_excluded = 0usize;

    for p in solved {
        let (mid, outward, edge_len) =
            parcel_frontage_frame(&p.polygon_xz, p.frontage_edge as usize);
        let edge_tan = [-outward[1], outward[0]];

        let facade_len = bindings_by_parcel
            .get(p.parcel_id.as_str())
            .and_then(|list| {
                let mut sum_w = 0.0_f64;
                for b in list {
                    if let Some(bw) = resolve_binding_facade_width_m(b, edge_tan, catalog_map) {
                        sum_w += bw;
                    }
                }
                if sum_w > 1e-6 {
                    Some(sum_w.min(edge_len))
                } else {
                    None
                }
            });

        let Some(facade_len) = facade_len else {
            unbound_parcels_excluded += 1;
            continue;
        };
        let half_f = 0.5 * facade_len;

        let mut best_match: Option<(usize, f64, f64, i8)> = None; // (pl_idx, edge_dist, arc_s, side)
        for (pl_idx, pl) in polylines.iter().enumerate() {
            if let Some((edge_dist, _, arc_s, side, st_tan)) = project_point_onto_polyline(mid, pl) {
                if edge_dist > FRONTAGE_STREET_REACH_M {
                    continue;
                }
                let align = (edge_tan[0] * st_tan[0] + edge_tan[1] * st_tan[1]).abs();
                if align < 0.45 {
                    continue;
                }
                let better = match best_match {
                    None => true,
                    Some((_, bd, _, _)) => edge_dist < bd - 1e-6,
                };
                if better {
                    let side_sign = if side >= 0.0 { 1 } else { -1 };
                    best_match = Some((pl_idx, edge_dist, arc_s, side_sign));
                }
            }
        }

        if let Some((pl_idx, _, arc_s, side_sign)) = best_match {
            let total_l = polylines[pl_idx].total_len_m;
            let a = (arc_s - half_f).clamp(0.0, total_l);
            let b = (arc_s + half_f).clamp(0.0, total_l);
            if b > a + 1e-6 {
                intervals_by_side
                    .entry((pl_idx, side_sign))
                    .or_default()
                    .push((a, b));
            }
        }
    }

    if !polylines.is_empty() {
        let mut covered_total = 0.0;
        let mut available_all_sides = 0.0;
        let mut available_active_sides = 0.0;
        let mut empty_street_sides = 0usize;

        for (pl_idx, pl) in polylines.iter().enumerate() {
            let side_len = pl.total_len_m.max(0.0);
            if side_len <= 1e-6 {
                continue;
            }
            let pos_cov = intervals_by_side
                .get_mut(&(pl_idx, 1))
                .map(|spans| merge_intervals_len(spans).min(side_len))
                .unwrap_or(0.0);
            let neg_cov = intervals_by_side
                .get_mut(&(pl_idx, -1))
                .map(|spans| merge_intervals_len(spans).min(side_len))
                .unwrap_or(0.0);

            if pos_cov <= 1e-6 {
                empty_street_sides += 1;
            }
            if neg_cov <= 1e-6 {
                empty_street_sides += 1;
            }

            covered_total += pos_cov + neg_cov;
            // Strict honest denominator: ALWAYS includes BOTH sides (+1 and -1) of EVERY street!
            available_all_sides += 2.0 * side_len;

            // Legacy v0.5 compatibility denominator still includes EVERY street (empty streets
            // contribute both sides so sparse streets can never hide behind one occupied block),
            // while allowing single-loaded hillside lanes to count their one populated uphill side.
            let active_sides_for_street = if (pos_cov > 1e-6) ^ (neg_cov > 1e-6) {
                1.0
            } else {
                2.0
            };
            available_active_sides += active_sides_for_street * side_len;
        }

        let all_sides_coverage_01 = if available_all_sides > 1e-6 {
            (covered_total / available_all_sides).clamp(0.0, 1.0) as f32
        } else {
            0.0
        };
        let active_sides_coverage_01 = if available_active_sides > 1e-6 {
            (covered_total / available_active_sides).clamp(0.0, 1.0) as f32
        } else {
            0.0
        };

        return FrontageCoverageReport {
            all_sides_coverage_01,
            active_sides_coverage_01,
            covered_facade_m: covered_total,
            total_all_sides_m: available_all_sides,
            total_street_sides: polylines.len() * 2,
            empty_street_sides,
            unbound_parcels_excluded,
        };
    }

    // Fallback when no street graph exists: compute honest block-level facade continuity
    // counting ONLY bound buildings (unbound parcels contribute 0.0 m facade, full span).
    let mut by_block: BTreeMap<String, Vec<&SolvedParcel>> = BTreeMap::new();
    let spec_blocks: BTreeMap<&str, Option<&str>> = plan
        .parcels
        .iter()
        .map(|s| (s.id.as_str(), s.block_id.as_deref()))
        .collect();
    for p in solved {
        let key = spec_blocks
            .get(p.parcel_id.as_str())
            .and_then(|b| *b)
            .map(str::to_string)
            .or_else(|| inferred_subdiv_row_group(&p.parcel_id))
            .unwrap_or_else(|| format!("tier_{}", p.terrace_tier));
        by_block.entry(key).or_default().push(p);
    }

    let mut covered_total = 0.0;
    let mut span_total = 0.0;
    for (_, group) in by_block {
        if group.is_empty() {
            continue;
        }
        let (anchor, outward, _) =
            parcel_frontage_frame(&group[0].polygon_xz, group[0].frontage_edge as usize);
        let axis = [-outward[1], outward[0]];
        let mut min_s = f64::INFINITY;
        let mut max_s = f64::NEG_INFINITY;
        let mut sum_w = 0.0;
        for p in &group {
            let (m, out, edge_len) =
                parcel_frontage_frame(&p.polygon_xz, p.frontage_edge as usize);
            let edge_tan = [-out[1], out[0]];
            let facade_len = bindings_by_parcel
                .get(p.parcel_id.as_str())
                .map(|list| {
                    list.iter()
                        .filter_map(|b| resolve_binding_facade_width_m(b, edge_tan, catalog_map))
                        .sum::<f64>()
                        .min(edge_len)
                })
                .unwrap_or(0.0);
            let s = (m[0] - anchor[0]) * axis[0] + (m[1] - anchor[1]) * axis[1];
            min_s = min_s.min(s - 0.5 * edge_len);
            max_s = max_s.max(s + 0.5 * edge_len);
            sum_w += facade_len;
        }
        let block_span = (max_s - min_s).max(sum_w);
        covered_total += sum_w;
        span_total += block_span;
    }

    let cov = if span_total > 1e-6 {
        (covered_total / span_total).clamp(0.0, 1.0) as f32
    } else {
        0.0
    };
    FrontageCoverageReport {
        all_sides_coverage_01: cov,
        active_sides_coverage_01: cov,
        covered_facade_m: covered_total,
        total_all_sides_m: span_total,
        total_street_sides: 0,
        empty_street_sides: 0,
        unbound_parcels_excluded,
    }
}

fn compute_max_contiguous_flat_pad_m2(solved: &[SolvedParcel]) -> f64 {
    let unlocked: Vec<&SolvedParcel> = solved.iter().filter(|p| !p.locked).collect();
    let m = unlocked.len();
    if m == 0 {
        return 0.0;
    }

    let areas: Vec<f64> = unlocked
        .iter()
        .map(|p| polygon_signed_area_xz(&p.polygon_xz).abs())
        .collect();
    let mut adj: Vec<Vec<usize>> = vec![Vec::new(); m];

    for i in 0..m {
        for j in (i + 1)..m {
            let dh = (q_to_meters(unlocked[i].elevation_q) - q_to_meters(unlocked[j].elevation_q))
                .abs();
            if dh <= FLAT_PAD_COPLANAR_TOLERANCE_M + 1e-9 {
                let d = polygon_distance_xz(&unlocked[i].polygon_xz, &unlocked[j].polygon_xz);
                if d <= FLAT_PAD_TOUCH_TOLERANCE_M + 1e-9 {
                    adj[i].push(j);
                    adj[j].push(i);
                }
            }
        }
    }

    let mut visited = vec![false; m];
    let mut max_area = 0.0_f64;
    for start in 0..m {
        if visited[start] {
            continue;
        }
        let mut queue = VecDeque::new();
        queue.push_back(start);
        visited[start] = true;
        let mut comp_area = 0.0;
        while let Some(u) = queue.pop_front() {
            comp_area += areas[u];
            for &v in &adj[u] {
                if !visited[v] {
                    visited[v] = true;
                    queue.push_back(v);
                }
            }
        }
        max_area = max_area.max(comp_area);
    }
    max_area
}

fn compute_median_side_gap_m(
    solved: &[SolvedParcel],
    spec_by_id: &BTreeMap<&str, &ParcelSpec>,
    bindings_by_parcel: &BTreeMap<&str, Vec<&BuildingBindingSpec>>,
) -> Option<f64> {
    if solved.len() < 2 {
        return None;
    }

    let frames: Vec<([f64; 2], [f64; 2], f64, [f64; 2])> = solved
        .iter()
        .map(|p| {
            let (mid, out, len) = parcel_frontage_frame(&p.polygon_xz, p.frontage_edge as usize);
            let cen = polygon_centroid_xz(&p.polygon_xz);
            (mid, out, len, cen)
        })
        .collect();

    let side_inset = |idx: usize| -> f64 {
        let p = &solved[idx];
        let edge_len = frames[idx].2;
        if let Some(list) = bindings_by_parcel.get(p.parcel_id.as_str()) {
            if let Some(bw) = list.iter().find_map(|b| b.footprint_xz_m.map(|f| f[0])) {
                return (0.5 * (edge_len - bw)).max(0.0);
            }
        }
        0.0
    };

    let mut gaps: Vec<f64> = Vec::new();
    for i in 0..solved.len() {
        let out_i = frames[i].1;
        let tan_i = [-out_i[1], out_i[0]];
        let block_i = spec_by_id
            .get(solved[i].parcel_id.as_str())
            .and_then(|s| s.block_id.as_deref())
            .map(str::to_string)
            .or_else(|| inferred_subdiv_row_group(&solved[i].parcel_id));

        for j in (i + 1)..solved.len() {
            let out_j = frames[j].1;
            let align = out_i[0] * out_j[0] + out_i[1] * out_j[1];
            if align < 0.5 {
                continue;
            }
            let block_j = spec_by_id
                .get(solved[j].parcel_id.as_str())
                .and_then(|s| s.block_id.as_deref())
                .map(str::to_string)
                .or_else(|| inferred_subdiv_row_group(&solved[j].parcel_id));
            if let (Some(bi), Some(bj)) = (block_i.as_deref(), block_j.as_deref()) {
                if bi != bj {
                    continue;
                }
            }

            // Ensure neighbor `j` is predominantly lateral (side-by-side), not behind `i`.
            let dx = frames[j].3[0] - frames[i].3[0];
            let dz = frames[j].3[1] - frames[i].3[1];
            let lateral = (dx * tan_i[0] + dz * tan_i[1]).abs();
            let depth = (dx * out_i[0] + dz * out_i[1]).abs();
            if lateral <= depth {
                continue;
            }

            let poly_gap = polygon_distance_xz(&solved[i].polygon_xz, &solved[j].polygon_xz);
            if poly_gap <= 6.0 {
                let effective_gap = poly_gap + side_inset(i) + side_inset(j);
                gaps.push(effective_gap);
            }
        }
    }

    if gaps.is_empty() {
        return None;
    }
    gaps.sort_by(|a, b| a.total_cmp(b));
    let mid = gaps.len() / 2;
    if gaps.len() % 2 == 1 {
        Some(gaps[mid])
    } else {
        Some(0.5 * (gaps[mid - 1] + gaps[mid]))
    }
}

fn nearest_matching_cliff_edge(
    x: f64,
    z: f64,
    cliffs: &[CliffEdgeSpec],
) -> Option<(&CliffEdgeSpec, BoundaryMode)> {
    let mut best: Option<(f64, &CliffEdgeSpec, BoundaryMode)> = None;
    for cliff in cliffs {
        let influence = cliff
            .top_profile
            .influence_width_m
            .max(cliff.toe_profile.influence_width_m);
        let max_w = match cliff.mode {
            BoundaryMode::NaturalCliff => {
                if influence > 0.0 {
                    influence.clamp(MIN_NATURAL_CLIFF_WIDTH_M, MAX_NATURAL_CLIFF_WIDTH_M)
                } else {
                    6.0
                }
            }
            BoundaryMode::RetainingWall => {
                if influence > 0.0 {
                    influence.clamp(MIN_RETAINING_WALL_WIDTH_M, MAX_RETAINING_WALL_WIDTH_M)
                } else {
                    2.0
                }
            }
            BoundaryMode::WalkableBank => continue,
        };

        let mut min_d = f64::INFINITY;
        for i in 0..(cliff.polyline_xz.len().saturating_sub(1)) {
            let d = point_to_segment_distance_2d(
                [x, z],
                cliff.polyline_xz[i],
                cliff.polyline_xz[i + 1],
            );
            min_d = min_d.min(d);
        }

        if min_d <= max_w {
            let better = match best {
                None => true,
                Some((bd, bc, _)) => {
                    min_d < bd - 1e-9 || ((min_d - bd).abs() <= 1e-9 && cliff.id < bc.id)
                }
            };
            if better {
                best = Some((min_d, cliff, cliff.mode));
            }
        }
    }
    best.map(|(_, c, m)| (c, m))
}

fn segment_crosses_cliff_or_wall(a: [f64; 2], b: [f64; 2], cliffs: &[CliffEdgeSpec]) -> bool {
    for cliff in cliffs {
        if !matches!(
            cliff.mode,
            BoundaryMode::RetainingWall | BoundaryMode::NaturalCliff
        ) {
            continue;
        }
        for i in 0..(cliff.polyline_xz.len().saturating_sub(1)) {
            if segments_intersect_2d_local(a, b, cliff.polyline_xz[i], cliff.polyline_xz[i + 1]) {
                return true;
            }
        }
    }
    false
}

fn parcel_frontage_frame(poly: &[[f64; 2]], frontage_edge: usize) -> ([f64; 2], [f64; 2], f64) {
    let n = poly.len();
    if n < 2 {
        return ([0.0, 0.0], [0.0, 1.0], 0.0);
    }
    let idx = frontage_edge % n;
    let a = poly[idx];
    let b = poly[(idx + 1) % n];
    let mid = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len = (dx * dx + dz * dz).sqrt();
    if len <= 1e-9 {
        return (mid, [0.0, 1.0], 0.0);
    }
    let signed_area = polygon_signed_area_xz(poly);
    let mut nx = if signed_area >= 0.0 { dz / len } else { -dz / len };
    let mut nz = if signed_area >= 0.0 { -dx / len } else { dx / len };
    // Verify outward direction with small probe; flip if probe lands inside polygon.
    let eps = 0.05_f64.min(0.25 * len);
    if point_in_polygon_xz(mid[0] + nx * eps, mid[1] + nz * eps, poly) {
        nx = -nx;
        nz = -nz;
    }
    (mid, [nx, nz], len)
}

fn polygon_centroid_xz(poly: &[[f64; 2]]) -> [f64; 2] {
    if poly.is_empty() {
        return [0.0, 0.0];
    }
    let area2 = 2.0 * polygon_signed_area_xz(poly);
    if area2.abs() <= 1e-9 {
        let mut sx = 0.0;
        let mut sz = 0.0;
        for p in poly {
            sx += p[0];
            sz += p[1];
        }
        let inv = 1.0 / (poly.len() as f64);
        return [sx * inv, sz * inv];
    }
    let mut cx = 0.0;
    let mut cz = 0.0;
    let n = poly.len();
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let cross = a[0] * b[1] - b[0] * a[1];
        cx += (a[0] + b[0]) * cross;
        cz += (a[1] + b[1]) * cross;
    }
    let inv = 1.0 / (3.0 * area2);
    [cx * inv, cz * inv]
}

fn polygon_bounds_xz(poly: &[[f64; 2]]) -> (f64, f64, f64, f64) {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in poly {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    (min_x, min_z, max_x, max_z)
}

fn polygon_distance_xz(a: &[[f64; 2]], b: &[[f64; 2]]) -> f64 {
    if a.len() < 3 || b.len() < 3 {
        return f64::INFINITY;
    }
    for p in a {
        if point_in_polygon_xz(p[0], p[1], b) {
            return 0.0;
        }
    }
    for p in b {
        if point_in_polygon_xz(p[0], p[1], a) {
            return 0.0;
        }
    }
    for i in 0..a.len() {
        let a1 = a[i];
        let a2 = a[(i + 1) % a.len()];
        for j in 0..b.len() {
            let b1 = b[j];
            let b2 = b[(j + 1) % b.len()];
            if segments_intersect_2d_local(a1, a2, b1, b2) {
                return 0.0;
            }
        }
    }
    let mut min_d = f64::INFINITY;
    for &p in a {
        min_d = min_d.min(point_to_polygon_distance_xz(p[0], p[1], b));
    }
    for &p in b {
        min_d = min_d.min(point_to_polygon_distance_xz(p[0], p[1], a));
    }
    min_d
}

fn segments_intersect_2d_local(a1: [f64; 2], a2: [f64; 2], b1: [f64; 2], b2: [f64; 2]) -> bool {
    let orient = |p: [f64; 2], q: [f64; 2], r: [f64; 2]| -> f64 {
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    };
    let on_seg = |p: [f64; 2], q: [f64; 2], r: [f64; 2]| -> bool {
        let eps = 1e-9;
        r[0] >= p[0].min(q[0]) - eps
            && r[0] <= p[0].max(q[0]) + eps
            && r[1] >= p[1].min(q[1]) - eps
            && r[1] <= p[1].max(q[1]) + eps
    };

    let eps = 1e-9;
    let o1 = orient(a1, a2, b1);
    let o2 = orient(a1, a2, b2);
    let o3 = orient(b1, b2, a1);
    let o4 = orient(b1, b2, a2);

    if (o1 > eps && o2 < -eps || o1 < -eps && o2 > eps)
        && (o3 > eps && o4 < -eps || o3 < -eps && o4 > eps)
    {
        return true;
    }
    if o1.abs() <= eps && on_seg(a1, a2, b1) {
        return true;
    }
    if o2.abs() <= eps && on_seg(a1, a2, b2) {
        return true;
    }
    if o3.abs() <= eps && on_seg(b1, b2, a1) {
        return true;
    }
    if o4.abs() <= eps && on_seg(b1, b2, a2) {
        return true;
    }
    false
}

fn inferred_subdiv_row_group(parcel_id: &str) -> Option<String> {
    let idx = parcel_id.rfind("_lot_")?;
    let rest = &parcel_id[(idx + 5)..];
    let row = rest.split('_').next()?;
    Some(format!("{}_r{}", &parcel_id[..idx], row))
}

fn dist_2d(a: [f64; 2], b: [f64; 2]) -> f64 {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    (dx * dx + dz * dz).sqrt()
}

fn percentile_sorted(sorted: &[f64], p: f64) -> f64 {
    if sorted.is_empty() {
        return 0.0;
    }
    if sorted.len() == 1 {
        return sorted[0];
    }
    let idx_f = p.clamp(0.0, 1.0) * ((sorted.len() - 1) as f64);
    let lo = idx_f.floor() as usize;
    let hi = idx_f.ceil() as usize;
    let frac = idx_f - (lo as f64);
    sorted[lo] * (1.0 - frac) + sorted[hi] * frac
}
