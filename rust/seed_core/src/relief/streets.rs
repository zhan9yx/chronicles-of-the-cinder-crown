//! v0.5.0 hillside climbing streets, stepped staircases, vaulted bridges,
//! contour-hugging directional A*, and multi-layer navigation (`WP-050-G`).
//!
//! Replaces the legacy `dy >= 4 m` heuristic with true horizontal-distance grade
//! classification (`g = |dy| / hypot(dx, dz)`), enforces hard `site_plan_metrics.json`
//! stair invariants (`0.1875 m` riser, `0.375 m` tread, `<= 16` risers/flight,
//! `>= 2.0 m` landing, `<= 0.125 m` transition curb), keeps bridge-over / alley-under
//! layers strictly separated at identical `(x, z)`, and gates `Cart`/`Freight` routes
//! strictly away from `StairStreet` segments.

use std::cmp::Ordering;
use std::collections::{BTreeMap, BTreeSet, BinaryHeap};
use std::sync::atomic::{AtomicUsize, Ordering as AtomicOrdering};

use serde::{Deserialize, Serialize};
use thiserror::Error;

#[path = "waterfront.rs"]
pub mod waterfront;

pub use crate::city_routes::TravelMode;

use super::columns::site_grading::{RoadPointQ, RoadSection, RoadTransitionProfile};
use super::site_contract::SiteError;
use super::composition_spec::CompositionSpec;
use super::types::{
    AVATAR_MAX_STEP_Q, HARBOR_BRIDGE_NAV_CLEAR_Q, MIN_PEDESTRIAN_CLEARANCE_Q, MacroField,
    PARCEL_QUANT_STEP_Q, ProtectedVolume, Q, ReliefError, ReliefSitePlan, RoadGraphEdgeSpec,
    RoadGraphNodeSpec, RoadGraphPlan, SEA_GATE_ARCH_CLEAR_Q, STAIR_LANDING_MIN_Q,
    STAIR_MAX_RISERS, STAIR_RISER_Q, STAIR_TREAD_Q, Sha256, StairFlightSpec, StreetEdge,
    StreetGraph, StreetKind, StreetNode, TerrainRevision, V05_GENERATOR_VERSION,
    V05_SITE_PLAN_VERSION, ViewCorridorSpec, meters_to_q, q_to_meters, quantize_step,
};

// ---------------------------------------------------------------------------
// Capital street survey
// ---------------------------------------------------------------------------

/// Replace the contour search through the occupied guild lots with the west rim
/// route. Keep both macro termini, freight access and the independent stair.
pub(crate) fn align_capital_switchbacks(roads: &mut Vec<RoadSection>) -> Result<(), SiteError> {
    if !roads
        .iter()
        .any(|r| r.id == "e_sw06_guild_h3_to_crescent_west")
    {
        return Ok(());
    }
    let points = |path: &[[f64; 3]]| {
        path.iter()
            .map(|&[x, y, z]| RoadPointQ::from_meters(x, y, z))
            .collect::<Result<Vec<_>, _>>()
    };
    for r in roads.iter_mut() {
        let path: &[[f64; 3]] = match r.id.as_str() {
            "e_sw06_guild_h3_to_crescent_west" => &[
                [-196., 54., -568.],
                [-214., 55.5, -584.],
                [-222., 62., -676.],
                [-209., 70., -785.],
                [-160., 78., -868.],
            ],
            "e_sw04_h3_to_guild_west_descent" => &[
                [-196., 54., -568.],
                [-234., 49., -556.],
                [-238., 48.5, -560.],
                [-232., 46., -580.],
                [-196., 42., -580.],
                [-140., 43.25, -580.],
                [-140., 42., -590.],
            ],
            "e_ped_h3_to_guild_stairs" => &[
                [-196., 54., -568.],
                [-205., 51., -568.],
                [-205., 48., -577.],
                [-205., 45., -586.],
                [-196., 42., -580.],
                [-140., 43.25, -580.],
                [-140., 42., -590.],
            ],
            "e_guild_west_to_l13" => &[
                [-140., 42., -590.],
                [-140., 43.25, -580.],
                [-92., 44.375, -580.],
                [-92., 48., -622.],
                [-48., 44., -622.],
                [-48., 42., -640.],
            ],
            _ => continue,
        };
        r.centerline = points(path)?;
        r.profile = RoadTransitionProfile::RetainingShoulder;
        r.transition_width_q = meters_to_q(1.)?;
        r.validate()?;
    }
    // A masonry balcony crosses the lower shopping street without raising
    // its paving or obstructing shop doors. The west landing has its own stair.
    let stairs = RoadSection::new_stairs(
        "e_guild_overlook_steps",
        points(&[
            [-196., 54., -568.],
            [-198., 56., -574.],
            [-198., 56., -576.],
            [-198., 58., -580.5],
            [-198., 58., -582.5],
        ])?,
        meters_to_q(3.)?,
        meters_to_q(0.75)?,
    );
    let walk = RoadSection::new_bridge(
        "e_guild_overlook_walk",
        points(&[[-198., 58., -582.5], [-184., 58., -582.5]])?,
        meters_to_q(4.5)?,
        meters_to_q(1.25)?,
        CART_MIN_CLEARANCE_Q,
    );
    let west_lane = RoadSection::new_surface(
        "st_guild_west_lane",
        points(&[
            [-196., 42., -580.],
            [-196., 45.5, -619.],
            [-192., 46., -622.],
        ])?,
        meters_to_q(3.5)?,
        RoadTransitionProfile::FlagstoneAlley,
    );
    for r in [stairs, walk, west_lane] {
        r.validate()?;
        roads.push(r);
    }
    Ok(())
}

fn street_xyz(p: &RoadPointQ) -> [Q; 3] {
    [p.x_q, p.y_q, p.z_q]
}

pub(crate) fn sync_capital_streets(
    streets: &mut StreetGraph,
    roads: &[RoadSection],
) -> Result<(), SiteError> {
    for e in &mut streets.edges {
        let Some(r) = roads.iter().find(|r| r.id == e.id) else {
            continue;
        };
        let points: Vec<_> = r.centerline.iter().map(street_xyz).collect();
        if points == e.waypoints_q {
            continue;
        }
        r.validate()?;
        e.waypoints_q = points;
        e.horizontal_length_m = polyline_horizontal_length_m(&e.waypoints_q);
        e.grade = e.elevation_delta_m.abs() / e.horizontal_length_m;
        if e.kind == StreetKind::StairStreet {
            e.stair_flights = build_stair_flights(
                meters_to_q(e.elevation_delta_m.abs())?,
                meters_to_q(e.horizontal_length_m)?,
            )?;
        }
    }
    // Frontage roads are polylines, not single graph edges: a shop entrance
    // generally lands mid-segment. Split at these surveyed XYZs so the walk
    // remains reachable from either direction without a cross-layer snap.
    let mut nodes: BTreeMap<_, _> = streets
        .nodes
        .iter()
        .map(|n| (n.position_q, n.id.clone()))
        .collect();
    let mut road_order: Vec<_> = roads
        .iter()
        .filter(|r| {
            r.id.starts_with("st_")
                || r.id.starts_with("approach/")
                || r.id.starts_with("e_guild_overlook_")
        })
        .collect();
    road_order.sort_by_key(|r| &r.id);
    let landings: BTreeSet<_> = road_order
        .iter()
        .filter(|r| r.id.starts_with("approach/"))
        .filter_map(|r| r.centerline.last().map(street_xyz))
        .collect();
    for road in road_order {
        road.validate()?;
        if road.id.starts_with("st_") {
            let mut segment = 0;
            for pair in road.centerline.windows(2) {
                let a = street_xyz(&pair[0]);
                let b = street_xyz(&pair[1]);
                let len = horizontal_dist_m(a, b);
                let mut cuts = vec![a, b];
                for &p in &landings {
                    let t = horizontal_dist_m(a, p) / len;
                    // One fixed-point unit per axis of projection roundoff.
                    if t > 0.
                        && t < 1.
                        && (0..3).all(|i| {
                            (a[i].0 as f64 + (b[i].0 - a[i].0) as f64 * t - p[i].0 as f64).abs()
                                <= 1.1
                        })
                    {
                        cuts.push(p);
                    }
                }
                cuts.sort_by(|p, q| horizontal_dist_m(a, *p).total_cmp(&horizontal_dist_m(a, *q)));
                for pts in cuts.windows(2) {
                    let id = if segment == 0 {
                        road.id.clone()
                    } else {
                        format!("{}/{}", road.id, segment)
                    };
                    add_surveyed_edge(streets, &mut nodes, road, id, pts.to_vec())?;
                    segment += 1;
                }
            }
        } else {
            add_surveyed_edge(
                streets,
                &mut nodes,
                road,
                road.id.clone(),
                road.centerline.iter().map(street_xyz).collect(),
            )?;
        }
    }
    // The descent reaches the west lane before continuing to the old
    // guild-west terminus. A shared XZ crossing alone is not a route: split
    // the pedestrian link at this exact surveyed landing, keeping its far end.
    if let Some(stair) = streets
        .edges
        .iter_mut()
        .find(|e| e.id == "e_ped_h3_to_guild_stairs")
    {
        if let Some((cut, junction)) = stair
            .waypoints_q
            .iter()
            .enumerate()
            .skip(1)
            .take(stair.waypoints_q.len().saturating_sub(2))
            .find_map(|(i, p)| nodes.get(p).map(|node| (i, node.clone())))
        {
            let mut continuation = stair.clone();
            continuation.id.push_str("/landing");
            continuation.from_node = junction.clone();
            continuation.waypoints_q.drain(..cut);
            continuation.kind = StreetKind::NormalStreet;
            continuation.owner_id = owner_id_for_kind(continuation.kind);
            continuation.stair_flights.clear();
            stair.to_node = junction;
            stair.waypoints_q.truncate(cut + 1);
            for e in [&mut *stair, &mut continuation] {
                e.horizontal_length_m = polyline_horizontal_length_m(&e.waypoints_q);
                e.elevation_delta_m =
                    e.waypoints_q.last().unwrap()[1].to_meters() - e.waypoints_q[0][1].to_meters();
                e.grade = e.elevation_delta_m.abs() / e.horizontal_length_m;
            }
            stair.stair_flights = build_stair_flights(
                meters_to_q(stair.elevation_delta_m.abs())?,
                meters_to_q(stair.horizontal_length_m)?,
            )?;
            streets.edges.push(continuation);
        }
    }
    streets.nodes.sort_by(|a, b| a.id.cmp(&b.id));
    streets.edges.sort_by(|a, b| a.id.cmp(&b.id));
    validate_street_graph(streets)?;
    Ok(())
}

fn add_surveyed_edge(
    graph: &mut StreetGraph,
    nodes: &mut BTreeMap<[Q; 3], String>,
    road: &RoadSection,
    id: String,
    waypoints_q: Vec<[Q; 3]>,
) -> Result<(), SiteError> {
    let start = waypoints_q[0];
    let end = *waypoints_q.last().unwrap();
    if start == end {
        return Ok(());
    }
    let mut join = |p: [Q; 3]| {
        nodes
            .entry(p)
            .or_insert_with(|| {
                let id = format!("junction/{}/{}/{}", p[0].0, p[1].0, p[2].0);
                let tier = elevation_to_tier(p[1].to_meters());
                let layer = road.layer;
                graph.nodes.push(StreetNode {
                    id: id.clone(),
                    position_q: p,
                    tier,
                    layer,
                    span_id: compute_street_node_span_id(&id, p, layer, tier),
                    is_landing: true,
                });
                id
            })
            .clone()
    };
    let from_node = join(start);
    let to_node = join(end);
    let length = polyline_horizontal_length_m(&waypoints_q);
    let dy = end[1].to_meters() - start[1].to_meters();
    let stair_flights = if road.kind == StreetKind::StairStreet {
        build_stair_flights(meters_to_q(dy.abs())?, meters_to_q(length)?)?
    } else {
        Vec::new()
    };
    graph.edges.push(StreetEdge {
        id,
        from_node,
        to_node,
        kind: road.kind,
        width_q: road.width_q,
        horizontal_length_m: length,
        elevation_delta_m: dy,
        grade: dy.abs() / length,
        layer: road.layer,
        allows_pedestrian: true,
        allows_cart: road.id.starts_with("st_")
            && road.width_q >= CART_MIN_WIDTH_Q
            && road.kind.allows_cart()
            && max_segment_grade(&waypoints_q) <= CART_MAX_GRADE + GRADE_EPS,
        clearance_above_q: Q::MAX,
        waypoints_q,
        stair_flights,
        owner_id: owner_id_for_kind(road.kind),
    });
    Ok(())
}

// ---------------------------------------------------------------------------
// Engineering Constants
// ---------------------------------------------------------------------------

/// Normal continuous street upper grade threshold (`8%`).
pub const NORMAL_STREET_MAX_GRADE: f64 = 0.08;

/// Steep continuous slope street / cart-safe upper grade threshold (`15%`).
pub const CART_MAX_GRADE: f64 = 0.15;

/// Target design grade when elongating a cart switchback (`14.0%`, leaving headroom under `15%`).
pub const CART_SWITCHBACK_TARGET_GRADE: f64 = 0.14;

/// Accessible ramp upper grade threshold (`8.5%`).
pub const ACCESSIBLE_MAX_GRADE: f64 = 0.085;

/// Stepped pedestrian stair street upper grade threshold (`50%`, local `26.57 deg`).
pub const STAIR_STREET_MAX_GRADE: f64 = 0.50;

/// Target effective grade for multi-flight pedestrian switchback stairs (`34%`, comfortably
/// accommodating `16` risers = `6.0 m` treads + `>= 2.0 m` landings per `3.0 m` rise).
pub const STAIR_SWITCHBACK_TARGET_GRADE: f64 = 0.34;

/// Preserved ceremonial main axis width (`14.0 m = 28000 Q`).
pub const MAIN_AXIS_MIN_WIDTH_Q: Q = Q(28_000);

/// Regular v0.6 market lane minimum width (`5.0 m`).
pub const MARKET_LANE_MIN_WIDTH_M: f64 = 5.0;

/// Regular v0.6 market lane maximum width (`8.0 m`).
pub const MARKET_LANE_MAX_WIDTH_M: f64 = 8.0;

/// Minimum required switchback climbing streets in the v0.6 Harbor-to-Acropolis corridor.
pub const V06_MIN_SWITCHBACK_CLIMBING_STREETS: usize = 6;

/// Maximum target switchback climbing streets in the v0.6 Harbor-to-Acropolis corridor.
pub const V06_MAX_SWITCHBACK_CLIMBING_STREETS: usize = 10;

/// Default minimum width for cart / freight traversal (`2.4 m = 4800 Q`).
pub const CART_MIN_WIDTH_Q: Q = Q(4_800);

/// Default minimum overhead clearance for cart / freight traversal (`2.8 m = 5600 Q`).
pub const CART_MIN_CLEARANCE_Q: Q = Q(5_600);

/// Default minimum width for accessible pedestrian travel (`1.2 m = 2400 Q`).
pub const ACCESSIBLE_MIN_WIDTH_Q: Q = Q(2_400);

/// Standard vaulted masonry bridge deck structural thickness (`1.25 m = 2500 Q`).
pub const BRIDGE_DECK_THICKNESS_Q: Q = Q(2_500);

/// Standard vertical clearance required for an overpass bridge crossing a vehicular road (`4.5 m`).
pub const ROAD_OVERPASS_CLEAR_Q: Q = Q(9_000);

/// Maximum climb between rest landings along a `SteepStreet` (`3.0 m`).
pub const STEEP_REST_INTERVAL_RISE_M: f64 = 3.0;

/// Maximum horizontal distance between rest landings along a `SteepStreet` (`30.0 m`).
pub const STEEP_REST_INTERVAL_RUN_M: f64 = 30.0;

/// Minimum vertical separation distinguishing stacked independent street layers (`3.0 m`).
pub const MIN_LAYER_SEPARATION_Q: Q = Q(6_000);

/// Base deterministic owner IDs for v0.5.0 street geometry by classification.
pub const OWNER_STREET_MAIN_AXIS: u32 = 50_100;
pub const OWNER_STREET_NORMAL: u32 = 50_200;
pub const OWNER_STREET_STEEP: u32 = 50_300;
pub const OWNER_STREET_STAIR: u32 = 50_400;
pub const OWNER_STREET_BRIDGE: u32 = 50_500;

/// Small epsilon for grade threshold comparisons.
const GRADE_EPS: f64 = 1e-6;

/// Street envelope height above deck used when evaluating view-corridor encroachment.
const STREET_SIGHTLINE_ENVELOPE_M: f64 = 2.5;

// ---------------------------------------------------------------------------
// Public Navigation & Inspection Types
// ---------------------------------------------------------------------------

/// Multi-layer navigation route returned by [`find_route`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StreetRoute {
    pub start_node: String,
    pub goal_node: String,
    pub mode: TravelMode,
    pub revision: TerrainRevision,
    pub node_ids: Vec<String>,
    pub edge_ids: Vec<String>,
    pub waypoints_q: Vec<[Q; 3]>,
    pub layers_traversed: Vec<i8>,
    pub total_horizontal_m: f64,
    pub total_climb_m: f64,
    pub total_descent_m: f64,
    pub total_cost: f64,
    pub max_grade: f64,
    pub uses_stairs: bool,
}

/// Structured error returned by [`find_route`].
#[derive(Debug, Clone, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum StreetRouteError {
    #[error("unknown start node '{0}' in street graph")]
    UnknownStart(String),

    #[error("unknown goal node '{0}' in street graph")]
    UnknownGoal(String),

    #[error("no viable {mode:?} route from '{start}' to '{goal}': {reason}")]
    NoViableRoute {
        start: String,
        goal: String,
        mode: TravelMode,
        reason: String,
    },
}

/// Diagnostic report of an XZ crossing between two street edges on distinct layers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MultiLayerCrossing {
    pub under_edge_id: String,
    pub over_edge_id: String,
    pub under_layer: i8,
    pub over_layer: i8,
    pub crossing_xz_m: [f64; 2],
    pub under_y_q: Q,
    pub over_y_q: Q,
    pub clear_headroom_q: Q,
    pub shares_node: bool,
}

/// Quantitative geometry & mode summary for a v0.6 switchback climbing street edge.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SwitchbackMetrics {
    pub edge_id: String,
    pub turn_count: usize,
    pub horizontal_length_m: f64,
    pub elevation_delta_m: f64,
    pub grade: f64,
    pub width_m: f64,
    pub allows_pedestrian: bool,
    pub allows_cart: bool,
    pub stair_flight_count: usize,
    pub min_landing_depth_m: Option<f64>,
}

/// Comprehensive v0.6 climbing-street network compliance report (`WP-060-M`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClimbingStreetNetworkAudit {
    pub switchback_climbing_streets: Vec<SwitchbackMetrics>,
    pub switchback_count_in_band: bool,
    pub market_lane_widths_m: BTreeMap<String, f64>,
    pub market_lanes_within_5_to_8m: bool,
    pub ceremonial_axis_widths_m: BTreeMap<String, f64>,
    pub ceremonial_axis_preserved_14m: bool,
    pub max_cart_grade: f64,
    pub carriage_grades_within_15pct: bool,
    pub steep_pedestrian_stair_edges: Vec<String>,
    pub all_steep_pedestrian_climbs_have_landings: bool,
    pub min_stair_landing_m: Option<f64>,
    pub protected_volume_intrusions: usize,
    pub all_checks_passed: bool,
}

/// Configuration weights for contour-hugging directional A* street alignment.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct StreetSolverConfig {
    pub length_weight: f64,
    pub earthwork_weight: f64,
    pub slope_excess_weight: f64,
    pub cliff_weight: f64,
    pub turn_weight: f64,
    pub protected_halo_weight: f64,
    pub sightline_weight: f64,
    pub max_astar_expansions: usize,
}

impl Default for StreetSolverConfig {
    fn default() -> Self {
        Self {
            length_weight: 1.0,
            earthwork_weight: 0.45,
            slope_excess_weight: 28.0,
            cliff_weight: 2.5,
            turn_weight: 2.2,
            protected_halo_weight: 4.0,
            sightline_weight: 18.0,
            max_astar_expansions: 24_000,
        }
    }
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points
// ---------------------------------------------------------------------------

/// Solve the full deterministic v0.5.0 multi-layer [`StreetGraph`] from a [`ReliefSitePlan`]
/// and [`MacroField`].
///
/// Guarantees:
/// - True horizontal-distance grade classification (`g = |dy| / hypot(dx, dz)`).
/// - Contour-hugging directional A* avoiding protected volumes, sightline encroachment,
///   excessive earthwork, steep cliffs, and sharp bends.
/// - Contract-compliant stepped [`StairFlightSpec`] generation for `StairStreet` edges
///   (`0.1875 m` riser, `0.375 m` tread, `<= 16` risers/flight, `>= 2.0 m` landing,
///   `<= 0.125 m` transition curb).
/// - Switchback elongation for steep freight/cart routes (`<= 15%`) and ultra-steep
///   cliffs (`> 50%`), plus vaulted bridge clearance enforcement (`>= 8.5 m` harbor nav,
///   `>= 14.0 m` sea gate).
/// - Strict multi-layer isolation: edges/nodes sharing `(x, z)` on different layers never
///   auto-connect and carry distinct `span_id` and `layer` assignments.
pub fn solve_streets(plan: &ReliefSitePlan, field: &dyn MacroField) -> StreetGraph {
    solve_streets_with_config(plan, field, &StreetSolverConfig::default())
}

/// Validated wrapper around [`solve_streets`] that rejects invalid site plans and verifies
/// all emitted stair-flight and multi-layer invariants before returning.
pub fn solve_streets_checked(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
) -> Result<StreetGraph, ReliefError> {
    plan.validate()?;
    let graph = solve_streets(plan, field);
    validate_street_graph(&graph)?;
    Ok(graph)
}

/// Configurable deterministic street solver underlying [`solve_streets`].
pub fn solve_streets_with_config(
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    config: &StreetSolverConfig,
) -> StreetGraph {
    let revision = plan.make_revision(0, 1);

    // 1. Canonicalize nodes sorted by ID so input order never alters output.
    let mut node_specs: Vec<&RoadGraphNodeSpec> = plan.road_graph.nodes.iter().collect();
    node_specs.sort_by(|a, b| a.id.cmp(&b.id));

    let mut nodes_by_id: BTreeMap<String, StreetNode> = BTreeMap::new();
    for spec in &node_specs {
        let pos_q = resolve_node_position_q(spec, field);
        let span_id = compute_street_node_span_id(&spec.id, pos_q, spec.layer, spec.tier);
        nodes_by_id.insert(
            spec.id.clone(),
            StreetNode {
                id: spec.id.clone(),
                position_q: pos_q,
                span_id,
                layer: spec.layer,
                tier: spec.tier,
                is_landing: true,
            },
        );
    }

    // 2. Canonicalize edges sorted by ID and solve each edge deterministically.
    let mut edge_specs: Vec<&RoadGraphEdgeSpec> = plan.road_graph.edges.iter().collect();
    edge_specs.sort_by(|a, b| a.id.cmp(&b.id));

    let mut solved_edges: Vec<StreetEdge> = Vec::with_capacity(edge_specs.len());
    for spec in edge_specs {
        let Some(from_node) = nodes_by_id.get(&spec.from) else {
            continue;
        };
        let Some(to_node) = nodes_by_id.get(&spec.to) else {
            continue;
        };
        let edge = solve_single_edge(spec, from_node, to_node, plan, field, config);
        solved_edges.push(edge);
    }

    // 3. Multi-layer overpass/underpass clearance reconciliation:
    //    NEVER connect crossing edges across layers; ONLY compute accurate overhead
    //    `clearance_above_q` for underpasses beneath crossing overpasses.
    reconcile_multilayer_clearances(&mut solved_edges);

    let nodes: Vec<StreetNode> = nodes_by_id.into_values().collect();
    StreetGraph {
        revision,
        nodes,
        edges: solved_edges,
    }
}

/// Bit-exact parallel variant of [`solve_streets`] for `Sync` [`MacroField`] implementations.
pub(crate) fn solve_streets_parallel<F: MacroField + Sync>(
    plan: &ReliefSitePlan,
    field: &F,
) -> StreetGraph {
    solve_streets_with_config_parallel(plan, field, &StreetSolverConfig::default())
}

/// Bit-exact parallel variant of [`solve_streets_checked`] for `Sync` [`MacroField`] implementations.
pub(crate) fn solve_streets_checked_parallel<F: MacroField + Sync>(
    plan: &ReliefSitePlan,
    field: &F,
) -> Result<StreetGraph, ReliefError> {
    plan.validate()?;
    let graph = solve_streets_parallel(plan, field);
    validate_street_graph(&graph)?;
    Ok(graph)
}

/// Bit-exact parallel variant of [`solve_streets_with_config`] using dynamic work-stealing across
/// independent canonical-sorted road edges.
pub(crate) fn solve_streets_with_config_parallel<F: MacroField + Sync>(
    plan: &ReliefSitePlan,
    field: &F,
    config: &StreetSolverConfig,
) -> StreetGraph {
    let revision = plan.make_revision(0, 1);

    // 1. Canonicalize nodes sorted by ID so input order never alters output.
    let mut node_specs: Vec<&RoadGraphNodeSpec> = plan.road_graph.nodes.iter().collect();
    node_specs.sort_by(|a, b| a.id.cmp(&b.id));

    let mut nodes_by_id: BTreeMap<String, StreetNode> = BTreeMap::new();
    for spec in &node_specs {
        let pos_q = resolve_node_position_q(spec, field);
        let span_id = compute_street_node_span_id(&spec.id, pos_q, spec.layer, spec.tier);
        nodes_by_id.insert(
            spec.id.clone(),
            StreetNode {
                id: spec.id.clone(),
                position_q: pos_q,
                span_id,
                layer: spec.layer,
                tier: spec.tier,
                is_landing: true,
            },
        );
    }

    // 2. Canonicalize edges sorted by ID and solve independent edges in parallel.
    let mut edge_specs: Vec<&RoadGraphEdgeSpec> = plan.road_graph.edges.iter().collect();
    edge_specs.sort_by(|a, b| a.id.cmp(&b.id));

    let jobs: Vec<(&RoadGraphEdgeSpec, &StreetNode, &StreetNode)> = edge_specs
        .into_iter()
        .filter_map(|spec| {
            let from_node = nodes_by_id.get(&spec.from)?;
            let to_node = nodes_by_id.get(&spec.to)?;
            Some((spec, from_node, to_node))
        })
        .collect();

    let workers = std::thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1)
        .clamp(1, 12)
        .min(jobs.len().max(1));

    let mut solved_edges: Vec<StreetEdge> = if workers <= 1 || jobs.len() < 4 {
        jobs.iter()
            .map(|&(spec, from_node, to_node)| {
                solve_single_edge(spec, from_node, to_node, plan, field, config)
            })
            .collect()
    } else {
        let next_idx = AtomicUsize::new(0);
        let jobs_ref = &jobs;
        let next_ref = &next_idx;
        let per_worker: Vec<Vec<(usize, StreetEdge)>> = std::thread::scope(|scope| {
            let mut handles = Vec::with_capacity(workers);
            for _ in 0..workers {
                handles.push(scope.spawn(move || {
                    let mut local = Vec::new();
                    loop {
                        let idx = next_ref.fetch_add(1, AtomicOrdering::Relaxed);
                        if idx >= jobs_ref.len() {
                            break;
                        }
                        let (spec, from_node, to_node) = jobs_ref[idx];
                        let edge = solve_single_edge(spec, from_node, to_node, plan, field, config);
                        local.push((idx, edge));
                    }
                    local
                }));
            }
            handles
                .into_iter()
                .map(|h| h.join().expect("street solver worker panicked"))
                .collect()
        });
        let mut ordered: Vec<Option<StreetEdge>> = (0..jobs.len()).map(|_| None).collect();
        for batch in per_worker {
            for (idx, edge) in batch {
                ordered[idx] = Some(edge);
            }
        }
        ordered
            .into_iter()
            .map(|e| e.expect("every street edge job produced a result"))
            .collect()
    };

    // 3. Multi-layer overpass/underpass clearance reconciliation.
    reconcile_multilayer_clearances(&mut solved_edges);

    let nodes: Vec<StreetNode> = nodes_by_id.into_values().collect();
    StreetGraph {
        revision,
        nodes,
        edges: solved_edges,
    }
}

/// Multi-layer mode-gated navigation pathfinder over a solved [`StreetGraph`].
///
/// - Traverses ONLY explicit graph edges keyed by `node.id` (never snaps by `(x, z)`).
/// - Rejects any illegal same-XZ vertical teleport across distinct layers.
/// - `TravelMode::Pedestrian` traverses continuous streets and contract-valid stair flights
///   (`riser <= 0.30 m`, `clearance >= 2.0 m`).
/// - `TravelMode::Cart` strictly rejects `StreetKind::StairStreet`, any edge carrying
///   stair flights, any grade `> 15%`, narrow widths `< 2.4 m`, or low headroom `< 2.8 m`.
/// - `TravelMode::Accessible` strictly rejects stairs and grades `> 8.5%`.
pub fn find_route(
    graph: &StreetGraph,
    start_node: &str,
    goal_node: &str,
    mode: TravelMode,
) -> Result<StreetRoute, StreetRouteError> {
    let nodes_by_id: BTreeMap<&str, &StreetNode> =
        graph.nodes.iter().map(|n| (n.id.as_str(), n)).collect();

    let start = nodes_by_id
        .get(start_node)
        .copied()
        .ok_or_else(|| StreetRouteError::UnknownStart(start_node.to_string()))?;
    let goal = nodes_by_id
        .get(goal_node)
        .copied()
        .ok_or_else(|| StreetRouteError::UnknownGoal(goal_node.to_string()))?;

    if start_node == goal_node {
        return Ok(StreetRoute {
            start_node: start_node.to_string(),
            goal_node: goal_node.to_string(),
            mode,
            revision: graph.revision,
            node_ids: vec![start.id.clone()],
            edge_ids: Vec::new(),
            waypoints_q: vec![start.position_q],
            layers_traversed: vec![start.layer],
            total_horizontal_m: 0.0,
            total_climb_m: 0.0,
            total_descent_m: 0.0,
            total_cost: 0.0,
            max_grade: 0.0,
            uses_stairs: false,
        });
    }

    // Build deterministic adjacency table keyed strictly by exact node ID.
    let mut adj: BTreeMap<&str, Vec<(&StreetEdge, &str, bool)>> = BTreeMap::new();
    for edge in &graph.edges {
        let Some(&u) = nodes_by_id.get(edge.from_node.as_str()) else {
            continue;
        };
        let Some(&v) = nodes_by_id.get(edge.to_node.as_str()) else {
            continue;
        };
        if !edge_allows_mode(edge, u, v, mode) {
            continue;
        }
        adj.entry(u.id.as_str())
            .or_default()
            .push((edge, v.id.as_str(), true));
        adj.entry(v.id.as_str())
            .or_default()
            .push((edge, u.id.as_str(), false));
    }
    for list in adj.values_mut() {
        list.sort_by(|a, b| a.0.id.cmp(&b.0.id).then_with(|| a.1.cmp(b.1)));
    }

    let mut g_score: BTreeMap<&str, u64> = BTreeMap::new();
    let mut prev: BTreeMap<&str, (&str, &StreetEdge, bool)> = BTreeMap::new();
    let mut heap: BinaryHeap<RouteQueueItem<'_>> = BinaryHeap::new();

    g_score.insert(start.id.as_str(), 0);
    let h0 = horizontal_dist_m(start.position_q, goal.position_q);
    heap.push(RouteQueueItem {
        f_micro: to_micro(h0),
        g_micro: 0,
        node_id: start.id.as_str(),
    });

    while let Some(item) = heap.pop() {
        if let Some(&best_g) = g_score.get(item.node_id) {
            if item.g_micro > best_g {
                continue;
            }
        }
        if item.node_id == goal.id.as_str() {
            break;
        }
        let Some(neighbors) = adj.get(item.node_id) else {
            continue;
        };
        for &(edge, next_id, forward) in neighbors {
            let Some(&next_node) = nodes_by_id.get(next_id) else {
                continue;
            };
            let step_cost = edge_traversal_cost(edge, forward, mode);
            let next_g = item.g_micro.saturating_add(to_micro(step_cost));
            let better = g_score.get(next_id).map(|&old| next_g < old).unwrap_or(true);
            if better {
                g_score.insert(next_id, next_g);
                prev.insert(next_id, (item.node_id, edge, forward));
                let h = horizontal_dist_m(next_node.position_q, goal.position_q);
                heap.push(RouteQueueItem {
                    f_micro: next_g.saturating_add(to_micro(h)),
                    g_micro: next_g,
                    node_id: next_id,
                });
            }
        }
    }

    let Some(&final_g_micro) = g_score.get(goal.id.as_str()) else {
        let reason = match mode {
            TravelMode::Cart => "disconnected_or_blocked_by_stairs_grade_or_layer_separation",
            TravelMode::Accessible => "disconnected_or_blocked_by_stairs_or_excessive_grade",
            TravelMode::Boat => "waterway_mode_unsupported_on_land_street_graph",
            TravelMode::Pedestrian => "disconnected_or_separated_layers",
        };
        return Err(StreetRouteError::NoViableRoute {
            start: start_node.to_string(),
            goal: goal_node.to_string(),
            mode,
            reason: reason.to_string(),
        });
    };

    // Reconstruct path from goal back to start.
    let mut rev_nodes: Vec<&StreetNode> = Vec::new();
    let mut rev_steps: Vec<(&StreetEdge, bool)> = Vec::new();
    let mut cursor = goal.id.as_str();
    rev_nodes.push(goal);

    while cursor != start.id.as_str() {
        let Some(&(parent_id, edge, forward)) = prev.get(cursor) else {
            return Err(StreetRouteError::NoViableRoute {
                start: start_node.to_string(),
                goal: goal_node.to_string(),
                mode,
                reason: "path_reconstruction_failed".to_string(),
            });
        };
        let parent_node = nodes_by_id[parent_id];
        rev_steps.push((edge, forward));
        rev_nodes.push(parent_node);
        cursor = parent_id;
    }

    rev_nodes.reverse();
    rev_steps.reverse();

    let node_ids: Vec<String> = rev_nodes.iter().map(|n| n.id.clone()).collect();
    let edge_ids: Vec<String> = rev_steps.iter().map(|(e, _)| e.id.clone()).collect();

    let mut layers_traversed: Vec<i8> = Vec::new();
    for n in &rev_nodes {
        if layers_traversed.last().copied() != Some(n.layer) {
            layers_traversed.push(n.layer);
        }
    }

    let mut waypoints_q: Vec<[Q; 3]> = Vec::new();
    let mut total_horizontal_m = 0.0;
    let mut total_climb_m = 0.0;
    let mut total_descent_m = 0.0;
    let mut max_grade = 0.0_f64;
    let mut uses_stairs = false;

    for (edge, forward) in &rev_steps {
        total_horizontal_m += edge.horizontal_length_m;
        let signed_dy = if *forward {
            edge.elevation_delta_m
        } else {
            -edge.elevation_delta_m
        };
        if signed_dy >= 0.0 {
            total_climb_m += signed_dy;
        } else {
            total_descent_m += -signed_dy;
        }
        if edge.grade > max_grade {
            max_grade = edge.grade;
        }
        if edge.kind == StreetKind::StairStreet || !edge.stair_flights.is_empty() {
            uses_stairs = true;
        }

        let mut seg_pts: Vec<[Q; 3]> = if edge.waypoints_q.is_empty() {
            let from_p = nodes_by_id[edge.from_node.as_str()].position_q;
            let to_p = nodes_by_id[edge.to_node.as_str()].position_q;
            vec![from_p, to_p]
        } else {
            edge.waypoints_q.clone()
        };
        if !*forward {
            seg_pts.reverse();
        }
        for pt in seg_pts {
            if waypoints_q.last().copied() != Some(pt) {
                waypoints_q.push(pt);
            }
        }
    }

    Ok(StreetRoute {
        start_node: start_node.to_string(),
        goal_node: goal_node.to_string(),
        mode,
        revision: graph.revision,
        node_ids,
        edge_ids,
        waypoints_q,
        layers_traversed,
        total_horizontal_m,
        total_climb_m,
        total_descent_m,
        total_cost: (final_g_micro as f64) * 1e-3,
        max_grade,
        uses_stairs,
    })
}

// ---------------------------------------------------------------------------
// Public Helpers: Stairs, Clearances, Layer Lookups, Validation & Digest
// ---------------------------------------------------------------------------

/// Compute the minimum horizontal run in `Q` required to fit contract-compliant stair flights
/// (`0.1875 m` riser, `0.375 m` tread, `<= 16` risers/flight, `>= 2.0 m` landing) for a given
/// vertical climb `total_rise_q`.
pub fn min_horizontal_run_for_stairs_q(total_rise_q: Q) -> Q {
    let rise = total_rise_q.0.abs();
    if rise < STAIR_RISER_Q.0 {
        return Q::ZERO;
    }
    let total_risers = rise / STAIR_RISER_Q.0;
    let rem_q = rise % STAIR_RISER_Q.0;
    let flights_by_risers = (total_risers + i64::from(STAIR_MAX_RISERS) - 1) / i64::from(STAIR_MAX_RISERS);
    let flights_by_curb = if rem_q == 0 {
        1
    } else {
        (rem_q + PARCEL_QUANT_STEP_Q.0 - 1) / PARCEL_QUANT_STEP_Q.0
    };
    let num_flights = flights_by_risers.max(flights_by_curb).min(total_risers).max(1);
    Q(total_risers * STAIR_TREAD_Q.0 + num_flights * STAIR_LANDING_MIN_Q.0)
}

/// Decompose an arbitrary elevation change `total_rise_q` over `horizontal_run_q` into a sequence
/// of contract-validated [`StairFlightSpec`]s.
///
/// Invariants guaranteed for every emitted flight:
/// - `riser_q == STAIR_RISER_Q` (`0.1875 m`)
/// - `tread_q == STAIR_TREAD_Q` (`0.375 m`)
/// - `1 <= riser_count <= 16` (`STAIR_MAX_RISERS`)
/// - `landing_depth_q >= STAIR_LANDING_MIN_Q` (`2.0 m`)
/// - `0 <= transition_curb_q <= PARCEL_QUANT_STEP_Q` (`0.125 m`)
/// - `slope_deg() <= 26.57 deg`
/// - Exact rise sum: for every `total_rise_q >= 2 * STAIR_RISER_Q` (and every `0.125 m`-quantized
///   value `>= STAIR_RISER_Q`), `sum(f.total_rise_q()) == |total_rise_q|`.
pub fn build_stair_flights(
    total_rise_q: Q,
    horizontal_run_q: Q,
) -> Result<Vec<StairFlightSpec>, ReliefError> {
    let rise = total_rise_q.0.abs();
    if rise < STAIR_RISER_Q.0 {
        return Ok(Vec::new());
    }
    let total_risers = rise / STAIR_RISER_Q.0;
    let rem_q = rise % STAIR_RISER_Q.0;

    let max_r = i64::from(STAIR_MAX_RISERS);
    let flights_by_risers = (total_risers + max_r - 1) / max_r;
    let flights_by_curb = if rem_q == 0 {
        1
    } else {
        (rem_q + PARCEL_QUANT_STEP_Q.0 - 1) / PARCEL_QUANT_STEP_Q.0
    };
    let num_flights = flights_by_risers.max(flights_by_curb).min(total_risers).max(1) as usize;

    let base_risers = (total_risers / (num_flights as i64)) as u16;
    let extra_risers = (total_risers % (num_flights as i64)) as usize;

    let treads_total_q = total_risers * STAIR_TREAD_Q.0;
    let min_landings_total_q = (num_flights as i64) * STAIR_LANDING_MIN_Q.0;
    let landings_budget_q = (horizontal_run_q.0 - treads_total_q).max(min_landings_total_q);
    let base_landing_q = landings_budget_q / (num_flights as i64);
    let extra_landing_q = landings_budget_q % (num_flights as i64);

    // Distribute transition curb evenly across as few flights as needed, each <= 0.125 m (250 Q).
    let mut curbs = vec![0_i64; num_flights];
    if rem_q > 0 {
        if rem_q <= PARCEL_QUANT_STEP_Q.0 {
            curbs[0] = rem_q;
        } else if num_flights >= 2 {
            let first = rem_q / 2;
            let second = rem_q - first;
            curbs[0] = first.min(PARCEL_QUANT_STEP_Q.0);
            curbs[1] = second.min(PARCEL_QUANT_STEP_Q.0);
            let mut leftover = rem_q - curbs[0] - curbs[1];
            for c in curbs.iter_mut().skip(2) {
                if leftover <= 0 {
                    break;
                }
                let add = leftover.min(PARCEL_QUANT_STEP_Q.0);
                *c = add;
                leftover -= add;
            }
        } else {
            curbs[0] = PARCEL_QUANT_STEP_Q.0;
        }
    }

    let mut flights = Vec::with_capacity(num_flights);
    for i in 0..num_flights {
        let riser_count = base_risers + u16::from(i < extra_risers);
        let landing_depth_q = Q(base_landing_q + i64::from((i as i64) < extra_landing_q));
        let spec = StairFlightSpec {
            riser_q: STAIR_RISER_Q,
            tread_q: STAIR_TREAD_Q,
            riser_count,
            landing_depth_q,
            transition_curb_q: Q(curbs[i]),
        };
        spec.validate()?;
        flights.push(spec);
    }

    Ok(flights)
}

/// Evaluate whether a [`StreetEdge`] connecting `from` and `to` is legally traversable by `mode`.
pub fn edge_allows_mode(
    edge: &StreetEdge,
    from: &StreetNode,
    to: &StreetNode,
    mode: TravelMode,
) -> bool {
    // Reject degenerate vertical cross-layer jumps at the same (x, z).
    let horiz = horizontal_dist_m(from.position_q, to.position_q);
    let dy_q = Q(to.position_q[1].0.abs_diff(from.position_q[1].0) as i64);
    if from.layer != to.layer && horiz < 0.5 && dy_q > AVATAR_MAX_STEP_Q {
        return false;
    }
    if horiz < 1e-3 && dy_q > AVATAR_MAX_STEP_Q {
        return false;
    }
    if edge.layer != from.layer && edge.layer != to.layer {
        return false;
    }

    match mode {
        TravelMode::Pedestrian => {
            if !edge.allows_pedestrian || edge.clearance_above_q < MIN_PEDESTRIAN_CLEARANCE_Q {
                return false;
            }
            if !edge.stair_flights.is_empty() {
                edge.stair_flights.iter().all(|f| {
                    f.validate().is_ok()
                        && f.riser_q <= AVATAR_MAX_STEP_Q
                        && f.transition_curb_q <= AVATAR_MAX_STEP_Q
                })
            } else {
                // Continuous sloped path must have bounded slope and no vertical cliff jump.
                edge.grade.is_finite()
                    && edge.grade <= STAIR_STREET_MAX_GRADE + GRADE_EPS
                    && waypoints_have_walkable_steps(&edge.waypoints_q)
            }
        }
        TravelMode::Cart => {
            if edge.kind == StreetKind::StairStreet
                || !edge.kind.allows_cart()
                || !edge.allows_cart
                || !edge.stair_flights.is_empty()
            {
                return false;
            }
            if !edge.grade.is_finite() || edge.grade > CART_MAX_GRADE + GRADE_EPS {
                return false;
            }
            if edge.width_q < CART_MIN_WIDTH_Q || edge.clearance_above_q < CART_MIN_CLEARANCE_Q {
                return false;
            }
            waypoints_within_max_grade(&edge.waypoints_q, CART_MAX_GRADE + 0.005)
        }
        TravelMode::Accessible => {
            if edge.kind == StreetKind::StairStreet
                || !edge.allows_pedestrian
                || !edge.stair_flights.is_empty()
            {
                return false;
            }
            if !edge.grade.is_finite() || edge.grade > ACCESSIBLE_MAX_GRADE + GRADE_EPS {
                return false;
            }
            if edge.width_q < ACCESSIBLE_MIN_WIDTH_Q
                || edge.clearance_above_q < MIN_PEDESTRIAN_CLEARANCE_Q
            {
                return false;
            }
            waypoints_within_max_grade(&edge.waypoints_q, ACCESSIBLE_MAX_GRADE + 0.005)
        }
        TravelMode::Boat => false,
    }
}

/// Evaluate Section 5.2 sightline corridor ceiling `H_clear(s)` at `(x, z)`.
///
/// Returns `Some(H_clear)` iff `(x, z)` falls inside the horizontal view cone between
/// `corridor.camera` and `corridor.target_peak_xyz`.
pub fn view_corridor_clear_height_m(corridor: &ViewCorridorSpec, x: f64, z: f64) -> Option<f64> {
    let peak = corridor.target_peak_xyz?;
    let cam = corridor.camera;
    let dx = peak[0] - cam[0];
    let dz = peak[2] - cam[2];
    let dist = (dx * dx + dz * dz).sqrt();
    if dist <= 1e-6 {
        return None;
    }
    let vx = x - cam[0];
    let vz = z - cam[2];
    let s = (vx * dx + vz * dz) / dist;
    if s <= 0.5 || s >= dist {
        return None;
    }
    let perp = ((vx * dz - vz * dx) / dist).abs();
    let half_w = s * corridor.half_angle_deg.to_radians().tan();
    if perp > half_w {
        return None;
    }
    Some(cam[1] + (s / dist) * (peak[1] - cam[1]) - corridor.clearance_m)
}

/// Check whether a 3D road segment `[a_q, b_q]` of given `half_width_m` intrudes into any
/// [`ProtectedVolume`] (checking centerline, road edges, and vertical pedestrian envelope).
pub fn segment_intrudes_protected_volumes(
    a_q: [Q; 3],
    b_q: [Q; 3],
    half_width_m: f64,
    volumes: &[ProtectedVolume],
) -> bool {
    if volumes.is_empty() {
        return false;
    }
    let ax = a_q[0].to_meters();
    let ay = a_q[1].to_meters();
    let az = a_q[2].to_meters();
    let bx = b_q[0].to_meters();
    let by = b_q[1].to_meters();
    let bz = b_q[2].to_meters();

    let seg_min_y = ay.min(by);
    let seg_max_y = ay.max(by) + 2.0;

    let seg_min_x = ax.min(bx) - half_width_m.max(0.0);
    let seg_max_x = ax.max(bx) + half_width_m.max(0.0);
    let seg_min_z = az.min(bz) - half_width_m.max(0.0);
    let seg_max_z = az.max(bz) + half_width_m.max(0.0);

    let dx = bx - ax;
    let dz = bz - az;
    let horiz = (dx * dx + dz * dz).sqrt();
    let (px, pz) = if horiz > 1e-6 {
        (-dz / horiz, dx / horiz)
    } else {
        (1.0, 0.0)
    };
    let steps = (horiz / 0.5).ceil().max(1.0) as usize;
    let hw = half_width_m.max(0.0);
    let lateral_offsets: [f64; 3] = if hw > 0.05 {
        [0.0, -hw, hw]
    } else {
        [0.0, 0.0, 0.0]
    };
    let lateral_count = if hw > 0.05 { 3 } else { 1 };
    let y_offsets = [0.0_f64, 1.0, 2.0];

    for vol in volumes {
        let pad = vol.clearance_m.max(0.0);
        if seg_max_y < vol.min_y - pad - 1e-6 || seg_min_y > vol.max_y + pad + 1e-6 {
            continue;
        }
        let b = vol.geometry.bounds_xz(pad);
        if seg_max_x < b[0] - 1e-4
            || seg_min_x > b[2] + 1e-4
            || seg_max_z < b[1] - 1e-4
            || seg_min_z > b[3] + 1e-4
        {
            continue;
        }
        let y_lo = vol.min_y - pad - 1e-9;
        let y_hi = vol.max_y + pad + 1e-9;
        for s in 0..=steps {
            let t = (s as f64) / (steps as f64);
            let cy = ay + (by - ay) * t;
            let y_hit = y_offsets.iter().any(|&yo| {
                let y = cy + yo;
                y >= y_lo && y <= y_hi
            });
            if !y_hit {
                continue;
            }
            let cx = ax + dx * t;
            let cz = az + dz * t;
            for &lat in &lateral_offsets[..lateral_count] {
                let sx = cx + px * lat;
                let sz = cz + pz * lat;
                if vol.geometry.contains_xz(sx, sz, pad) {
                    return true;
                }
            }
        }
    }
    false
}

/// Detect all multi-layer XZ crossings where two edges on distinct layers intersect in plan view.
pub fn detect_multilayer_crossings(graph: &StreetGraph) -> Vec<MultiLayerCrossing> {
    let mut crossings = Vec::new();
    for i in 0..graph.edges.len() {
        for j in (i + 1)..graph.edges.len() {
            let ea = &graph.edges[i];
            let eb = &graph.edges[j];
            if ea.layer == eb.layer {
                continue;
            }
            let shares_node = ea.from_node == eb.from_node
                || ea.from_node == eb.to_node
                || ea.to_node == eb.from_node
                || ea.to_node == eb.to_node;

            if let Some((xz, ya_q, yb_q)) = find_polyline_xz_crossing(&ea.waypoints_q, &eb.waypoints_q)
            {
                let (under, over, under_y_q, over_y_q) = if ya_q <= yb_q {
                    (ea, eb, ya_q, yb_q)
                } else {
                    (eb, ea, yb_q, ya_q)
                };
                let soffit_q = Q(over_y_q.0.saturating_sub(BRIDGE_DECK_THICKNESS_Q.0));
                let clear_headroom_q = Q(soffit_q.0.saturating_sub(under_y_q.0).max(0));
                crossings.push(MultiLayerCrossing {
                    under_edge_id: under.id.clone(),
                    over_edge_id: over.id.clone(),
                    under_layer: under.layer,
                    over_layer: over.layer,
                    crossing_xz_m: xz,
                    under_y_q,
                    over_y_q,
                    clear_headroom_q,
                    shares_node,
                });
            }
        }
    }
    crossings.sort_by(|a, b| {
        a.under_edge_id
            .cmp(&b.under_edge_id)
            .then_with(|| a.over_edge_id.cmp(&b.over_edge_id))
    });
    crossings
}

/// Layer- and elevation-aware spatial lookup for the nearest [`StreetNode`].
///
/// Unlike flat `(x, z)` lookup, never snaps an agent standing under a bridge onto an overpass
/// deck above them (enforces both optional `layer` filter and `max_vert_m` bound).
pub fn spatial_lookup_node(
    graph: &StreetGraph,
    position_q: [Q; 3],
    layer: Option<i8>,
    max_horiz_m: f64,
    max_vert_m: f64,
) -> Option<&StreetNode> {
    let mut best: Option<(f64, &str, &StreetNode)> = None;
    for node in &graph.nodes {
        if let Some(req_layer) = layer {
            if node.layer != req_layer {
                continue;
            }
        }
        let dy = (node.position_q[1].to_meters() - position_q[1].to_meters()).abs();
        if dy > max_vert_m + 1e-9 {
            continue;
        }
        let dh = horizontal_dist_m(node.position_q, position_q);
        if dh > max_horiz_m + 1e-9 {
            continue;
        }
        let score = dh + dy * 2.0;
        let better = match best {
            None => true,
            Some((best_score, best_id, _)) => {
                score < best_score - 1e-9
                    || ((score - best_score).abs() <= 1e-9 && node.id.as_str() < best_id)
            }
        };
        if better {
            best = Some((score, node.id.as_str(), node));
        }
    }
    best.map(|(_, _, n)| n)
}

/// Validate all structural invariants of a solved [`StreetGraph`].
pub fn validate_street_graph(graph: &StreetGraph) -> Result<(), ReliefError> {
    let mut node_map: BTreeMap<&str, &StreetNode> = BTreeMap::new();
    for node in &graph.nodes {
        if node_map.insert(node.id.as_str(), node).is_some() {
            return Err(ReliefError::DuplicateId {
                kind: "street_node".to_string(),
                id: node.id.clone(),
            });
        }
    }
    let mut seen_edges = BTreeSet::new();
    for edge in &graph.edges {
        if !seen_edges.insert(edge.id.as_str()) {
            return Err(ReliefError::DuplicateId {
                kind: "street_edge".to_string(),
                id: edge.id.clone(),
            });
        }
        let Some(&u) = node_map.get(edge.from_node.as_str()) else {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!("street edge '{}' references unknown from_node '{}'", edge.id, edge.from_node),
            });
        };
        let Some(&v) = node_map.get(edge.to_node.as_str()) else {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!("street edge '{}' references unknown to_node '{}'", edge.id, edge.to_node),
            });
        };
        // Reject vertical cross-layer teleport edges.
        let horiz = horizontal_dist_m(u.position_q, v.position_q);
        let dy_q = Q(v.position_q[1].0.abs_diff(u.position_q[1].0) as i64);
        if u.layer != v.layer && horiz < 0.5 && dy_q > AVATAR_MAX_STEP_Q {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!(
                    "street edge '{}' illegally connects distinct layers ({} -> {}) at identical XZ",
                    edge.id, u.layer, v.layer
                ),
            });
        }
        // Every stair flight must strictly pass `StairFlightSpec::validate()`.
        for flight in &edge.stair_flights {
            flight.validate()?;
        }
        if edge.kind == StreetKind::StairStreet && edge.allows_cart {
            return Err(ReliefError::InvalidSitePlan {
                reason: format!("StairStreet '{}' cannot allow cart traffic", edge.id),
            });
        }
    }
    Ok(())
}

/// Compute a canonical order-invariant SHA-256 digest of a [`StreetGraph`] for determinism proofs.
pub fn street_graph_digest(graph: &StreetGraph) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_STREETGRAPH_V5");
    h.update(&graph.revision.canonical_digest());

    let mut nodes: Vec<&StreetNode> = graph.nodes.iter().collect();
    nodes.sort_by(|a, b| a.id.cmp(&b.id));
    h.update(&(nodes.len() as u64).to_le_bytes());
    for n in nodes {
        h.update(&(n.id.len() as u32).to_le_bytes());
        h.update(n.id.as_bytes());
        for c in n.position_q {
            h.update(&c.0.to_le_bytes());
        }
        h.update(&n.span_id.to_le_bytes());
        h.update(&[n.layer as u8, n.tier, u8::from(n.is_landing)]);
    }

    let mut edges: Vec<&StreetEdge> = graph.edges.iter().collect();
    edges.sort_by(|a, b| a.id.cmp(&b.id));
    h.update(&(edges.len() as u64).to_le_bytes());
    for e in edges {
        h.update(&(e.id.len() as u32).to_le_bytes());
        h.update(e.id.as_bytes());
        h.update(&(e.from_node.len() as u32).to_le_bytes());
        h.update(e.from_node.as_bytes());
        h.update(&(e.to_node.len() as u32).to_le_bytes());
        h.update(e.to_node.as_bytes());
        h.update(&[
            street_kind_code(e.kind),
            e.layer as u8,
            u8::from(e.allows_pedestrian),
            u8::from(e.allows_cart),
        ]);
        h.update(&e.width_q.0.to_le_bytes());
        h.update(&e.clearance_above_q.0.to_le_bytes());
        h.update(&e.owner_id.to_le_bytes());
        h.update(&to_micro(e.horizontal_length_m).to_le_bytes());
        h.update(&((e.elevation_delta_m * 1000.0).round() as i64).to_le_bytes());
        h.update(&to_micro(e.grade).to_le_bytes());
        h.update(&(e.waypoints_q.len() as u32).to_le_bytes());
        for wp in &e.waypoints_q {
            for c in wp {
                h.update(&c.0.to_le_bytes());
            }
        }
        h.update(&(e.stair_flights.len() as u32).to_le_bytes());
        for f in &e.stair_flights {
            h.update(&f.riser_q.0.to_le_bytes());
            h.update(&f.tread_q.0.to_le_bytes());
            h.update(&f.riser_count.to_le_bytes());
            h.update(&f.landing_depth_q.0.to_le_bytes());
            h.update(&f.transition_curb_q.0.to_le_bytes());
        }
    }
    h.finalize()
}

/// Compute the minimum vertical navigable/headroom clearance beneath a vaulted bridge edge
/// across its central span (`t in [0.25, 0.75]`) relative to terrain or sea level (`y >= 0`).
pub fn bridge_nav_clearance_q(edge: &StreetEdge, field: &dyn MacroField) -> Q {
    let total_len = polyline_horizontal_length_m(&edge.waypoints_q);
    if edge.waypoints_q.len() < 2 || total_len <= 1e-6 {
        return Q::ZERO;
    }
    let mut min_clear_q = Q::MAX;
    let steps = 16_usize;
    for i in 0..=steps {
        let t = 0.25 + 0.50 * (i as f64) / (steps as f64);
        let s = total_len * t;
        let (wx, wy, wz) = sample_polyline_xyz_at_s(&edge.waypoints_q, s);
        let under_y = field.sample_elevation_m(wx, wz).max(0.0);
        let deck_y_q = meters_to_q(wy).unwrap_or(Q::ZERO);
        let under_y_q = meters_to_q(under_y).unwrap_or(Q::ZERO);
        let soffit_q = Q(deck_y_q.0.saturating_sub(BRIDGE_DECK_THICKNESS_Q.0));
        let clear_q = Q(soffit_q.0.saturating_sub(under_y_q.0).max(0));
        if clear_q < min_clear_q {
            min_clear_q = clear_q;
        }
    }
    min_clear_q
}

/// Determine required vertical clearance beneath a vaulted stone bridge (`8.5 m` harbor nav,
/// `14.0 m` sea-gate arch, or standard road/alley overpass clearance).
pub fn required_bridge_clearance_q(edge_id: &str, under_y_m: f64) -> Q {
    let lower = edge_id.to_ascii_lowercase();
    if lower.contains("sea_gate") || lower.contains("seagate") {
        SEA_GATE_ARCH_CLEAR_Q
    } else if lower.contains("harbor")
        || lower.contains("harbour")
        || lower.contains("canal")
        || lower.contains("wharf")
        || lower.contains("nav")
        || under_y_m <= 1.0
    {
        HARBOR_BRIDGE_NAV_CLEAR_Q
    } else {
        ROAD_OVERPASS_CLEAR_Q
    }
}

// ---------------------------------------------------------------------------
// v0.6.0 Climbing Street Network Solver & Compliance Audit (`WP-060-M`)
// ---------------------------------------------------------------------------

/// Count distinct horizontal switchback / corner turns (`>= min_turn_deg`) along a 3D polyline,
/// filtering out tiny micro-segments (`< 1.5 m`) so grid jitter never inflates turn counts.
pub fn count_polyline_switchback_turns(waypoints_q: &[[Q; 3]], min_turn_deg: f64) -> usize {
    if waypoints_q.len() < 3 {
        return 0;
    }
    let threshold_deg = min_turn_deg.clamp(15.0, 179.0);
    // Collect unit XZ directions of substantial legs (>= 1.5 m).
    let mut dirs: Vec<[f64; 2]> = Vec::new();
    let mut anchor = waypoints_q[0];
    for &pt in waypoints_q.iter().skip(1) {
        let dx = pt[0].to_meters() - anchor[0].to_meters();
        let dz = pt[2].to_meters() - anchor[2].to_meters();
        let len = (dx * dx + dz * dz).sqrt();
        if len >= 1.5 {
            dirs.push([dx / len, dz / len]);
            anchor = pt;
        }
    }
    if dirs.len() < 2 {
        return 0;
    }
    let mut turns = 0_usize;
    let mut prev = dirs[0];
    for &cur in dirs.iter().skip(1) {
        let dot = (prev[0] * cur[0] + prev[1] * cur[1]).clamp(-1.0, 1.0);
        let angle_deg = dot.acos().to_degrees();
        if angle_deg >= threshold_deg {
            turns += 1;
            prev = cur;
        }
    }
    turns
}

/// Extract deterministic switchback turn, grade, mode, and stair-landing metrics for a solved edge.
pub fn analyze_switchback_edge(edge: &StreetEdge) -> SwitchbackMetrics {
    let min_landing_depth_m = edge
        .stair_flights
        .iter()
        .map(|f| f.landing_depth_q.to_meters())
        .reduce(f64::min);
    SwitchbackMetrics {
        edge_id: edge.id.clone(),
        turn_count: count_polyline_switchback_turns(&edge.waypoints_q, 45.0),
        horizontal_length_m: edge.horizontal_length_m,
        elevation_delta_m: edge.elevation_delta_m,
        grade: edge.grade,
        width_m: edge.width_q.to_meters(),
        allows_pedestrian: edge.allows_pedestrian,
        allows_cart: edge.allows_cart,
        stair_flight_count: edge.stair_flights.len(),
        min_landing_depth_m,
    }
}

/// Convert v0.6 [`CompositionSpec`] visual corridors into v0.5 [`ViewCorridorSpec`] envelopes for
/// sightline-aware street A* routing.
pub fn composition_corridors_to_v05(spec: &CompositionSpec) -> Vec<ViewCorridorSpec> {
    spec.visual_corridors
        .iter()
        .map(|c| ViewCorridorSpec {
            id: c.id.clone(),
            camera: c.camera_xyz,
            target_id: c
                .target_landmark_ids
                .first()
                .cloned()
                .unwrap_or_else(|| c.id.clone()),
            target_peak_xyz: Some(c.look_at_xyz),
            half_angle_deg: c.half_angle_deg,
            clearance_m: c.clearance_m,
        })
        .collect()
}

/// Solve a deterministic v0.6 multi-layer street network from a [`RoadGraphPlan`], protected
/// volumes, sightline corridors, and terrain [`MacroField`], preserving 100% of v0.5 stair,
/// grade, bridge-clearance, and layer-isolation guarantees.
pub fn solve_v06_corridor_streets(
    road_graph: &RoadGraphPlan,
    protected_volumes: &[ProtectedVolume],
    view_corridors: &[ViewCorridorSpec],
    bounds_xz: [f64; 4],
    region_id: &str,
    field: &dyn MacroField,
) -> Result<StreetGraph, ReliefError> {
    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_composition_v06.json".to_string(),
        region_id: region_id.to_string(),
        bounds_xz,
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: protected_volumes.to_vec(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: road_graph.clone(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: view_corridors.to_vec(),
        habitat_zones: Vec::new(),
    };
    solve_streets_checked(&plan, field)
}

pub(crate) fn solve_v06_corridor_streets_parallel<F: MacroField + Sync>(
    road_graph: &RoadGraphPlan,
    protected_volumes: &[ProtectedVolume],
    view_corridors: &[ViewCorridorSpec],
    bounds_xz: [f64; 4],
    region_id: &str,
    field: &F,
) -> Result<StreetGraph, ReliefError> {
    let plan = ReliefSitePlan {
        schema_version: V05_SITE_PLAN_VERSION,
        generator_version: V05_GENERATOR_VERSION,
        coordinate_space: "godot_world_m".to_string(),
        base_plan: "res://data/capital_composition_v06.json".to_string(),
        region_id: region_id.to_string(),
        bounds_xz,
        legacy_terrace_cuts: Vec::new(),
        protected_volumes: protected_volumes.to_vec(),
        ridge_splines: Vec::new(),
        watershed_outlets: Vec::new(),
        cliff_edges: Vec::new(),
        road_graph: road_graph.clone(),
        parcels: Vec::new(),
        building_bindings: Vec::new(),
        view_corridors: view_corridors.to_vec(),
        habitat_zones: Vec::new(),
    };
    solve_streets_checked_parallel(&plan, field)
}

/// Solve a v0.6 [`StreetGraph`] directly from a [`CompositionSpec`] (synthesizing road nodes/edges
/// from `street_frontages` and `waterfronts[*].bridges`, or using an explicit authored
/// `extra_road_graph` when provided).
pub fn solve_streets_from_composition(
    spec: &CompositionSpec,
    extra_road_graph: Option<&RoadGraphPlan>,
    field: &dyn MacroField,
) -> Result<StreetGraph, ReliefError> {
    spec.validate()?;
    let road_graph = if let Some(explicit) = extra_road_graph {
        explicit.clone()
    } else {
        road_graph_from_composition_spec(spec)
    };
    let corridors = composition_corridors_to_v05(spec);
    solve_v06_corridor_streets(
        &road_graph,
        &spec.protected_volumes,
        &corridors,
        spec.corridor_bounds_xz,
        &spec.region_id,
        field,
    )
}

pub(crate) fn solve_streets_from_composition_parallel<F: MacroField + Sync>(
    spec: &CompositionSpec,
    extra_road_graph: Option<&RoadGraphPlan>,
    field: &F,
) -> Result<StreetGraph, ReliefError> {
    spec.validate()?;
    let road_graph = if let Some(explicit) = extra_road_graph {
        explicit.clone()
    } else {
        road_graph_from_composition_spec(spec)
    };
    let corridors = composition_corridors_to_v05(spec);
    solve_v06_corridor_streets_parallel(
        &road_graph,
        &spec.protected_volumes,
        &corridors,
        spec.corridor_bounds_xz,
        &spec.region_id,
        field,
    )
}

fn road_graph_from_composition_spec(spec: &CompositionSpec) -> RoadGraphPlan {
    let mut nodes: Vec<RoadGraphNodeSpec> = Vec::new();
    let mut edges: Vec<RoadGraphEdgeSpec> = Vec::new();

    for street in &spec.street_frontages {
        if street.polyline_xz.len() < 2 {
            continue;
        }
        let first = street.polyline_xz[0];
        let last = street.polyline_xz[street.polyline_xz.len() - 1];
        let from_id = format!("sf_{}_start", street.id);
        let to_id = format!("sf_{}_end", street.id);
        let y0 = street.elevation_band_m[0];
        let y1 = street.elevation_band_m[1];
        let tier = elevation_to_tier(0.5 * (y0 + y1));
        nodes.push(RoadGraphNodeSpec {
            id: from_id.clone(),
            position_xyz: [first[0], y0, first[1]],
            tier,
            layer: 0,
            locked: true,
        });
        nodes.push(RoadGraphNodeSpec {
            id: to_id.clone(),
            position_xyz: [last[0], y1, last[1]],
            tier,
            layer: 0,
            locked: true,
        });

        let seg_count = (street.polyline_xz.len() - 1).max(1) as f64;
        let control_points: Vec<[f64; 3]> = street
            .polyline_xz
            .iter()
            .enumerate()
            .skip(1)
            .take(street.polyline_xz.len().saturating_sub(2))
            .map(|(idx, p)| {
                let t = (idx as f64) / seg_count;
                [p[0], y0 + (y1 - y0) * t, p[1]]
            })
            .collect();

        let modes = if street.kind == StreetKind::StairStreet || street.max_grade > CART_MAX_GRADE {
            vec!["pedestrian".to_string()]
        } else {
            vec!["pedestrian".to_string(), "cart".to_string()]
        };
        let width_m = if street.is_ceremonial_axis {
            street.width_m.max(MAIN_AXIS_MIN_WIDTH_Q.to_meters())
        } else {
            street.width_m
        };
        let kind = if street.is_ceremonial_axis && street.kind != StreetKind::StairStreet {
            StreetKind::MainAxis
        } else {
            street.kind
        };
        edges.push(RoadGraphEdgeSpec {
            id: street.id.clone(),
            from: from_id,
            to: to_id,
            kind,
            width_m,
            max_grade: street.max_grade,
            modes,
            control_points,
            layer: 0,
        });
    }

    for wf in &spec.waterfronts {
        for br in &wf.bridges {
            let from_id = format!("br_{}_from", br.id);
            let to_id = format!("br_{}_to", br.id);
            let tier = elevation_to_tier(0.5 * (br.from_xyz[1] + br.to_xyz[1]));
            nodes.push(RoadGraphNodeSpec {
                id: from_id.clone(),
                position_xyz: br.from_xyz,
                tier,
                layer: 1,
                locked: true,
            });
            nodes.push(RoadGraphNodeSpec {
                id: to_id.clone(),
                position_xyz: br.to_xyz,
                tier,
                layer: 1,
                locked: true,
            });
            edges.push(RoadGraphEdgeSpec {
                id: br.id.clone(),
                from: from_id,
                to: to_id,
                kind: StreetKind::SwitchbackBridge,
                width_m: br.width_m,
                max_grade: 0.12,
                modes: vec!["pedestrian".to_string(), "cart".to_string()],
                control_points: Vec::new(),
                layer: 1,
            });
        }
    }

    RoadGraphPlan { nodes, edges }
}

fn elevation_to_tier(y_m: f64) -> u8 {
    if y_m < 8.0 {
        0
    } else if y_m < 28.0 {
        1
    } else if y_m < 70.0 {
        2
    } else if y_m < 118.0 {
        3
    } else if y_m < 146.0 {
        4
    } else {
        5
    }
}

/// Audit a solved v0.6 [`StreetGraph`] against all `WP-060-M` invariants:
/// - `6..=10` switchback climbing streets (each carrying explicit turns & valid grades/stairs)
/// - Market lanes strictly within `5.0..=8.0 m`
/// - Preserved ceremonial main axis width `>= 14.0 m`
/// - Every carriage/cart-enabled edge strictly `grade <= 15%` (`CART_MAX_GRADE`)
/// - Every steeper pedestrian climb (`grade > 15%`) carries validated stair flights with `>= 2.0 m` landings
/// - Zero intrusion into any [`ProtectedVolume`].
pub fn audit_climbing_street_network(
    graph: &StreetGraph,
    switchback_ids: &[String],
    market_lane_ids: &[String],
    ceremonial_axis_ids: &[String],
    protected_volumes: &[ProtectedVolume],
) -> ClimbingStreetNetworkAudit {
    let edges_by_id: BTreeMap<&str, &StreetEdge> =
        graph.edges.iter().map(|e| (e.id.as_str(), e)).collect();

    let mut switchback_climbing_streets = Vec::new();
    let mut sorted_sw: Vec<&str> = switchback_ids.iter().map(String::as_str).collect();
    sorted_sw.sort_unstable();
    sorted_sw.dedup();
    for id in sorted_sw {
        if let Some(&edge) = edges_by_id.get(id) {
            switchback_climbing_streets.push(analyze_switchback_edge(edge));
        }
    }
    let switchback_count_in_band = (V06_MIN_SWITCHBACK_CLIMBING_STREETS
        ..=V06_MAX_SWITCHBACK_CLIMBING_STREETS)
        .contains(&switchback_climbing_streets.len())
        && switchback_climbing_streets
            .iter()
            .all(|m| m.turn_count >= 2 && (!m.allows_cart || m.grade <= CART_MAX_GRADE + GRADE_EPS));

    let mut market_lane_widths_m = BTreeMap::new();
    let mut market_lanes_ok = !market_lane_ids.is_empty();
    for id in market_lane_ids {
        if let Some(&edge) = edges_by_id.get(id.as_str()) {
            let w = edge.width_q.to_meters();
            market_lane_widths_m.insert(id.clone(), w);
            if !(MARKET_LANE_MIN_WIDTH_M - 1e-6..=MARKET_LANE_MAX_WIDTH_M + 1e-6).contains(&w) {
                market_lanes_ok = false;
            }
        } else {
            market_lanes_ok = false;
        }
    }

    let mut ceremonial_axis_widths_m = BTreeMap::new();
    let mut ceremonial_ok = !ceremonial_axis_ids.is_empty();
    for id in ceremonial_axis_ids {
        if let Some(&edge) = edges_by_id.get(id.as_str()) {
            let w = edge.width_q.to_meters();
            ceremonial_axis_widths_m.insert(id.clone(), w);
            if edge.width_q < MAIN_AXIS_MIN_WIDTH_Q {
                ceremonial_ok = false;
            }
        } else {
            ceremonial_ok = false;
        }
    }

    let mut max_cart_grade = 0.0_f64;
    let mut carriage_grades_within_15pct = true;
    let mut steep_pedestrian_stair_edges = Vec::new();
    let mut all_steep_pedestrian_climbs_have_landings = true;
    let mut min_stair_landing_m: Option<f64> = None;
    let mut protected_volume_intrusions = 0_usize;

    for edge in &graph.edges {
        if edge.allows_cart {
            if edge.grade > max_cart_grade {
                max_cart_grade = edge.grade;
            }
            if edge.grade > CART_MAX_GRADE + GRADE_EPS
                || !edge.stair_flights.is_empty()
                || !waypoints_within_max_grade(&edge.waypoints_q, CART_MAX_GRADE + 0.005)
            {
                carriage_grades_within_15pct = false;
            }
        }
        if edge.allows_pedestrian && edge.grade > CART_MAX_GRADE + GRADE_EPS {
            steep_pedestrian_stair_edges.push(edge.id.clone());
            if edge.stair_flights.is_empty()
                || edge.allows_cart
                || edge.stair_flights.iter().any(|f| {
                    f.validate().is_err() || f.landing_depth_q < STAIR_LANDING_MIN_Q
                })
            {
                all_steep_pedestrian_climbs_have_landings = false;
            }
            for f in &edge.stair_flights {
                let d = f.landing_depth_q.to_meters();
                min_stair_landing_m = Some(match min_stair_landing_m {
                    Some(prev) => prev.min(d),
                    None => d,
                });
            }
        }
        let half_w = edge.width_q.to_meters() * 0.5;
        if edge.waypoints_q.windows(2).any(|w| {
            segment_intrudes_protected_volumes(w[0], w[1], half_w, protected_volumes)
        }) {
            protected_volume_intrusions += 1;
        }
    }
    steep_pedestrian_stair_edges.sort();

    let all_checks_passed = switchback_count_in_band
        && market_lanes_ok
        && ceremonial_ok
        && carriage_grades_within_15pct
        && all_steep_pedestrian_climbs_have_landings
        && protected_volume_intrusions == 0;

    ClimbingStreetNetworkAudit {
        switchback_climbing_streets,
        switchback_count_in_band,
        market_lane_widths_m,
        market_lanes_within_5_to_8m: market_lanes_ok,
        ceremonial_axis_widths_m,
        ceremonial_axis_preserved_14m: ceremonial_ok,
        max_cart_grade,
        carriage_grades_within_15pct,
        steep_pedestrian_stair_edges,
        all_steep_pedestrian_climbs_have_landings,
        min_stair_landing_m,
        protected_volume_intrusions,
        all_checks_passed,
    }
}

// ---------------------------------------------------------------------------
// Internal Single-Edge Solver (Contour A*, Switchbacks, Stairs & Bridges)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct ModeIntent {
    pedestrian_requested: bool,
    cart_requested: bool,
    explicit_modes: bool,
}

impl ModeIntent {
    fn from_spec(modes: &[String]) -> Self {
        if modes.is_empty() {
            return Self {
                pedestrian_requested: true,
                cart_requested: false,
                explicit_modes: false,
            };
        }
        let mut ped = false;
        let mut cart = false;
        for raw in modes {
            match raw.trim().to_ascii_lowercase().as_str() {
                "pedestrian" | "foot" | "walk" | "accessible" => ped = true,
                "cart" | "freight" | "wagon" | "vehicle" | "carriage" => cart = true,
                _ => {}
            }
        }
        Self {
            pedestrian_requested: ped || !cart,
            cart_requested: cart,
            explicit_modes: true,
        }
    }
}

fn resolve_node_position_q(spec: &RoadGraphNodeSpec, field: &dyn MacroField) -> [Q; 3] {
    let x_q = meters_to_q(spec.position_xyz[0]).unwrap_or(Q::ZERO);
    let z_q = meters_to_q(spec.position_xyz[2]).unwrap_or(Q::ZERO);
    let y_m = if spec.locked || spec.layer != 0 || spec.position_xyz[1].abs() > 1e-6 {
        spec.position_xyz[1]
    } else {
        field.sample_elevation_m(spec.position_xyz[0], spec.position_xyz[2])
    };
    let raw_y_q = meters_to_q(y_m).unwrap_or(Q::ZERO);
    let y_q = if spec.locked {
        raw_y_q
    } else {
        quantize_step(raw_y_q, PARCEL_QUANT_STEP_Q).unwrap_or(raw_y_q)
    };
    [x_q, y_q, z_q]
}

fn solve_single_edge(
    spec: &RoadGraphEdgeSpec,
    from: &StreetNode,
    to: &StreetNode,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    config: &StreetSolverConfig,
) -> StreetEdge {
    let intent = ModeIntent::from_spec(&spec.modes);
    let is_main_axis = spec.kind == StreetKind::MainAxis;
    let width_q = {
        let base = meters_to_q(spec.width_m.max(1.0)).unwrap_or(Q(12_000));
        if is_main_axis {
            base.max(MAIN_AXIS_MIN_WIDTH_Q)
        } else {
            base
        }
    };
    let half_width_m = width_q.to_meters() * 0.5;

    let (chord_horiz, signed_dy, chord_grade) =
        StreetEdge::compute_grade(from.position_q, to.position_q);
    let abs_dy = signed_dy.abs();

    // Detect bridge / overpass context.
    let mid_x = 0.5 * (from.position_q[0].to_meters() + to.position_q[0].to_meters());
    let mid_z = 0.5 * (from.position_q[2].to_meters() + to.position_q[2].to_meters());
    let mid_chord_y = 0.5 * (from.position_q[1].to_meters() + to.position_q[1].to_meters());
    let under_terrain_y = field.sample_elevation_m(mid_x, mid_z);
    let spans_ravine_or_water = (mid_chord_y - under_terrain_y) >= 4.0 || under_terrain_y <= 1.0;
    let id_lower = spec.id.to_ascii_lowercase();
    let is_named_bridge = id_lower.contains("bridge")
        || id_lower.contains("viaduct")
        || id_lower.contains("overpass")
        || id_lower.contains("arch")
        || id_lower.contains("sea_gate")
        || id_lower.contains("seagate");
    let is_elevated_bridge = spec.layer > 0
        || from.layer > 0
        || to.layer > 0
        || (spec.kind == StreetKind::SwitchbackBridge
            && (spans_ravine_or_water || is_named_bridge || chord_grade <= CART_MAX_GRADE + GRADE_EPS))
        || (is_named_bridge && spans_ravine_or_water);

    // Determine target maximum grade for contour A* / switchback solver.
    let wants_cart_grade = intent.cart_requested
        && (spec.max_grade <= CART_MAX_GRADE + 0.05 || spec.kind != StreetKind::StairStreet);
    let target_max_grade = if wants_cart_grade {
        spec.max_grade.clamp(0.05, CART_MAX_GRADE)
    } else if spec.max_grade > 0.0 {
        spec.max_grade.min(STAIR_STREET_MAX_GRADE)
    } else {
        STAIR_STREET_MAX_GRADE
    };

    // Assemble ordered anchor chain: from -> control_points -> to.
    let mut anchors: Vec<[Q; 3]> = Vec::with_capacity(spec.control_points.len() + 2);
    anchors.push(from.position_q);
    for cp in &spec.control_points {
        if cp.iter().all(|v| v.is_finite()) {
            let p_q = [
                meters_to_q(cp[0]).unwrap_or(Q::ZERO),
                meters_to_q(cp[1]).unwrap_or(Q::ZERO),
                meters_to_q(cp[2]).unwrap_or(Q::ZERO),
            ];
            if anchors.last().copied() != Some(p_q) {
                anchors.push(p_q);
            }
        }
    }
    if anchors.last().copied() != Some(to.position_q) {
        anchors.push(to.position_q);
    }

    // Build initial 3D polyline via either elevated bridge span or contour-hugging directional A*.
    let mut waypoints_q = if is_elevated_bridge && chord_grade <= CART_MAX_GRADE + 0.05 {
        build_bridge_polyline(&anchors, &spec.id, half_width_m, plan, field, config)
    } else {
        route_anchor_chain_contour_astar(
            &anchors,
            target_max_grade,
            half_width_m,
            spec.layer,
            plan,
            field,
            config,
        )
    };

    // Determine required horizontal length if switchback elongation is necessary.
    let cur_horiz = polyline_horizontal_length_m(&waypoints_q);
    let cur_grade = if cur_horiz > 1e-9 {
        abs_dy / cur_horiz
    } else if abs_dy > 1e-9 {
        f64::INFINITY
    } else {
        0.0
    };

    let needs_cart_switchback = wants_cart_grade && cur_grade > CART_MAX_GRADE + GRADE_EPS;
    let needs_cliff_switchback = !wants_cart_grade && cur_grade > STAIR_STREET_MAX_GRADE + GRADE_EPS;

    // Also check if a StairStreet needs slight run elongation to satisfy 16-riser + 2.0m landing
    // run budget (effective average grade > 37.5% on multi-flight stairs).
    let rise_q = Q(to.position_q[1].0.abs_diff(from.position_q[1].0) as i64);
    let min_stair_run_m = min_horizontal_run_for_stairs_q(rise_q).to_meters();
    let is_stair_band = !wants_cart_grade
        && !is_elevated_bridge
        && cur_grade > CART_MAX_GRADE + GRADE_EPS
        && cur_grade <= STAIR_STREET_MAX_GRADE + GRADE_EPS;
    let needs_stair_run_extension = is_stair_band && cur_horiz + 0.05 < min_stair_run_m;

    let mut used_switchback = false;
    if needs_cart_switchback {
        let req_len = (abs_dy / CART_SWITCHBACK_TARGET_GRADE).max(cur_horiz);
        waypoints_q = synthesize_switchback_polyline(
            from.position_q,
            to.position_q,
            req_len,
            4.0,
            half_width_m,
            plan,
            field,
        );
        used_switchback = true;
    } else if needs_cliff_switchback || needs_stair_run_extension {
        let req_len = (abs_dy / STAIR_SWITCHBACK_TARGET_GRADE)
            .max(min_stair_run_m + 2.0)
            .max(cur_horiz);
        waypoints_q = synthesize_switchback_polyline(
            from.position_q,
            to.position_q,
            req_len,
            STAIR_LANDING_MIN_Q.to_meters(),
            half_width_m,
            plan,
            field,
        );
        used_switchback = needs_cliff_switchback;
    }

    // Recompute authoritative horizontal distance and true horizontal-distance grade.
    let horiz_m = polyline_horizontal_length_m(&waypoints_q).max(chord_horiz);
    let effective_grade = if horiz_m > 1e-9 {
        abs_dy / horiz_m
    } else if abs_dy > 1e-9 {
        f64::INFINITY
    } else {
        0.0
    };

    // Authoritative StreetKind classification by true horizontal-distance grade.
    let authored_ped_stairs_around_obstacle = spec.kind == StreetKind::StairStreet
        && !wants_cart_grade
        && intent.explicit_modes
        && chord_grade > CART_MAX_GRADE + GRADE_EPS
        && chord_grade <= STAIR_STREET_MAX_GRADE + GRADE_EPS
        && rise_q >= STAIR_RISER_Q;

    let kind = if is_main_axis {
        StreetKind::MainAxis
    } else if is_elevated_bridge
        || used_switchback
        || chord_grade > STAIR_STREET_MAX_GRADE + GRADE_EPS
    {
        StreetKind::SwitchbackBridge
    } else if authored_ped_stairs_around_obstacle {
        StreetKind::StairStreet
    } else {
        StreetKind::classify_by_grade(effective_grade, false)
    };

    // Determine whether stepped stair flights are generated for this edge.
    let needs_stairs = match kind {
        StreetKind::StairStreet => true,
        StreetKind::SwitchbackBridge => {
            // Ultra-steep pedestrian-only cliff switchbacks use stepped stair flights;
            // cart-capable switchbacks and vaulted bridges stay continuous <= 15% ramps.
            !wants_cart_grade
                && !is_elevated_bridge
                && (effective_grade > CART_MAX_GRADE + GRADE_EPS
                    || chord_grade > STAIR_STREET_MAX_GRADE + GRADE_EPS)
        }
        StreetKind::MainAxis => {
            !wants_cart_grade && effective_grade > CART_MAX_GRADE + GRADE_EPS
        }
        StreetKind::NormalStreet | StreetKind::SteepStreet => false,
    };

    let mut stair_flights: Vec<StairFlightSpec> = Vec::new();
    if needs_stairs && rise_q >= STAIR_RISER_Q {
        let run_q = meters_to_q(horiz_m).unwrap_or(Q::ZERO);
        if let Ok(flights) = build_stair_flights(rise_q, run_q) {
            stair_flights = flights;
        }
        // Resample elevation profile along waypoints to reflect real stair flights + landings.
        waypoints_q = apply_stair_flight_profile(&waypoints_q, &stair_flights, signed_dy >= 0.0);
    } else if is_elevated_bridge {
        // Preserve arched bridge crown elevations computed for harbor / sea-gate / overpass clearance.
    } else if used_switchback {
        // Preserve flat hairpin turn landings already shaped on the switchback legs.
    } else if kind == StreetKind::SteepStreet && abs_dy > 0.25 {
        // Insert rest landing breaks along SteepStreet while preserving <= 15% local grades.
        waypoints_q = apply_steep_street_profile(&waypoints_q, CART_MAX_GRADE);
    } else {
        // Smooth monotonic linear grade along polyline, preserving exact locked endpoints.
        waypoints_q = apply_continuous_grade_profile(&waypoints_q);
    }

    // Recompute exact polyline metrics after profile shaping.
    let final_horiz_m = polyline_horizontal_length_m(&waypoints_q);
    let net_grade = if final_horiz_m > 1e-9 {
        abs_dy / final_horiz_m
    } else if abs_dy > 1e-9 {
        f64::INFINITY
    } else {
        0.0
    };
    let final_grade = if is_elevated_bridge {
        net_grade.max(max_segment_grade(&waypoints_q))
    } else {
        net_grade
    };

    // Overhead clearance: sea-gate passage carries 14 m arch clearance; open decks default to Q::MAX
    // (lower-layer edges crossing beneath overpasses are clipped in `reconcile_multilayer_clearances`).
    let clearance_above_q = if id_lower.contains("sea_gate") || id_lower.contains("seagate") {
        SEA_GATE_ARCH_CLEAR_Q
    } else {
        Q::MAX
    };

    // Strict mode gating:
    // - Pedestrian allowed whenever pedestrian is requested (or default) and clearance >= 2.0 m.
    // - Cart strictly forbidden on StairStreet, any edge with stair flights, grade > 15%, or
    //   width < 2.4 m; also respects explicit pedestrian-only authoring (`modes: ["pedestrian"]`).
    let allows_pedestrian =
        intent.pedestrian_requested && clearance_above_q >= MIN_PEDESTRIAN_CLEARANCE_Q;
    let cart_eligible_geom = kind != StreetKind::StairStreet
        && kind.allows_cart()
        && stair_flights.is_empty()
        && final_grade <= CART_MAX_GRADE + GRADE_EPS
        && width_q >= CART_MIN_WIDTH_Q
        && clearance_above_q >= CART_MIN_CLEARANCE_Q;
    let allows_cart = cart_eligible_geom && (!intent.explicit_modes || intent.cart_requested);

    let owner_id = owner_id_for_kind(kind);

    StreetEdge {
        id: spec.id.clone(),
        from_node: from.id.clone(),
        to_node: to.id.clone(),
        kind,
        width_q,
        horizontal_length_m: final_horiz_m,
        elevation_delta_m: signed_dy,
        grade: final_grade,
        layer: spec.layer,
        allows_pedestrian,
        allows_cart,
        clearance_above_q,
        waypoints_q,
        stair_flights,
        owner_id,
    }
}

fn owner_id_for_kind(kind: StreetKind) -> u32 {
    match kind {
        StreetKind::MainAxis => OWNER_STREET_MAIN_AXIS,
        StreetKind::NormalStreet => OWNER_STREET_NORMAL,
        StreetKind::SteepStreet => OWNER_STREET_STEEP,
        StreetKind::StairStreet => OWNER_STREET_STAIR,
        StreetKind::SwitchbackBridge => OWNER_STREET_BRIDGE,
    }
}

// ---------------------------------------------------------------------------
// Contour-Hugging Directional A* Pathfinder
// ---------------------------------------------------------------------------

/// 8 compass directions `(dx, dz)` in grid cells.
const DIRS_8: [(i32, i32); 8] = [
    (1, 0),   // 0: E
    (1, -1),  // 1: NE
    (0, -1),  // 2: N
    (-1, -1), // 3: NW
    (-1, 0),  // 4: W
    (-1, 1),  // 5: SW
    (0, 1),   // 6: S
    (1, 1),   // 7: SE
];

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct AStarNode {
    f_micro: u64,
    g_micro: u64,
    gx: i32,
    gz: i32,
    dir: u8,
}

impl Ord for AStarNode {
    fn cmp(&self, other: &Self) -> Ordering {
        other
            .f_micro
            .cmp(&self.f_micro)
            .then_with(|| other.g_micro.cmp(&self.g_micro))
            .then_with(|| other.gx.cmp(&self.gx))
            .then_with(|| other.gz.cmp(&self.gz))
            .then_with(|| other.dir.cmp(&self.dir))
    }
}

impl PartialOrd for AStarNode {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct RouteQueueItem<'a> {
    f_micro: u64,
    g_micro: u64,
    node_id: &'a str,
}

impl Ord for RouteQueueItem<'_> {
    fn cmp(&self, other: &Self) -> Ordering {
        other
            .f_micro
            .cmp(&self.f_micro)
            .then_with(|| other.g_micro.cmp(&self.g_micro))
            .then_with(|| other.node_id.cmp(self.node_id))
    }
}

impl PartialOrd for RouteQueueItem<'_> {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

fn route_anchor_chain_contour_astar(
    anchors: &[[Q; 3]],
    target_max_grade: f64,
    half_width_m: f64,
    layer: i8,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    config: &StreetSolverConfig,
) -> Vec<[Q; 3]> {
    if anchors.len() < 2 {
        return anchors.to_vec();
    }
    let mut stitched: Vec<[Q; 3]> = Vec::new();
    for pair in anchors.windows(2) {
        let leg = contour_astar_segment(
            pair[0],
            pair[1],
            target_max_grade,
            half_width_m,
            layer,
            plan,
            field,
            config,
        );
        for pt in leg {
            if stitched.last().copied() != Some(pt) {
                stitched.push(pt);
            }
        }
    }
    if stitched.is_empty() {
        anchors.to_vec()
    } else {
        stitched
    }
}

#[allow(clippy::too_many_arguments)]
fn contour_astar_segment(
    start_q: [Q; 3],
    goal_q: [Q; 3],
    target_max_grade: f64,
    half_width_m: f64,
    layer: i8,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    config: &StreetSolverConfig,
) -> Vec<[Q; 3]> {
    let sx = start_q[0].to_meters();
    let sy = start_q[1].to_meters();
    let sz = start_q[2].to_meters();
    let gx_m = goal_q[0].to_meters();
    let gy = goal_q[1].to_meters();
    let gz_m = goal_q[2].to_meters();

    let chord = ((gx_m - sx).powi(2) + (gz_m - sz).powi(2)).sqrt();
    if chord < 1.0 {
        return vec![start_q, goal_q];
    }

    // Choose compact deterministic grid cell size keeping directional search fast.
    let cell_m = if chord <= 36.0 {
        2.0
    } else if chord <= 120.0 {
        4.0
    } else if chord <= 280.0 {
        6.0
    } else {
        8.0
    };

    let pad_m = (chord * 0.45).clamp(24.0, 84.0);
    let min_x = sx.min(gx_m) - pad_m;
    let max_x = sx.max(gx_m) + pad_m;
    let min_z = sz.min(gz_m) - pad_m;
    let max_z = sz.max(gz_m) + pad_m;

    let origin_x = (min_x / cell_m).floor() * cell_m;
    let origin_z = (min_z / cell_m).floor() * cell_m;
    let nx = (((max_x - origin_x) / cell_m).ceil() as i32 + 1).clamp(4, 96);
    let nz = (((max_z - origin_z) / cell_m).ceil() as i32 + 1).clamp(4, 96);

    let to_grid = |x: f64, z: f64| -> (i32, i32) {
        let ix = ((x - origin_x) / cell_m).round() as i32;
        let iz = ((z - origin_z) / cell_m).round() as i32;
        (ix.clamp(0, nx - 1), iz.clamp(0, nz - 1))
    };
    let to_world = |ix: i32, iz: i32| -> (f64, f64) {
        (origin_x + (ix as f64) * cell_m, origin_z + (iz as f64) * cell_m)
    };

    let (start_ix, start_iz) = to_grid(sx, sz);
    let (goal_ix, goal_iz) = to_grid(gx_m, gz_m);
    if start_ix == goal_ix && start_iz == goal_iz {
        return vec![start_q, goal_q];
    }

    // Lazy per-cell terrain, protected-volume, and sightline evaluation: mathematically
    // bit-exact to eager full-grid sampling while evaluating ONLY cells actually touched by A*.
    #[derive(Clone, Copy, Default)]
    struct AstarCell {
        sampled: bool,
        blocked: bool,
        nat_elev: f64,
        prop_elev: f64,
        cliff_pen: f64,
        halo_pen: f64,
        view_pen: f64,
    }

    let grid_len = (nx as usize) * (nz as usize);
    let mut cells = vec![AstarCell::default(); grid_len];

    let dx_chord = gx_m - sx;
    let dz_chord = gz_m - sz;
    let chord_sq = (dx_chord * dx_chord + dz_chord * dz_chord).max(1e-9);

    let grid_max_x = origin_x + ((nx - 1) as f64) * cell_m;
    let grid_max_z = origin_z + ((nz - 1) as f64) * cell_m;
    let vol_grid_pad = half_width_m.max(0.0) + 2.5 + 1e-3;
    let active_vols: Vec<ActiveProtectedVol<'_>> = plan
        .protected_volumes
        .iter()
        .filter_map(|vol| {
            let pad = vol.clearance_m.max(0.0);
            let aabb_xz = vol.geometry.bounds_xz(pad);
            if grid_max_x + vol_grid_pad < aabb_xz[0]
                || origin_x - vol_grid_pad > aabb_xz[2]
                || grid_max_z + vol_grid_pad < aabb_xz[1]
                || origin_z - vol_grid_pad > aabb_xz[3]
            {
                return None;
            }
            Some(ActiveProtectedVol {
                vol,
                pad,
                aabb_xz,
                y_lo: vol.min_y - pad - 1e-9,
                y_hi: vol.max_y + pad + 1e-9,
            })
        })
        .collect();

    let active_corridors: Vec<ActiveViewCorridor> = plan
        .view_corridors
        .iter()
        .filter_map(|corr| {
            let peak = corr.target_peak_xyz?;
            let cam = corr.camera;
            let dx = peak[0] - cam[0];
            let dz = peak[2] - cam[2];
            let dist = (dx * dx + dz * dz).sqrt();
            if dist <= 1e-6 {
                return None;
            }
            Some(ActiveViewCorridor {
                cam,
                peak_y: peak[1],
                dx,
                dz,
                dist,
                tan_half: corr.half_angle_deg.to_radians().tan(),
                clearance_m: corr.clearance_m,
            })
        })
        .collect();

    let ensure_cell = |cells: &mut [AstarCell], ix: i32, iz: i32| -> (usize, AstarCell) {
        let idx = (iz as usize) * (nx as usize) + (ix as usize);
        let existing = cells[idx];
        if existing.sampled {
            return (idx, existing);
        }
        let (wx, wz) = to_world(ix, iz);
        let sample = field.sample_macro(wx, wz);

        let t = (((wx - sx) * dx_chord + (wz - sz) * dz_chord) / chord_sq).clamp(0.0, 1.0);
        let ideal_y = sy + (gy - sy) * t;
        let y_prop = if layer == 0 {
            let delta = (sample.elevation - ideal_y).clamp(-6.0, 6.0);
            ideal_y + delta * 0.35
        } else {
            ideal_y
        };

        let cliff_pen = f64::from(sample.cliff_mask.max(0.0)) * config.cliff_weight
            + (f64::from(sample.slope_2m.max(0.0)) - target_max_grade).max(0.0) * 1.2;

        let mut blocked = false;
        let mut halo_pen = 0.0_f64;
        let is_endpoint_cell =
            (ix == start_ix && iz == start_iz) || (ix == goal_ix && iz == goal_iz);
        if !is_endpoint_cell && !active_vols.is_empty() {
            blocked = point_intrudes_active_vols(wx, y_prop, wz, half_width_m, &active_vols);
            if !blocked {
                let near_halo =
                    point_intrudes_active_vols(wx, y_prop, wz, half_width_m + 2.5, &active_vols);
                if near_halo {
                    halo_pen = config.protected_halo_weight;
                }
            }
        }

        let mut vp = 0.0_f64;
        for corr in &active_corridors {
            if let Some(h_clear) = corr.clear_height_m(wx, wz) {
                let excess = (y_prop + STREET_SIGHTLINE_ENVELOPE_M) - h_clear;
                if excess > 0.0 {
                    vp += excess * config.sightline_weight;
                }
            }
        }
        let cell = AstarCell {
            sampled: true,
            blocked,
            nat_elev: sample.elevation,
            prop_elev: y_prop,
            cliff_pen,
            halo_pen,
            view_pen: vp,
        };
        cells[idx] = cell;
        (idx, cell)
    };

    // Sample start cell before beginning A* expansion.
    ensure_cell(&mut cells, start_ix, start_iz);

    // Per-directed-step cache for protected-volume clipping (0 = unknown, 1 = clear, 2 = blocked).
    let mut step_pv_cache: Vec<u8> = if active_vols.is_empty() {
        Vec::new()
    } else {
        vec![0u8; grid_len * 8]
    };

    // Directional A* state space: `(ix, iz, dir)` where `dir in 0..=8` (8 = start sentinel).
    let state_count = grid_len * 9;
    let state_idx = |ix: i32, iz: i32, dir: u8| -> usize {
        ((iz as usize) * (nx as usize) + (ix as usize)) * 9 + (dir as usize)
    };

    let mut g_best = vec![u64::MAX; state_count];
    let mut parent = vec![u32::MAX; state_count];
    let mut heap: BinaryHeap<AStarNode> = BinaryHeap::new();

    let start_s = state_idx(start_ix, start_iz, 8);
    g_best[start_s] = 0;
    let h_start = ((goal_ix - start_ix) as f64).hypot((goal_iz - start_iz) as f64)
        * cell_m
        * config.length_weight;
    heap.push(AStarNode {
        f_micro: to_micro(h_start),
        g_micro: 0,
        gx: start_ix,
        gz: start_iz,
        dir: 8,
    });

    let mut goal_state: Option<usize> = None;
    let mut expansions = 0_usize;

    while let Some(cur) = heap.pop() {
        let cur_s = state_idx(cur.gx, cur.gz, cur.dir);
        if cur.g_micro > g_best[cur_s] {
            continue;
        }
        if cur.gx == goal_ix && cur.gz == goal_iz {
            goal_state = Some(cur_s);
            break;
        }
        expansions += 1;
        if expansions > config.max_astar_expansions {
            break;
        }

        let cur_cell = (cur.gz as usize) * (nx as usize) + (cur.gx as usize);
        let cur_data = cells[cur_cell];
        let (cur_wx, cur_wz) = to_world(cur.gx, cur.gz);
        let cur_y = cur_data.prop_elev;
        let cur_nat = cur_data.nat_elev;

        for (dir_idx, &(ddx, ddz)) in DIRS_8.iter().enumerate() {
            let ngx = cur.gx + ddx;
            let ngz = cur.gz + ddz;
            if ngx < 0 || ngx >= nx || ngz < 0 || ngz >= nz {
                continue;
            }
            let (_, next_data) = ensure_cell(&mut cells, ngx, ngz);
            if next_data.blocked {
                continue;
            }

            let (nwx, nwz) = to_world(ngx, ngz);
            let next_y = next_data.prop_elev;

            // Verify the step segment itself does not clip a protected volume corner.
            if !active_vols.is_empty()
                && !((cur.gx == start_ix && cur.gz == start_iz)
                    && (ngx == goal_ix && ngz == goal_iz))
            {
                let cache_slot = cur_cell * 8 + dir_idx;
                let cached = step_pv_cache[cache_slot];
                let blocked = if cached == 1 {
                    false
                } else if cached == 2 {
                    true
                } else {
                    let a_q = [
                        meters_to_q(cur_wx).unwrap_or(Q::ZERO),
                        meters_to_q(cur_y).unwrap_or(Q::ZERO),
                        meters_to_q(cur_wz).unwrap_or(Q::ZERO),
                    ];
                    let b_q = [
                        meters_to_q(nwx).unwrap_or(Q::ZERO),
                        meters_to_q(next_y).unwrap_or(Q::ZERO),
                        meters_to_q(nwz).unwrap_or(Q::ZERO),
                    ];
                    let hit =
                        segment_intrudes_active_vols(a_q, b_q, half_width_m, &active_vols);
                    step_pv_cache[cache_slot] = if hit { 2 } else { 1 };
                    hit
                };
                if blocked {
                    continue;
                }
            }

            let step_dist = if ddx != 0 && ddz != 0 {
                cell_m * std::f64::consts::SQRT_2
            } else {
                cell_m
            };

            // 1. Length cost.
            let c_len = config.length_weight * step_dist;

            // 2. Earthwork cut/fill cost (ground layer only; elevated bridges span above terrain).
            let c_earth = if layer == 0 {
                config.earthwork_weight * (next_y - next_data.nat_elev).abs() * step_dist * 0.25
                    + next_data.cliff_pen * step_dist * 0.2
            } else {
                0.0
            };

            // 3. Excessive slope cost (evaluating both proposed street grade & terrain contour jump).
            let prop_grade = (next_y - cur_y).abs() / step_dist;
            let nat_grade = (next_data.nat_elev - cur_nat).abs() / step_dist;
            let excess_prop = (prop_grade - target_max_grade).max(0.0);
            let excess_nat = if layer == 0 {
                (nat_grade - target_max_grade).max(0.0) * 0.35
            } else {
                0.0
            };
            let c_slope = config.slope_excess_weight
                * (excess_prop * excess_prop + excess_nat * excess_nat)
                * step_dist;

            // 4. Directional turn / hairpin bend penalty.
            let c_turn = if cur.dir < 8 {
                let d0 = i32::from(cur.dir);
                let d1 = dir_idx as i32;
                let diff = (d1 - d0).abs();
                let turn_steps = diff.min(8 - diff);
                let mult = match turn_steps {
                    0 => 0.0,
                    1 => 0.35,
                    2 => 2.5,
                    3 => 10.0,
                    _ => 32.0,
                };
                config.turn_weight * mult
            } else {
                0.0
            };

            // 5. Protected-volume proximity halo + 6. Sightline encroachment.
            let c_halo = next_data.halo_pen * step_dist * 0.25;
            let c_view = next_data.view_pen * step_dist * 0.15;

            let step_total = c_len + c_earth + c_slope + c_turn + c_halo + c_view;
            let next_g = cur.g_micro.saturating_add(to_micro(step_total.max(0.001)));

            let next_s = state_idx(ngx, ngz, dir_idx as u8);
            if next_g < g_best[next_s] {
                g_best[next_s] = next_g;
                parent[next_s] = cur_s as u32;
                let h = ((goal_ix - ngx) as f64).hypot((goal_iz - ngz) as f64)
                    * cell_m
                    * config.length_weight;
                heap.push(AStarNode {
                    f_micro: next_g.saturating_add(to_micro(h)),
                    g_micro: next_g,
                    gx: ngx,
                    gz: ngz,
                    dir: dir_idx as u8,
                });
            }
        }
    }

    let Some(mut cur_s) = goal_state else {
        // Fallback: safe lateral detour around protected volumes if grid bounds were tight.
        return fallback_detour_polyline(start_q, goal_q, half_width_m, plan);
    };

    let mut raw_pts: Vec<[Q; 3]> = Vec::new();
    while cur_s != start_s && cur_s < state_count {
        let cell_idx = cur_s / 9;
        let ix = (cell_idx % (nx as usize)) as i32;
        let iz = (cell_idx / (nx as usize)) as i32;
        let (wx, wz) = to_world(ix, iz);
        let wy = cells[cell_idx].prop_elev;
        raw_pts.push([
            meters_to_q(wx).unwrap_or(Q::ZERO),
            quantize_step(meters_to_q(wy).unwrap_or(Q::ZERO), PARCEL_QUANT_STEP_Q)
                .unwrap_or(Q::ZERO),
            meters_to_q(wz).unwrap_or(Q::ZERO),
        ]);
        let p = parent[cur_s];
        if p == u32::MAX {
            break;
        }
        cur_s = p as usize;
    }
    raw_pts.push(start_q);
    raw_pts.reverse();

    // Anchor exact endpoints without rounding drift.
    if let Some(first) = raw_pts.first_mut() {
        *first = start_q;
    }
    if let Some(last) = raw_pts.last_mut() {
        *last = goal_q;
    }

    // Safe polyline pruning: remove collinear/redundant grid staircases ONLY when the shortcut
    // segment remains 100% clear of all protected volumes and sightline obstructions.
    simplify_polyline_safely(&raw_pts, half_width_m, plan)
}

struct ActiveProtectedVol<'a> {
    vol: &'a ProtectedVolume,
    pad: f64,
    aabb_xz: [f64; 4],
    y_lo: f64,
    y_hi: f64,
}

struct ActiveViewCorridor {
    cam: [f64; 3],
    peak_y: f64,
    dx: f64,
    dz: f64,
    dist: f64,
    tan_half: f64,
    clearance_m: f64,
}

impl ActiveViewCorridor {
    #[inline]
    fn clear_height_m(&self, x: f64, z: f64) -> Option<f64> {
        let vx = x - self.cam[0];
        let vz = z - self.cam[2];
        let s = (vx * self.dx + vz * self.dz) / self.dist;
        if s <= 0.5 || s >= self.dist {
            return None;
        }
        let perp = ((vx * self.dz - vz * self.dx) / self.dist).abs();
        let half_w = s * self.tan_half;
        if perp > half_w {
            return None;
        }
        Some(self.cam[1] + (s / self.dist) * (self.peak_y - self.cam[1]) - self.clearance_m)
    }
}

fn point_intrudes_active_vols(
    x: f64,
    y: f64,
    z: f64,
    half_width_m: f64,
    volumes: &[ActiveProtectedVol<'_>],
) -> bool {
    let hw = half_width_m.max(0.0);
    let offsets: [(f64, f64); 5] = [
        (0.0, 0.0),
        (hw, 0.0),
        (-hw, 0.0),
        (0.0, hw),
        (0.0, -hw),
    ];
    let y_samples = [0.0_f64, 1.0, 2.0];
    for av in volumes {
        if y + 2.0 < av.vol.min_y - av.pad - 1e-6 || y > av.vol.max_y + av.pad + 1e-6 {
            continue;
        }
        if x + hw < av.aabb_xz[0] - 1e-4
            || x - hw > av.aabb_xz[2] + 1e-4
            || z + hw < av.aabb_xz[1] - 1e-4
            || z - hw > av.aabb_xz[3] + 1e-4
        {
            continue;
        }
        let y_hit = y_samples.iter().any(|&yo| {
            let py = y + yo;
            py >= av.y_lo && py <= av.y_hi
        });
        if !y_hit {
            continue;
        }
        for &(ox, oz) in &offsets {
            if av.vol.geometry.contains_xz(x + ox, z + oz, av.pad) {
                return true;
            }
        }
    }
    false
}

fn segment_intrudes_active_vols(
    a_q: [Q; 3],
    b_q: [Q; 3],
    half_width_m: f64,
    volumes: &[ActiveProtectedVol<'_>],
) -> bool {
    if volumes.is_empty() {
        return false;
    }
    let ax = a_q[0].to_meters();
    let ay = a_q[1].to_meters();
    let az = a_q[2].to_meters();
    let bx = b_q[0].to_meters();
    let by = b_q[1].to_meters();
    let bz = b_q[2].to_meters();

    let hw = half_width_m.max(0.0);
    let seg_min_y = ay.min(by);
    let seg_max_y = ay.max(by) + 2.0;
    let seg_min_x = ax.min(bx) - hw;
    let seg_max_x = ax.max(bx) + hw;
    let seg_min_z = az.min(bz) - hw;
    let seg_max_z = az.max(bz) + hw;

    // Fast reject before computing sqrt / steps when no active volume overlaps this step box.
    let mut any_overlap = false;
    for av in volumes {
        if seg_max_y >= av.vol.min_y - av.pad - 1e-6
            && seg_min_y <= av.vol.max_y + av.pad + 1e-6
            && seg_max_x >= av.aabb_xz[0] - 1e-4
            && seg_min_x <= av.aabb_xz[2] + 1e-4
            && seg_max_z >= av.aabb_xz[1] - 1e-4
            && seg_min_z <= av.aabb_xz[3] + 1e-4
        {
            any_overlap = true;
            break;
        }
    }
    if !any_overlap {
        return false;
    }

    let dx = bx - ax;
    let dz = bz - az;
    let horiz = (dx * dx + dz * dz).sqrt();
    let (px, pz) = if horiz > 1e-6 {
        (-dz / horiz, dx / horiz)
    } else {
        (1.0, 0.0)
    };
    let steps = (horiz / 0.5).ceil().max(1.0) as usize;
    let lateral_offsets: [f64; 3] = if hw > 0.05 {
        [0.0, -hw, hw]
    } else {
        [0.0, 0.0, 0.0]
    };
    let lateral_count = if hw > 0.05 { 3 } else { 1 };
    let y_offsets = [0.0_f64, 1.0, 2.0];

    for av in volumes {
        if seg_max_y < av.vol.min_y - av.pad - 1e-6
            || seg_min_y > av.vol.max_y + av.pad + 1e-6
            || seg_max_x < av.aabb_xz[0] - 1e-4
            || seg_min_x > av.aabb_xz[2] + 1e-4
            || seg_max_z < av.aabb_xz[1] - 1e-4
            || seg_min_z > av.aabb_xz[3] + 1e-4
        {
            continue;
        }
        for s in 0..=steps {
            let t = (s as f64) / (steps as f64);
            let cy = ay + (by - ay) * t;
            let y_hit = y_offsets.iter().any(|&yo| {
                let y = cy + yo;
                y >= av.y_lo && y <= av.y_hi
            });
            if !y_hit {
                continue;
            }
            let cx = ax + dx * t;
            let cz = az + dz * t;
            for &lat in &lateral_offsets[..lateral_count] {
                let sx = cx + px * lat;
                let sz = cz + pz * lat;
                if av.vol.geometry.contains_xz(sx, sz, av.pad) {
                    return true;
                }
            }
        }
    }
    false
}

#[allow(dead_code)]
fn point_intrudes_protected_volumes(
    x: f64,
    y: f64,
    z: f64,
    half_width_m: f64,
    volumes: &[ProtectedVolume],
) -> bool {
    let hw = half_width_m.max(0.0);
    let offsets: [(f64, f64); 5] = [
        (0.0, 0.0),
        (hw, 0.0),
        (-hw, 0.0),
        (0.0, hw),
        (0.0, -hw),
    ];
    let y_samples = [0.0, 1.0, 2.0];
    for vol in volumes {
        let pad = vol.clearance_m.max(0.0);
        if y + 2.0 < vol.min_y - pad - 1e-6 || y > vol.max_y + pad + 1e-6 {
            continue;
        }
        for &(ox, oz) in &offsets {
            for &yo in &y_samples {
                if vol.contains_point(x + ox, y + yo, z + oz) {
                    return true;
                }
            }
        }
    }
    false
}

fn simplify_polyline_safely(
    pts: &[[Q; 3]],
    half_width_m: f64,
    plan: &ReliefSitePlan,
) -> Vec<[Q; 3]> {
    if pts.len() <= 2 {
        return pts.to_vec();
    }
    let mut out: Vec<[Q; 3]> = Vec::with_capacity(pts.len());
    let mut i = 0_usize;
    out.push(pts[0]);

    while i + 1 < pts.len() {
        // Greedily advance to the farthest vertex reachable with negligible lateral deviation
        // (preserving intentional contour curves) and ZERO protected-volume intrusion.
        let mut best_j = i + 1;
        let max_lookahead = (i + 12).min(pts.len() - 1);
        for j in (i + 2)..=max_lookahead {
            if segment_intrudes_protected_volumes(
                pts[i],
                pts[j],
                half_width_m,
                &plan.protected_volumes,
            ) {
                continue;
            }
            if segment_encroaches_view_corridors(pts[i], pts[j], &plan.view_corridors) {
                continue;
            }
            // Check max perpendicular deviation of skipped vertices so contour bends are kept.
            let ax = pts[i][0].to_meters();
            let az = pts[i][2].to_meters();
            let bx = pts[j][0].to_meters();
            let bz = pts[j][2].to_meters();
            let mut max_dev = 0.0_f64;
            for mid in &pts[(i + 1)..j] {
                let d = super::types::point_to_segment_distance_2d(
                    [mid[0].to_meters(), mid[2].to_meters()],
                    [ax, az],
                    [bx, bz],
                );
                if d > max_dev {
                    max_dev = d;
                }
            }
            if max_dev <= 2.25 {
                best_j = j;
            }
        }
        out.push(pts[best_j]);
        i = best_j;
    }
    out
}

fn fallback_detour_polyline(
    start_q: [Q; 3],
    goal_q: [Q; 3],
    half_width_m: f64,
    plan: &ReliefSitePlan,
) -> Vec<[Q; 3]> {
    if !segment_intrudes_protected_volumes(start_q, goal_q, half_width_m, &plan.protected_volumes) {
        return vec![start_q, goal_q];
    }
    let sx = start_q[0].to_meters();
    let sy = start_q[1].to_meters();
    let sz = start_q[2].to_meters();
    let gx = goal_q[0].to_meters();
    let gy = goal_q[1].to_meters();
    let gz = goal_q[2].to_meters();
    let dx = gx - sx;
    let dz = gz - sz;
    let len = (dx * dx + dz * dz).sqrt().max(1.0);
    let px = -dz / len;
    let pz = dx / len;

    for dist in [12.0, 24.0, 40.0, 64.0, 96.0] {
        for sign in [1.0, -1.0] {
            let mid = [
                meters_to_q(0.5 * (sx + gx) + px * dist * sign).unwrap_or(Q::ZERO),
                meters_to_q(0.5 * (sy + gy)).unwrap_or(Q::ZERO),
                meters_to_q(0.5 * (sz + gz) + pz * dist * sign).unwrap_or(Q::ZERO),
            ];
            if !segment_intrudes_protected_volumes(start_q, mid, half_width_m, &plan.protected_volumes)
                && !segment_intrudes_protected_volumes(mid, goal_q, half_width_m, &plan.protected_volumes)
            {
                return vec![start_q, mid, goal_q];
            }
        }
    }
    vec![start_q, goal_q]
}

// ---------------------------------------------------------------------------
// Vaulted Stone Bridge & Switchback Polyline Builders
// ---------------------------------------------------------------------------

fn build_bridge_polyline(
    anchors: &[[Q; 3]],
    edge_id: &str,
    half_width_m: f64,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
    config: &StreetSolverConfig,
) -> Vec<[Q; 3]> {
    if anchors.len() < 2 {
        return anchors.to_vec();
    }
    // Check if the direct anchor chain intrudes on any protected volume; if so, detour via A*.
    let mut direct_clear = true;
    for pair in anchors.windows(2) {
        if segment_intrudes_protected_volumes(pair[0], pair[1], half_width_m, &plan.protected_volumes)
        {
            direct_clear = false;
            break;
        }
    }
    let mut pts = if direct_clear {
        anchors.to_vec()
    } else {
        route_anchor_chain_contour_astar(anchors, CART_MAX_GRADE, half_width_m, 1, plan, field, config)
    };

    // Enforce harbor nav clearance (>= 8.5 m) / sea-gate clearance (>= 14.0 m) across mid-span
    // for waterway/harbor/sea-gate bridges by lifting the arch crown smoothly when needed.
    // Urban road overpasses crossing excavated alleys preserve their authored abutment deck elevation.
    if pts.len() == 2 {
        let a = pts[0];
        let b = pts[1];
        let mx = 0.5 * (a[0].to_meters() + b[0].to_meters());
        let mz = 0.5 * (a[2].to_meters() + b[2].to_meters());
        let my = 0.5 * (a[1].to_meters() + b[1].to_meters());
        let under_y = field.sample_elevation_m(mx, mz).max(0.0);
        let lower_id = edge_id.to_ascii_lowercase();
        let is_nav_or_seagate = lower_id.contains("sea_gate")
            || lower_id.contains("seagate")
            || lower_id.contains("harbor")
            || lower_id.contains("harbour")
            || lower_id.contains("canal")
            || lower_id.contains("wharf")
            || lower_id.contains("nav")
            || under_y <= 1.0;
        if is_nav_or_seagate {
            let req_clear_q = required_bridge_clearance_q(edge_id, under_y);
            let min_deck_y_q = Q(meters_to_q(under_y).unwrap_or(Q::ZERO).0
                + req_clear_q.0
                + BRIDGE_DECK_THICKNESS_Q.0);
            let mid_y_q = meters_to_q(my).unwrap_or(Q::ZERO);
            if mid_y_q < min_deck_y_q && horizontal_dist_m(a, b) > 8.0 {
                let max_allowed_crown_q = Q(a[1]
                    .0
                    .max(b[1].0)
                    + meters_to_q(horizontal_dist_m(a, b) * 0.5 * CART_MAX_GRADE)
                        .unwrap_or(Q::ZERO)
                        .0);
                let crown_y_q = min_deck_y_q.min(max_allowed_crown_q);
                if crown_y_q > mid_y_q {
                    let crown = [
                        meters_to_q(mx).unwrap_or(Q::ZERO),
                        quantize_step(crown_y_q, PARCEL_QUANT_STEP_Q).unwrap_or(crown_y_q),
                        meters_to_q(mz).unwrap_or(Q::ZERO),
                    ];
                    if !segment_intrudes_protected_volumes(
                        a,
                        crown,
                        half_width_m,
                        &plan.protected_volumes,
                    ) && !segment_intrudes_protected_volumes(
                        crown,
                        b,
                        half_width_m,
                        &plan.protected_volumes,
                    ) {
                        pts = vec![a, crown, b];
                    }
                }
            }
        }
    }
    pts
}

/// Synthesize a deterministic contour-hugging multi-leg switchback polyline between `start_q`
/// and `goal_q` whose total horizontal length is at least `required_horiz_m`, with flat turn
/// landings of at least `turn_landing_m` at every hairpin apex and zero `ProtectedVolume` intrusion.
fn synthesize_switchback_polyline(
    start_q: [Q; 3],
    goal_q: [Q; 3],
    required_horiz_m: f64,
    turn_landing_m: f64,
    half_width_m: f64,
    plan: &ReliefSitePlan,
    field: &dyn MacroField,
) -> Vec<[Q; 3]> {
    let sx = start_q[0].to_meters();
    let sy = start_q[1].to_meters();
    let sz = start_q[2].to_meters();
    let gx = goal_q[0].to_meters();
    let gy = goal_q[1].to_meters();
    let gz = goal_q[2].to_meters();

    let dx = gx - sx;
    let dz = gz - sz;
    let chord = (dx * dx + dz * dz).sqrt();
    let (fx, fz) = if chord > 1e-6 {
        (dx / chord, dz / chord)
    } else {
        (1.0, 0.0)
    };
    let (px, pz) = (-fz, fx);

    let target_len = required_horiz_m.max(chord + 4.0);
    // Choose odd leg count so switchbacks zig-zag naturally and end at goal.
    let mut best_candidate: Option<(f64, Vec<[Q; 3]>)> = None;

    for n_legs in [3_usize, 5, 7, 9, 11] {
        let forward_step = chord / (n_legs as f64);
        let landing = turn_landing_m.max(2.0);
        // Size lateral excursion `amp` so the CLIMBING legs alone (excluding flat turn landings!)
        // exceed `target_len`, keeping every individual sloped leg <= target grade.
        let leg_target = (target_len / (n_legs as f64)) + landing * 0.5;
        let lat_span = if leg_target > forward_step {
            (leg_target * leg_target - forward_step * forward_step).sqrt()
        } else {
            4.0
        };
        let amp = (lat_span * 0.65).clamp(4.0, 96.0);

        // Evaluate symmetric +/- and one-sided biased switchback layouts to dodge obstacles.
        let patterns: [(f64, f64); 4] = [
            (1.0, 0.0),    // symmetric starting +perp
            (-1.0, 0.0),   // symmetric starting -perp
            (1.0, 0.75),   // biased toward +perp flank
            (-1.0, -0.75), // biased toward -perp flank
        ];

        for (sign, bias) in patterns {
            let mut pts: Vec<[Q; 3]> = Vec::with_capacity(n_legs * 2 + 2);
            pts.push(start_q);

            for k in 1..n_legs {
                let t = (k as f64) / (n_legs as f64);
                let side = if k % 2 == 1 { sign } else { -sign };
                let lat = amp * side + amp * bias;
                let base_x = sx + dx * t + px * lat;
                let base_z = sz + dz * t + pz * lat;
                let y_est = sy + (gy - sy) * t;
                let y_q = quantize_step(
                    meters_to_q(y_est).unwrap_or(Q::ZERO),
                    PARCEL_QUANT_STEP_Q,
                )
                .unwrap_or(Q::ZERO);

                // Two vertices separated by `landing` along forward tangent form a flat hairpin landing.
                let half_l = landing * 0.5;
                let p_in = [
                    meters_to_q(base_x - fx * half_l).unwrap_or(Q::ZERO),
                    y_q,
                    meters_to_q(base_z - fz * half_l).unwrap_or(Q::ZERO),
                ];
                let p_out = [
                    meters_to_q(base_x + fx * half_l).unwrap_or(Q::ZERO),
                    y_q,
                    meters_to_q(base_z + fz * half_l).unwrap_or(Q::ZERO),
                ];
                pts.push(p_in);
                pts.push(p_out);
            }
            pts.push(goal_q);

            // Recompute exact monotonic elevations along the switchback (flat on turn landings!).
            let pts = apply_switchback_elevation_profile(&pts);

            // Reject any candidate intruding into a protected volume.
            let intrudes = pts.windows(2).any(|w| {
                segment_intrudes_protected_volumes(w[0], w[1], half_width_m, &plan.protected_volumes)
            });
            if intrudes {
                continue;
            }

            let actual_len = polyline_horizontal_length_m(&pts);
            let climb_len: f64 = pts
                .windows(2)
                .enumerate()
                .filter(|(idx, _)| idx % 2 == 0)
                .map(|(_, w)| horizontal_dist_m(w[0], w[1]))
                .sum();
            if actual_len + 0.1 < required_horiz_m || climb_len + 0.1 < required_horiz_m {
                continue;
            }

            // Score candidate by earthwork cut/fill + sightline clearance + compactness.
            let mut score = actual_len;
            for w in pts.windows(2) {
                let mx = 0.5 * (w[0][0].to_meters() + w[1][0].to_meters());
                let my = 0.5 * (w[0][1].to_meters() + w[1][1].to_meters());
                let mz = 0.5 * (w[0][2].to_meters() + w[1][2].to_meters());
                let sample = field.sample_macro(mx, mz);
                score += (my - sample.elevation).abs() * 0.8 + f64::from(sample.cliff_mask) * 4.0;
                for corr in &plan.view_corridors {
                    if let Some(h_clear) = view_corridor_clear_height_m(corr, mx, mz) {
                        let excess = (my + STREET_SIGHTLINE_ENVELOPE_M) - h_clear;
                        if excess > 0.0 {
                            score += excess * 25.0;
                        }
                    }
                }
            }

            let better = best_candidate
                .as_ref()
                .map(|(best_s, _)| score < *best_s)
                .unwrap_or(true);
            if better {
                best_candidate = Some((score, pts));
            }
        }
    }

    if let Some((_, best_pts)) = best_candidate {
        return best_pts;
    }

    // Last-resort guaranteed-length 3-leg switchback (even under extreme tight constraints).
    let amp = ((target_len * 0.5).max(8.0)).min(80.0);
    let y1 = quantize_step(
        meters_to_q(sy + (gy - sy) * (1.0 / 3.0)).unwrap_or(Q::ZERO),
        PARCEL_QUANT_STEP_Q,
    )
    .unwrap_or(Q::ZERO);
    let y2 = quantize_step(
        meters_to_q(sy + (gy - sy) * (2.0 / 3.0)).unwrap_or(Q::ZERO),
        PARCEL_QUANT_STEP_Q,
    )
    .unwrap_or(Q::ZERO);
    let p1 = [
        meters_to_q(sx + dx / 3.0 + px * amp).unwrap_or(Q::ZERO),
        y1,
        meters_to_q(sz + dz / 3.0 + pz * amp).unwrap_or(Q::ZERO),
    ];
    let p2 = [
        meters_to_q(sx + 2.0 * dx / 3.0 - px * amp).unwrap_or(Q::ZERO),
        y2,
        meters_to_q(sz + 2.0 * dz / 3.0 - pz * amp).unwrap_or(Q::ZERO),
    ];
    apply_continuous_grade_profile(&[start_q, p1, p2, goal_q])
}

// ---------------------------------------------------------------------------
// Elevation Profile Shapers (Continuous, SteepStreet Landings, Stair Flights)
// ---------------------------------------------------------------------------

fn apply_continuous_grade_profile(pts: &[[Q; 3]]) -> Vec<[Q; 3]> {
    if pts.len() <= 2 {
        return pts.to_vec();
    }
    let total = polyline_horizontal_length_m(pts);
    if total <= 1e-9 {
        return pts.to_vec();
    }
    let y0 = pts[0][1].to_meters();
    let y1 = pts[pts.len() - 1][1].to_meters();
    let mut out = Vec::with_capacity(pts.len());
    out.push(pts[0]);

    let mut acc = 0.0;
    for i in 1..(pts.len() - 1) {
        acc += horizontal_dist_m(pts[i - 1], pts[i]);
        let t = (acc / total).clamp(0.0, 1.0);
        let y_q = meters_to_q(y0 + (y1 - y0) * t).unwrap_or(pts[i][1]);
        out.push([pts[i][0], y_q, pts[i][2]]);
    }
    out.push(pts[pts.len() - 1]);
    out
}

fn apply_switchback_elevation_profile(pts: &[[Q; 3]]) -> Vec<[Q; 3]> {
    if pts.len() <= 2 {
        return pts.to_vec();
    }
    // Even-index pairs (0->1, 2->3, ...) are climbing legs; odd pairs (1->2, 3->4, ...) are flat
    // turn landings of constant elevation!
    let mut climb_len = 0.0_f64;
    for (idx, w) in pts.windows(2).enumerate() {
        if idx % 2 == 0 {
            climb_len += horizontal_dist_m(w[0], w[1]);
        }
    }
    if climb_len <= 1e-9 {
        return apply_continuous_grade_profile(pts);
    }

    let y0 = pts[0][1].to_meters();
    let y1 = pts[pts.len() - 1][1].to_meters();
    let mut out = Vec::with_capacity(pts.len());
    out.push(pts[0]);

    let mut acc_climb = 0.0_f64;
    for i in 1..(pts.len() - 1) {
        let seg_idx = i - 1;
        if seg_idx % 2 == 0 {
            acc_climb += horizontal_dist_m(pts[i - 1], pts[i]);
        }
        let t = (acc_climb / climb_len).clamp(0.0, 1.0);
        let y_q = meters_to_q(y0 + (y1 - y0) * t).unwrap_or(pts[i][1]);
        out.push([pts[i][0], y_q, pts[i][2]]);
    }
    out.push(pts[pts.len() - 1]);
    out
}

/// Insert gentle rest landings along a `SteepStreet` (`8% < g <= 15%`) without ever allowing
/// any ramped sub-segment to exceed `max_grade`.
fn apply_steep_street_profile(pts: &[[Q; 3]], max_grade: f64) -> Vec<[Q; 3]> {
    let base = apply_continuous_grade_profile(pts);
    let total_len = polyline_horizontal_length_m(&base);
    if total_len < 12.0 {
        return base;
    }
    let y0 = base[0][1].to_meters();
    let y1 = base[base.len() - 1][1].to_meters();
    let dy = (y1 - y0).abs();
    let landings_by_rise = (dy / STEEP_REST_INTERVAL_RISE_M).floor() as usize;
    let landings_by_run = (total_len / STEEP_REST_INTERVAL_RUN_M).floor() as usize;
    let n_landings = landings_by_rise.max(landings_by_run);
    if n_landings == 0 {
        return base;
    }
    // Check if inserting 2.0 m flat landings keeps remaining ramp segments strictly <= max_grade.
    let landing_len = STAIR_LANDING_MIN_Q.to_meters();
    let total_landing_len = (n_landings as f64) * landing_len;
    let remaining_ramp_len = total_len - total_landing_len;
    if remaining_ramp_len <= 1.0 || (dy / remaining_ramp_len) > max_grade - 0.002 {
        return base;
    }

    let n_ramps = n_landings + 1;
    let ramp_len = remaining_ramp_len / (n_ramps as f64);
    let ramp_dy = (y1 - y0) / (n_ramps as f64);

    // Build piecewise-linear elevation function y(s) with flat rest landings.
    let eval_y = |s: f64| -> f64 {
        let mut cursor = 0.0;
        let mut cur_y = y0;
        for r in 0..n_ramps {
            if s <= cursor + ramp_len + 1e-9 || r == n_ramps - 1 {
                let local_t = ((s - cursor) / ramp_len).clamp(0.0, 1.0);
                return cur_y + ramp_dy * local_t;
            }
            cursor += ramp_len;
            cur_y += ramp_dy;
            if s <= cursor + landing_len + 1e-9 {
                return cur_y;
            }
            cursor += landing_len;
        }
        y1
    };

    // Merge original path vertices with rest-landing breakpoints along arc length `s`.
    let mut break_s: Vec<f64> = Vec::new();
    let mut s_acc = 0.0;
    break_s.push(0.0);
    for w in base.windows(2) {
        s_acc += horizontal_dist_m(w[0], w[1]);
        break_s.push(s_acc);
    }
    let mut cur = 0.0;
    for _ in 0..n_landings {
        cur += ramp_len;
        break_s.push(cur);
        cur += landing_len;
        break_s.push(cur);
    }
    break_s.sort_by(|a, b| a.total_cmp(b));
    break_s.dedup_by(|a, b| (*a - *b).abs() < 0.05);

    let mut out = Vec::with_capacity(break_s.len());
    for (idx, &s) in break_s.iter().enumerate() {
        if idx == 0 {
            out.push(base[0]);
        } else if idx + 1 == break_s.len() {
            out.push(base[base.len() - 1]);
        } else {
            let (wx, wz) = sample_polyline_xz_at_s(&base, s);
            let y_q = meters_to_q(eval_y(s)).unwrap_or(Q::ZERO);
            out.push([
                meters_to_q(wx).unwrap_or(Q::ZERO),
                y_q,
                meters_to_q(wz).unwrap_or(Q::ZERO),
            ]);
        }
    }
    out
}

/// Apply the exact stepped flight + flat landing vertical profile to a `StairStreet` polyline.
fn apply_stair_flight_profile(
    pts: &[[Q; 3]],
    flights: &[StairFlightSpec],
    ascending: bool,
) -> Vec<[Q; 3]> {
    if pts.len() < 2 || flights.is_empty() {
        return apply_continuous_grade_profile(pts);
    }
    let total_len = polyline_horizontal_length_m(pts);
    if total_len <= 1e-9 {
        return pts.to_vec();
    }
    let flights_total_run: f64 = flights.iter().map(|f| f.total_run_q().to_meters()).sum();
    let run_scale = if flights_total_run > 1e-9 {
        total_len / flights_total_run
    } else {
        1.0
    };
    let sign = if ascending { 1.0 } else { -1.0 };
    let y0 = pts[0][1].to_meters();
    let y1 = pts[pts.len() - 1][1].to_meters();

    // Build `(s_start, s_top, s_end, y_start, y_top)` table for each flight.
    let mut spans: Vec<(f64, f64, f64, f64, f64)> = Vec::with_capacity(flights.len());
    let mut s_cur = 0.0;
    let mut y_cur = y0;
    for f in flights {
        let tread_run = (f64::from(f.riser_count) * f.tread_q.to_meters()) * run_scale;
        let land_run = f.landing_depth_q.to_meters() * run_scale;
        let rise_m = f.total_rise_q().to_meters() * sign;
        let s_top = s_cur + tread_run;
        let s_end = s_top + land_run;
        let y_top = y_cur + rise_m;
        spans.push((s_cur, s_top, s_end, y_cur, y_top));
        s_cur = s_end;
        y_cur = y_top;
    }

    let eval_y = |s: f64| -> f64 {
        for &(sa, st, se, ya, yt) in &spans {
            if s <= st + 1e-9 {
                let frac = if (st - sa) > 1e-9 {
                    ((s - sa) / (st - sa)).clamp(0.0, 1.0)
                } else {
                    1.0
                };
                return ya + (yt - ya) * frac;
            }
            if s <= se + 1e-9 {
                return yt;
            }
        }
        y1
    };

    let mut break_s: Vec<f64> = Vec::new();
    let mut s_acc = 0.0;
    break_s.push(0.0);
    for w in pts.windows(2) {
        s_acc += horizontal_dist_m(w[0], w[1]);
        break_s.push(s_acc);
    }
    for &(_, st, se, _, _) in &spans {
        if st > 0.05 && st < total_len - 0.05 {
            break_s.push(st);
        }
        if se > 0.05 && se < total_len - 0.05 {
            break_s.push(se);
        }
    }
    break_s.sort_by(|a, b| a.total_cmp(b));
    break_s.dedup_by(|a, b| (*a - *b).abs() < 0.05);

    let mut out = Vec::with_capacity(break_s.len());
    for (idx, &s) in break_s.iter().enumerate() {
        if idx == 0 {
            out.push(pts[0]);
        } else if idx + 1 == break_s.len() {
            out.push(pts[pts.len() - 1]);
        } else {
            let (wx, wz) = sample_polyline_xz_at_s(pts, s);
            let y_q = meters_to_q(eval_y(s)).unwrap_or(Q::ZERO);
            out.push([
                meters_to_q(wx).unwrap_or(Q::ZERO),
                y_q,
                meters_to_q(wz).unwrap_or(Q::ZERO),
            ]);
        }
    }
    out
}

// ---------------------------------------------------------------------------
// Multi-Layer Clearance Reconciliation & Geometry Helpers
// ---------------------------------------------------------------------------

fn reconcile_multilayer_clearances(edges: &mut [StreetEdge]) {
    let n = edges.len();
    let mut min_clear_override: Vec<Q> = edges.iter().map(|e| e.clearance_above_q).collect();

    for i in 0..n {
        for j in (i + 1)..n {
            if edges[i].layer == edges[j].layer {
                continue;
            }
            // Edges sharing a junction/abutment node connect end-to-end rather than crossing
            // as an overhead overpass deck above an underpass.
            let shares_node = edges[i].from_node == edges[j].from_node
                || edges[i].from_node == edges[j].to_node
                || edges[i].to_node == edges[j].from_node
                || edges[i].to_node == edges[j].to_node;
            if shares_node {
                continue;
            }
            if let Some((_, yi_q, yj_q)) =
                find_polyline_xz_crossing(&edges[i].waypoints_q, &edges[j].waypoints_q)
            {
                let (under_idx, under_y_q, over_y_q) = if yi_q <= yj_q {
                    (i, yi_q, yj_q)
                } else {
                    (j, yj_q, yi_q)
                };
                let soffit_q = Q(over_y_q.0.saturating_sub(BRIDGE_DECK_THICKNESS_Q.0));
                let clear_q = Q(soffit_q.0.saturating_sub(under_y_q.0).max(0));
                if clear_q < min_clear_override[under_idx] {
                    min_clear_override[under_idx] = clear_q;
                }
            }
        }
    }

    for (idx, edge) in edges.iter_mut().enumerate() {
        edge.clearance_above_q = min_clear_override[idx];
        if edge.clearance_above_q < MIN_PEDESTRIAN_CLEARANCE_Q {
            edge.allows_pedestrian = false;
        }
        if edge.clearance_above_q < CART_MIN_CLEARANCE_Q {
            edge.allows_cart = false;
        }
    }
}

fn find_polyline_xz_crossing(a: &[[Q; 3]], b: &[[Q; 3]]) -> Option<([f64; 2], Q, Q)> {
    for wa in a.windows(2) {
        let a1 = [wa[0][0].to_meters(), wa[0][2].to_meters()];
        let a2 = [wa[1][0].to_meters(), wa[1][2].to_meters()];
        for wb in b.windows(2) {
            let b1 = [wb[0][0].to_meters(), wb[0][2].to_meters()];
            let b2 = [wb[1][0].to_meters(), wb[1][2].to_meters()];
            if let Some((t_a, t_b, pt)) = segment_intersection_2d_params(a1, a2, b1, b2) {
                let ya = wa[0][1].to_meters()
                    + (wa[1][1].to_meters() - wa[0][1].to_meters()) * t_a;
                let yb = wb[0][1].to_meters()
                    + (wb[1][1].to_meters() - wb[0][1].to_meters()) * t_b;
                return Some((
                    pt,
                    meters_to_q(ya).unwrap_or(Q::ZERO),
                    meters_to_q(yb).unwrap_or(Q::ZERO),
                ));
            }
        }
    }
    None
}

fn segment_intersection_2d_params(
    a1: [f64; 2],
    a2: [f64; 2],
    b1: [f64; 2],
    b2: [f64; 2],
) -> Option<(f64, f64, [f64; 2])> {
    let r = [a2[0] - a1[0], a2[1] - a1[1]];
    let s = [b2[0] - b1[0], b2[1] - b1[1]];
    let denom = r[0] * s[1] - r[1] * s[0];
    let qp = [b1[0] - a1[0], b1[1] - a1[1]];

    if denom.abs() > 1e-9 {
        let t = (qp[0] * s[1] - qp[1] * s[0]) / denom;
        let u = (qp[0] * r[1] - qp[1] * r[0]) / denom;
        if (-1e-7..=1.0 + 1e-7).contains(&t) && (-1e-7..=1.0 + 1e-7).contains(&u) {
            let tc = t.clamp(0.0, 1.0);
            let uc = u.clamp(0.0, 1.0);
            return Some((tc, uc, [a1[0] + tc * r[0], a1[1] + tc * r[1]]));
        }
        return None;
    }

    // Parallel / collinear overlap check (e.g., stacked bridge directly above a parallel road).
    let cross = qp[0] * r[1] - qp[1] * r[0];
    if cross.abs() > 1e-4 {
        return None;
    }
    let r_len_sq = r[0] * r[0] + r[1] * r[1];
    if r_len_sq <= 1e-9 {
        return None;
    }
    let t0 = (qp[0] * r[0] + qp[1] * r[1]) / r_len_sq;
    let t1 = ((b2[0] - a1[0]) * r[0] + (b2[1] - a1[1]) * r[1]) / r_len_sq;
    let lo = t0.min(t1).max(0.0);
    let hi = t0.max(t1).min(1.0);
    if lo <= hi + 1e-7 {
        let tm = 0.5 * (lo + hi);
        let pt = [a1[0] + tm * r[0], a1[1] + tm * r[1]];
        let s_len_sq = s[0] * s[0] + s[1] * s[1];
        let um = if s_len_sq > 1e-9 {
            (((pt[0] - b1[0]) * s[0] + (pt[1] - b1[1]) * s[1]) / s_len_sq).clamp(0.0, 1.0)
        } else {
            0.5
        };
        return Some((tm, um, pt));
    }
    None
}

fn horizontal_dist_m(a: [Q; 3], b: [Q; 3]) -> f64 {
    let dx = q_to_meters(b[0]) - q_to_meters(a[0]);
    let dz = q_to_meters(b[2]) - q_to_meters(a[2]);
    (dx * dx + dz * dz).sqrt()
}

fn polyline_horizontal_length_m(pts: &[[Q; 3]]) -> f64 {
    pts.windows(2).map(|w| horizontal_dist_m(w[0], w[1])).sum()
}

fn sample_polyline_xyz_at_s(pts: &[[Q; 3]], target_s: f64) -> (f64, f64, f64) {
    let mut acc = 0.0;
    for w in pts.windows(2) {
        let seg = horizontal_dist_m(w[0], w[1]);
        if acc + seg >= target_s - 1e-9 && seg > 1e-9 {
            let t = ((target_s - acc) / seg).clamp(0.0, 1.0);
            let x = w[0][0].to_meters() + (w[1][0].to_meters() - w[0][0].to_meters()) * t;
            let y = w[0][1].to_meters() + (w[1][1].to_meters() - w[0][1].to_meters()) * t;
            let z = w[0][2].to_meters() + (w[1][2].to_meters() - w[0][2].to_meters()) * t;
            return (x, y, z);
        }
        acc += seg;
    }
    let last = pts[pts.len() - 1];
    (last[0].to_meters(), last[1].to_meters(), last[2].to_meters())
}

fn max_segment_grade(waypoints_q: &[[Q; 3]]) -> f64 {
    let mut max_g = 0.0_f64;
    for w in waypoints_q.windows(2) {
        let horiz = horizontal_dist_m(w[0], w[1]);
        let dy = (w[1][1].to_meters() - w[0][1].to_meters()).abs();
        if horiz > 1e-6 {
            let g = dy / horiz;
            if g > max_g {
                max_g = g;
            }
        }
    }
    max_g
}

fn segment_encroaches_view_corridors(
    a_q: [Q; 3],
    b_q: [Q; 3],
    corridors: &[ViewCorridorSpec],
) -> bool {
    if corridors.is_empty() {
        return false;
    }
    let horiz = horizontal_dist_m(a_q, b_q);
    let steps = (horiz / 2.0).ceil().max(1.0) as usize;
    let ax = a_q[0].to_meters();
    let ay = a_q[1].to_meters();
    let az = a_q[2].to_meters();
    let bx = b_q[0].to_meters();
    let by = b_q[1].to_meters();
    let bz = b_q[2].to_meters();
    for s in 0..=steps {
        let t = (s as f64) / (steps as f64);
        let x = ax + (bx - ax) * t;
        let y = ay + (by - ay) * t;
        let z = az + (bz - az) * t;
        for corr in corridors {
            if let Some(h_clear) = view_corridor_clear_height_m(corr, x, z) {
                if y + STREET_SIGHTLINE_ENVELOPE_M > h_clear {
                    return true;
                }
            }
        }
    }
    false
}

fn sample_polyline_xz_at_s(pts: &[[Q; 3]], target_s: f64) -> (f64, f64) {
    let mut acc = 0.0;
    for w in pts.windows(2) {
        let seg = horizontal_dist_m(w[0], w[1]);
        if acc + seg >= target_s - 1e-9 && seg > 1e-9 {
            let t = ((target_s - acc) / seg).clamp(0.0, 1.0);
            let x = w[0][0].to_meters() + (w[1][0].to_meters() - w[0][0].to_meters()) * t;
            let z = w[0][2].to_meters() + (w[1][2].to_meters() - w[0][2].to_meters()) * t;
            return (x, z);
        }
        acc += seg;
    }
    let last = pts[pts.len() - 1];
    (last[0].to_meters(), last[2].to_meters())
}

fn waypoints_have_walkable_steps(waypoints_q: &[[Q; 3]]) -> bool {
    for w in waypoints_q.windows(2) {
        let horiz = horizontal_dist_m(w[0], w[1]);
        let dy_q = Q(w[1][1].0.abs_diff(w[0][1].0) as i64);
        if horiz < 1e-3 && dy_q > AVATAR_MAX_STEP_Q {
            return false;
        }
    }
    true
}

fn waypoints_within_max_grade(waypoints_q: &[[Q; 3]], max_grade: f64) -> bool {
    for w in waypoints_q.windows(2) {
        let horiz = horizontal_dist_m(w[0], w[1]);
        let dy = (w[1][1].to_meters() - w[0][1].to_meters()).abs();
        if horiz < 1e-3 {
            if dy > 1e-3 {
                return false;
            }
            continue;
        }
        if dy / horiz > max_grade {
            return false;
        }
    }
    true
}

fn edge_traversal_cost(edge: &StreetEdge, forward: bool, mode: TravelMode) -> f64 {
    let signed_dy = if forward {
        edge.elevation_delta_m
    } else {
        -edge.elevation_delta_m
    };
    let climb = signed_dy.max(0.0);
    let descent = (-signed_dy).max(0.0);
    let base = edge.horizontal_length_m.max(0.01);
    match mode {
        TravelMode::Pedestrian => {
            let stair_overhead = if edge.kind == StreetKind::StairStreet {
                1.08
            } else {
                1.0
            };
            base * stair_overhead + climb * 1.8 + descent * 0.4
        }
        TravelMode::Cart => base + climb * 3.5 + descent * 0.8,
        TravelMode::Accessible => base + climb * 4.5 + descent * 1.0,
        TravelMode::Boat => base,
    }
}

fn compute_street_node_span_id(id: &str, pos_q: [Q; 3], layer: i8, tier: u8) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    let mix = |acc: &mut u64, bytes: &[u8]| {
        for &b in bytes {
            *acc ^= u64::from(b);
            *acc = acc.wrapping_mul(0x0000_0100_0000_01b3);
        }
    };
    mix(&mut h, b"SEED_STREET_NODE_V5");
    mix(&mut h, id.as_bytes());
    mix(&mut h, &pos_q[0].0.to_le_bytes());
    mix(&mut h, &pos_q[1].0.to_le_bytes());
    mix(&mut h, &pos_q[2].0.to_le_bytes());
    mix(&mut h, &[layer as u8, tier]);
    h
}

#[inline]
fn street_kind_code(kind: StreetKind) -> u8 {
    match kind {
        StreetKind::MainAxis => 0,
        StreetKind::NormalStreet => 1,
        StreetKind::SteepStreet => 2,
        StreetKind::StairStreet => 3,
        StreetKind::SwitchbackBridge => 4,
    }
}

#[inline]
fn to_micro(val: f64) -> u64 {
    if !val.is_finite() || val <= 0.0 {
        0
    } else {
        (val * 1_000.0).round().min(u64::MAX as f64) as u64
    }
}
