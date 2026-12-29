//! v0.6.0 Harbor Waterfront, Non-Constant Bathymetry, Quay/Pier/Bridge-Approach,
//! Boat-Launch Steps & Hydraulic Connectivity Spatial Solver (`WP-060-M`).
//!
//! Declared as `pub mod waterfront` inside `seed_core::relief::streets` so zero edits to
//! `relief/mod.rs` are required during Wave 2 parallel execution.
//!
//! Responsibilities:
//! - `solve_waterfront(spec, shoreline, streets)`:
//!   - Builds a deterministic, non-constant 2D harbor bathymetry & surface velocity grid
//!     (shallow near shorelines/beaches/boat-launch toes, dredged berth pockets beside quays
//!     and stone piers, deepest navigable water along the main shipping channel toward Sea Gate
//!     `L01`, and physically directed inflow currents from West Gorge / `L08` tailrace and `L05`
//!     harbor canal).
//!   - Solves harbor quays, projecting stone piers with mooring berths, multi-arch bridge spans
//!     and carriage approaches (`L05` Grand Harbor Three-Arch Bridge `>= 8.5 m` nav clearance),
//!     and quay-to-waterline boat-launch steps with exact contract-validated `StairFlightSpec`s.
//!   - Audits 100% hydraulic, mooring, and fluid port preservation (ensuring zero street
//!     intrusion into `Hydro-Mill L08` flumes/sluices/waterwheel sweeps and unbroken hydraulic
//!     connectivity across all registered ports).
//! - `solve_capital_waterfront(composition, plan, field)`:
//!   - Solves the full Harbor -> Bridge `L05` -> Market -> Hydro-Mill `L08` -> Guild `H3` ->
//!     Inner City `L15` -> Acropolis `L17/L18/L20` climbing street network (`6..=10` switchback
//!     climbing streets, `5..=8 m` market lanes, preserved `14 m` ceremonial main axis, carriage
//!     grade strictly `<= 15%`, staircase landings on steeper pedestrian climbs) together with
//!     the harbor waterfront domain.

use std::collections::{BTreeMap, BTreeSet, VecDeque};

use serde::{Deserialize, Serialize};

use super::{
    BRIDGE_DECK_THICKNESS_Q, CART_MAX_GRADE, ClimbingStreetNetworkAudit, TravelMode,
    audit_climbing_street_network, build_stair_flights, composition_corridors_to_v05, find_route,
    segment_intrudes_protected_volumes, solve_v06_corridor_streets, spatial_lookup_node,
    validate_street_graph,
};
use crate::relief::composition_spec::{
    CompositionSpec, DepthProfileSample, QuaySpec, WaterReflectionFoamSpec, WaterfrontBridgeSpec,
    WaterfrontDomainSpec,
};
use crate::relief::site_contract::{
    BearingProbe, BearingSourceKind, BoundsXZ, PointQ, SiteError, SiteRevision, SiteSurface,
    SurfaceLayer, V07_MAX_BEARING_GAP_Q, V07_SITE_CONTRACT_SCHEMA_VERSION, point_in_polygon_q,
    query_verified_bearing, stable_owner_id, validate_polygon_q,
};
use crate::relief::types::{
    BoundaryMode, HARBOR_BRIDGE_NAV_CLEAR_Q, LithologyId, MacroField, MacroSample,
    ProtectedVolume, Q, ReliefError, RoadGraphPlan, STAIR_RISER_Q, Sha256, StairFlightSpec,
    StreetEdge, StreetGraph, digest_to_hex, meters_to_q, point_in_polygon_xz,
    point_to_segment_distance_2d, polygon_signed_area_xz, q_to_meters, validate_polygon_xz,
};

// ---------------------------------------------------------------------------
// Authoritative v0.6.0 Waterfront Constants
// ---------------------------------------------------------------------------

/// Schema version for `godot/data/capital_waterfront_v06.json`.
pub const V06_WATERFRONT_SCHEMA_VERSION: u32 = 1;

/// Generator version for v0.6.0 waterfront & climbing street spatial plans.
pub const V06_WATERFRONT_GENERATOR_VERSION: u32 = 6;

/// Default horizontal cell size (meters) for the 2D harbor bathymetry & velocity grid.
pub const DEFAULT_BATHYMETRY_CELL_SIZE_M: f64 = 8.0;

/// Minimum required harbor bridge navigable clearance (`8.5 m`).
pub const MIN_HARBOR_BRIDGE_NAV_CLEAR_M: f64 = 8.5;

/// Minimum seabed depth standard deviation (meters) proving a non-constant bathymetry field.
pub const MIN_BATHYMETRY_STDDEV_M: f32 = 0.25;

/// Minimum depth range (max - min, meters) across wet harbor cells proving non-constant depth.
pub const MIN_BATHYMETRY_RANGE_M: f32 = 2.5;

/// Maximum horizontal distance (meters) from a quay/pier/step anchor to its nearest street node.
const MAX_WATERFRONT_STREET_SNAP_M: f64 = 48.0;

// ---------------------------------------------------------------------------
// Input Data Contracts (`godot/data/capital_waterfront_v06.json`)
// ---------------------------------------------------------------------------

/// River or canal freshwater inflow discharging into the harbor basin.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RiverInflowSpec {
    pub id: String,
    #[serde(rename = "positionXZ")]
    pub position_xz: [f64; 2],
    #[serde(rename = "flowDirectionXZ")]
    pub flow_direction_xz: [f64; 2],
    pub channel_width_m: f64,
    pub flow_speed_mps: f64,
    pub scour_depth_m: f64,
}

/// Shallow sandy/cobble coastal beach or shoal zone creating gentle nearshore bathymetry.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ShallowBeachZone {
    pub id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub target_seabed_y_m: f64,
    pub transition_width_m: f64,
}

/// Mooring berth slot anchored along a stone pier or harbor quay face.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct MooringSlotSpec {
    pub id: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub heading_deg: f64,
    pub required_depth_m: f64,
    pub max_vessel_length_m: f64,
}

/// Masonry or timber-stone pier projecting from a harbor quay into navigable water.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StonePierSpec {
    pub id: String,
    pub quay_id: String,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub deck_y_m: f64,
    pub target_berth_depth_m: f64,
    pub connected_street_node_id: String,
    pub mooring_slots: Vec<MooringSlotSpec>,
    pub asset_ids: Vec<String>,
}

/// Stepped stone boat-launch stairs / slipway descending from quay deck to waterline.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BoatLaunchStepSpec {
    pub id: String,
    pub quay_id: String,
    #[serde(rename = "fromXYZ")]
    pub from_xyz: [f64; 3],
    #[serde(rename = "toXYZ")]
    pub to_xyz: [f64; 3],
    pub width_m: f64,
    pub submerged_toe_y_m: f64,
    pub connected_street_node_id: String,
    pub allows_small_craft_launch: bool,
    pub asset_id: String,
}

/// Bridge abutment and approach wiring tying a [`WaterfrontBridgeSpec`] into the street graph.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BridgeApproachSpec {
    pub id: String,
    pub bridge_id: String,
    #[serde(default)]
    pub landmark_id: Option<String>,
    pub south_street_node_id: String,
    pub north_street_node_id: String,
    pub street_edge_id: String,
    pub approach_grade_limit: f64,
    pub min_under_bridge_depth_m: f64,
}

/// Semantic category of a registered hydraulic, mooring, or fluid infrastructure port.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HydraulicPortKind {
    MooringBerth,
    MillFlume,
    SluiceGate,
    HydroRotor,
    DrydockBasin,
    ShipLockChamber,
    BridgeScupper,
    AqueductDrop,
    ReservoirIntake,
    WellAquifer,
    SeaGateChannel,
    RiverOutlet,
}

/// Authoritative hydraulic, mooring, or fluid port entry verified for zero obstruction.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HydraulicPortSpec {
    pub id: String,
    pub landmark_id: String,
    pub port_kind: HydraulicPortKind,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub clearance_radius_m: f64,
    #[serde(default)]
    pub min_water_depth_m: Option<f64>,
    #[serde(default)]
    pub upstream_port_id: Option<String>,
    #[serde(default)]
    pub downstream_port_id: Option<String>,
    #[serde(default)]
    pub protected_volume_id: Option<String>,
    pub requires_unobstructed_flow: bool,
}

/// Authoritative shoreline, bathymetry bounds, piers, launch steps, bridge approaches, and
/// hydraulic ports consumed by [`solve_waterfront`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ShorelineSpec {
    #[serde(rename = "polylineXZ")]
    pub polyline_xz: Vec<[f64; 2]>,
    #[serde(rename = "harborBoundsXZ")]
    pub harbor_bounds_xz: [f64; 4],
    pub bathymetry_cell_size_m: f64,
    pub sea_gate_channel_center_x_m: f64,
    pub main_channel_half_width_m: f64,
    pub main_channel_depth_m: f64,
    #[serde(default)]
    pub river_inflows: Vec<RiverInflowSpec>,
    #[serde(default)]
    pub shallow_beaches: Vec<ShallowBeachZone>,
    #[serde(default)]
    pub stone_piers: Vec<StonePierSpec>,
    #[serde(default)]
    pub boat_launch_steps: Vec<BoatLaunchStepSpec>,
    #[serde(default)]
    pub bridge_approaches: Vec<BridgeApproachSpec>,
    #[serde(default)]
    pub hydraulic_ports: Vec<HydraulicPortSpec>,
    #[serde(default)]
    pub protected_volumes: Vec<ProtectedVolume>,
    #[serde(default)]
    pub switchback_street_ids: Vec<String>,
    #[serde(default)]
    pub market_lane_ids: Vec<String>,
    #[serde(default)]
    pub ceremonial_axis_edge_ids: Vec<String>,
    #[serde(default)]
    pub corridor_milestones: Option<CorridorMilestoneIds>,
}

impl ShorelineSpec {
    /// Construct a self-contained [`ShorelineSpec`] directly from a [`WaterfrontDomainSpec`]
    /// when calling [`solve_waterfront`] without an external JSON plan.
    pub fn from_waterfront_domain(spec: &WaterfrontDomainSpec) -> Self {
        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;

        for p in &spec.shoreline_polyline_xz {
            min_x = min_x.min(p[0]);
            max_x = max_x.max(p[0]);
            min_z = min_z.min(p[1]);
            max_z = max_z.max(p[1]);
        }
        for q in &spec.quays {
            for p in &q.polygon_xz {
                min_x = min_x.min(p[0]);
                max_x = max_x.max(p[0]);
                min_z = min_z.min(p[1]);
                max_z = max_z.max(p[1]);
            }
        }
        for br in &spec.bridges {
            min_x = min_x.min(br.from_xyz[0]).min(br.to_xyz[0]);
            max_x = max_x.max(br.from_xyz[0]).max(br.to_xyz[0]);
            min_z = min_z.min(br.from_xyz[2]).min(br.to_xyz[2]);
            max_z = max_z.max(br.from_xyz[2]).max(br.to_xyz[2]);
        }
        if !min_x.is_finite() {
            min_x = -460.0;
            max_x = 460.0;
            min_z = -320.0;
            max_z = 40.0;
        } else {
            min_z = min_z.min(-320.0);
            max_z = max_z.max(24.0);
        }

        let max_profile_depth = spec
            .depth_profile
            .iter()
            .map(|s| (spec.reflection_foam.water_datum_y_m - s.seabed_y_m).max(0.0))
            .fold(4.5_f64, f64::max);

        Self {
            polyline_xz: spec.shoreline_polyline_xz.clone(),
            harbor_bounds_xz: [min_x, min_z, max_x, max_z],
            bathymetry_cell_size_m: DEFAULT_BATHYMETRY_CELL_SIZE_M,
            sea_gate_channel_center_x_m: 0.0,
            main_channel_half_width_m: 120.0,
            main_channel_depth_m: max_profile_depth,
            river_inflows: Vec::new(),
            shallow_beaches: Vec::new(),
            stone_piers: Vec::new(),
            boat_launch_steps: Vec::new(),
            bridge_approaches: Vec::new(),
            hydraulic_ports: Vec::new(),
            protected_volumes: Vec::new(),
            switchback_street_ids: Vec::new(),
            market_lane_ids: Vec::new(),
            ceremonial_axis_edge_ids: Vec::new(),
            corridor_milestones: None,
        }
    }

    /// Validate all shoreline geometry, bathymetry parameters, pier polygons, launch steps,
    /// and hydraulic port definitions.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.polyline_xz.len() < 2 {
            return Err(invalid_wf("shoreline polylineXZ requires >= 2 points"));
        }
        for p in &self.polyline_xz {
            if !p[0].is_finite() || !p[1].is_finite() {
                return Err(invalid_wf("shoreline polylineXZ contains non-finite coordinate"));
            }
        }
        let b = self.harbor_bounds_xz;
        if !b.iter().all(|v| v.is_finite()) || b[0] >= b[2] || b[1] >= b[3] {
            return Err(invalid_wf(
                "harborBoundsXZ must be finite [minX, minZ, maxX, maxZ] with min < max",
            ));
        }
        if !self.bathymetry_cell_size_m.is_finite()
            || !(1.0..=32.0).contains(&self.bathymetry_cell_size_m)
        {
            return Err(invalid_wf("bathymetryCellSizeM must be finite in [1.0, 32.0]"));
        }
        if !self.sea_gate_channel_center_x_m.is_finite()
            || !self.main_channel_half_width_m.is_finite()
            || self.main_channel_half_width_m <= 0.0
            || !self.main_channel_depth_m.is_finite()
            || self.main_channel_depth_m <= 0.5
        {
            return Err(invalid_wf("invalid main channel geometry parameters"));
        }

        let mut seen_inflows = BTreeSet::new();
        for inf in &self.river_inflows {
            if inf.id.trim().is_empty() {
                return Err(invalid_wf("riverInflow id cannot be empty"));
            }
            if !seen_inflows.insert(inf.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "riverInflow".to_string(),
                    id: inf.id.clone(),
                });
            }
            if !inf.position_xz.iter().all(|v| v.is_finite())
                || !inf.flow_direction_xz.iter().all(|v| v.is_finite())
                || !inf.channel_width_m.is_finite()
                || inf.channel_width_m <= 0.0
                || !inf.flow_speed_mps.is_finite()
                || inf.flow_speed_mps < 0.0
                || !inf.scour_depth_m.is_finite()
                || inf.scour_depth_m <= 0.0
            {
                return Err(invalid_wf(format!("riverInflow '{}' has invalid parameters", inf.id)));
            }
        }

        let mut seen_beaches = BTreeSet::new();
        for beach in &self.shallow_beaches {
            if beach.id.trim().is_empty() {
                return Err(invalid_wf("shallowBeach id cannot be empty"));
            }
            if !seen_beaches.insert(beach.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "shallowBeach".to_string(),
                    id: beach.id.clone(),
                });
            }
            validate_polygon_xz(&beach.id, &beach.polygon_xz)?;
            if !beach.target_seabed_y_m.is_finite()
                || !beach.transition_width_m.is_finite()
                || beach.transition_width_m <= 0.0
            {
                return Err(invalid_wf(format!(
                    "shallowBeach '{}' has invalid targetSeabedYM or transitionWidthM",
                    beach.id
                )));
            }
        }

        let mut seen_piers = BTreeSet::new();
        let mut seen_moorings = BTreeSet::new();
        for pier in &self.stone_piers {
            if pier.id.trim().is_empty() || pier.quay_id.trim().is_empty() {
                return Err(invalid_wf("stonePier requires non-empty id and quayId"));
            }
            if !seen_piers.insert(pier.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "stonePier".to_string(),
                    id: pier.id.clone(),
                });
            }
            validate_polygon_xz(&pier.id, &pier.polygon_xz)?;
            if !pier.deck_y_m.is_finite()
                || !pier.target_berth_depth_m.is_finite()
                || pier.target_berth_depth_m <= 0.0
            {
                return Err(invalid_wf(format!("stonePier '{}' has invalid deckYM/berthDepth", pier.id)));
            }
            for slot in &pier.mooring_slots {
                if slot.id.trim().is_empty() {
                    return Err(invalid_wf(format!("stonePier '{}' has empty mooringSlot id", pier.id)));
                }
                if !seen_moorings.insert(slot.id.as_str()) {
                    return Err(ReliefError::DuplicateId {
                        kind: "mooringSlot".to_string(),
                        id: slot.id.clone(),
                    });
                }
                if !slot.position_xyz.iter().all(|v| v.is_finite())
                    || !slot.heading_deg.is_finite()
                    || !slot.required_depth_m.is_finite()
                    || slot.required_depth_m <= 0.0
                    || !slot.max_vessel_length_m.is_finite()
                    || slot.max_vessel_length_m <= 0.0
                {
                    return Err(invalid_wf(format!(
                        "mooringSlot '{}' has invalid geometry",
                        slot.id
                    )));
                }
            }
        }

        let mut seen_steps = BTreeSet::new();
        for step in &self.boat_launch_steps {
            if step.id.trim().is_empty() || step.quay_id.trim().is_empty() {
                return Err(invalid_wf("boatLaunchStep requires non-empty id and quayId"));
            }
            if !seen_steps.insert(step.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "boatLaunchStep".to_string(),
                    id: step.id.clone(),
                });
            }
            if !step.from_xyz.iter().all(|v| v.is_finite())
                || !step.to_xyz.iter().all(|v| v.is_finite())
                || !step.width_m.is_finite()
                || step.width_m < 1.5
                || !step.submerged_toe_y_m.is_finite()
            {
                return Err(invalid_wf(format!(
                    "boatLaunchStep '{}' has invalid coordinates or widthM < 1.5",
                    step.id
                )));
            }
        }

        let mut seen_approaches = BTreeSet::new();
        for app in &self.bridge_approaches {
            if app.id.trim().is_empty() || app.bridge_id.trim().is_empty() {
                return Err(invalid_wf("bridgeApproach requires non-empty id and bridgeId"));
            }
            if !seen_approaches.insert(app.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "bridgeApproach".to_string(),
                    id: app.id.clone(),
                });
            }
            if !app.approach_grade_limit.is_finite()
                || !(0.01..=CART_MAX_GRADE + 1e-6).contains(&app.approach_grade_limit)
                || !app.min_under_bridge_depth_m.is_finite()
                || app.min_under_bridge_depth_m < 0.0
            {
                return Err(invalid_wf(format!(
                    "bridgeApproach '{}' has invalid grade limit or under-bridge depth",
                    app.id
                )));
            }
        }

        let mut seen_ports = BTreeSet::new();
        for port in &self.hydraulic_ports {
            if port.id.trim().is_empty() || port.landmark_id.trim().is_empty() {
                return Err(invalid_wf("hydraulicPort requires non-empty id and landmarkId"));
            }
            if !seen_ports.insert(port.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "hydraulicPort".to_string(),
                    id: port.id.clone(),
                });
            }
            if !port.position_xyz.iter().all(|v| v.is_finite())
                || !port.clearance_radius_m.is_finite()
                || port.clearance_radius_m < 0.0
            {
                return Err(invalid_wf(format!(
                    "hydraulicPort '{}' has invalid positionXYZ or clearanceRadiusM",
                    port.id
                )));
            }
            if let Some(d) = port.min_water_depth_m {
                if !d.is_finite() || d < 0.0 {
                    return Err(invalid_wf(format!(
                        "hydraulicPort '{}' minWaterDepthM must be finite >= 0",
                        port.id
                    )));
                }
            }
        }

        for vol in &self.protected_volumes {
            vol.validate()?;
        }

        Ok(())
    }
}

/// Authoritative milestone node IDs verifying continuous Harbor-to-Acropolis routing.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CorridorMilestoneIds {
    pub harbor_west_quay_node: String,
    pub harbor_east_quay_node: String,
    pub bridge_l05_node: String,
    pub market_plaza_node: String,
    pub hydromill_l08_node: String,
    pub guild_h3_node: String,
    pub guild_l13_node: String,
    pub inner_rampart_l15_node: String,
    pub acropolis_l17_node: String,
    pub acropolis_l18_node: String,
    pub keep_l20_node: String,
}

/// Authored v0.6 Harbor-to-Acropolis climbing corridor road graph & classification tags.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ClimbingCorridorPlan {
    pub road_graph: RoadGraphPlan,
    pub milestones: CorridorMilestoneIds,
    pub switchback_street_ids: Vec<String>,
    pub market_lane_ids: Vec<String>,
    pub ceremonial_axis_edge_ids: Vec<String>,
}

/// Optional v0.7 continuous shoreline seed portal entry stored in `capital_waterfront_v06.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterfrontSeedPortalV07Config {
    pub id: String,
    pub kind: WaterPortalKind,
    #[serde(rename = "positionXZ")]
    pub position_xz: [f64; 2],
    pub water_surface_y_m: f64,
    pub seed_radius_m: f64,
    #[serde(rename = "flowDirectionXZ")]
    pub flow_direction_xz: [f64; 2],
    pub flow_speed_mps: f64,
    pub channel_width_m: f64,
    #[serde(default)]
    pub sluice_controlled: bool,
    #[serde(default = "default_open_fraction_one")]
    pub sluice_open_fraction: f64,
}

fn default_open_fraction_one() -> f64 {
    1.0
}

/// Optional v0.7 seabed-seated seawall, breakwater, pier, or berth footing contract stored in
/// `capital_waterfront_v06.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterfrontStructureFootingV07Config {
    pub id: String,
    pub kind: WaterfrontStructureKind,
    #[serde(rename = "polygonXZ")]
    pub polygon_xz: Vec<[f64; 2]>,
    pub deck_y_m: f64,
    pub footing_base_y_m: f64,
    pub blocks_water_flow: bool,
    pub max_seating_gap_m: f64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub required_berth_depth_m: Option<f64>,
}

/// Backward-compatible v0.7 continuous coastline, connectivity, and adaptive meshing parameters
/// appended optionally to `godot/data/capital_waterfront_v06.json` (`WP-070-R`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WaterfrontContinuityV07Config {
    pub schema_version: u32,
    pub continuous_coastline_enabled: bool,
    pub replace_legacy_rectangular_planes: bool,
    #[serde(rename = "outerSeaExtentXZ")]
    pub outer_sea_extent_xz: [f64; 4],
    pub near_shore_refinement_band_m: f64,
    pub near_shore_cell_size_m: f64,
    pub mid_harbor_cell_size_m: f64,
    pub far_sea_cell_size_m: f64,
    pub wetness_band_width_m: f64,
    pub wetness_rise_m: f64,
    pub shore_foam_width_m: f64,
    pub min_water_depth_m: f64,
    pub require_hydro_connectivity: bool,
    pub enforce_sluice_zero_on_close: bool,
    #[serde(default)]
    pub seed_portals: Vec<WaterfrontSeedPortalV07Config>,
    #[serde(default)]
    pub seawall_breakwaters: Vec<WaterfrontStructureFootingV07Config>,
}

impl WaterfrontContinuityV07Config {
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.schema_version == 0 {
            return Err(invalid_wf("v07Continuity.schemaVersion must be >= 1"));
        }
        let b = self.outer_sea_extent_xz;
        if !b.iter().all(|v| v.is_finite()) || b[0] >= b[2] || b[1] >= b[3] {
            return Err(invalid_wf(
                "v07Continuity.outerSeaExtentXZ must be finite [minX, minZ, maxX, maxZ] with min < max",
            ));
        }
        for (name, val, min_v) in [
            ("nearShoreRefinementBandM", self.near_shore_refinement_band_m, 1.0),
            ("nearShoreCellSizeM", self.near_shore_cell_size_m, 0.25),
            ("midHarborCellSizeM", self.mid_harbor_cell_size_m, 1.0),
            ("farSeaCellSizeM", self.far_sea_cell_size_m, 2.0),
            ("wetnessBandWidthM", self.wetness_band_width_m, 0.1),
            ("wetnessRiseM", self.wetness_rise_m, 0.05),
            ("shoreFoamWidthM", self.shore_foam_width_m, 0.2),
            ("minWaterDepthM", self.min_water_depth_m, 0.001),
        ] {
            if !val.is_finite() || val < min_v {
                return Err(invalid_wf(format!(
                    "v07Continuity.{name} must be finite >= {min_v}"
                )));
            }
        }
        if self.near_shore_cell_size_m > self.mid_harbor_cell_size_m
            || self.mid_harbor_cell_size_m > self.far_sea_cell_size_m
        {
            return Err(invalid_wf(
                "v07Continuity cell sizes must be monotonic: nearShore <= midHarbor <= farSea",
            ));
        }
        let mut seen_portals = BTreeSet::new();
        for p in &self.seed_portals {
            if p.id.trim().is_empty() {
                return Err(invalid_wf("v07Continuity seedPortal id cannot be empty"));
            }
            if !seen_portals.insert(p.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "v07SeedPortal".to_string(),
                    id: p.id.clone(),
                });
            }
            if !p.position_xz.iter().all(|v| v.is_finite())
                || !p.water_surface_y_m.is_finite()
                || !p.seed_radius_m.is_finite()
                || p.seed_radius_m <= 0.0
                || !p.flow_direction_xz.iter().all(|v| v.is_finite())
                || !p.flow_speed_mps.is_finite()
                || p.flow_speed_mps < 0.0
                || !p.channel_width_m.is_finite()
                || p.channel_width_m <= 0.0
                || !p.sluice_open_fraction.is_finite()
                || !(0.0..=1.0).contains(&p.sluice_open_fraction)
            {
                return Err(invalid_wf(format!(
                    "v07Continuity seedPortal '{}' has invalid numeric parameters",
                    p.id
                )));
            }
        }
        let mut seen_structs = BTreeSet::new();
        for st in &self.seawall_breakwaters {
            if st.id.trim().is_empty() {
                return Err(invalid_wf("v07Continuity seawallBreakwater id cannot be empty"));
            }
            if !seen_structs.insert(st.id.as_str()) {
                return Err(ReliefError::DuplicateId {
                    kind: "v07WaterfrontStructure".to_string(),
                    id: st.id.clone(),
                });
            }
            validate_polygon_xz(&st.id, &st.polygon_xz)?;
            if !st.deck_y_m.is_finite()
                || !st.footing_base_y_m.is_finite()
                || st.footing_base_y_m > st.deck_y_m
                || !st.max_seating_gap_m.is_finite()
                || st.max_seating_gap_m < 0.0
                || st.max_seating_gap_m > 0.025 + 1e-6
            {
                return Err(invalid_wf(format!(
                    "v07Continuity structure '{}' has invalid deck/footing/seating parameters",
                    st.id
                )));
            }
            if let Some(d) = st.required_berth_depth_m {
                if !d.is_finite() || d < 0.0 {
                    return Err(invalid_wf(format!(
                        "v07Continuity structure '{}' requiredBerthDepthM must be finite >= 0",
                        st.id
                    )));
                }
            }
        }
        Ok(())
    }
}

/// Top-level authoritative v0.6 waterfront & climbing street plan
/// (`godot/data/capital_waterfront_v06.json`), optionally carrying v0.7 continuous shoreline
/// and connectivity parameters (`v07Continuity`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CapitalWaterfrontPlanV06 {
    pub schema_version: u32,
    pub generator_version: u32,
    pub coordinate_space: String,
    pub region_id: String,
    pub waterfront_id: String,
    pub shoreline: ShorelineSpec,
    pub climbing_corridor: ClimbingCorridorPlan,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub v07_continuity: Option<WaterfrontContinuityV07Config>,
}

impl CapitalWaterfrontPlanV06 {
    /// Strictly parse and validate a `capital_waterfront_v06.json` document.
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let plan: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        plan.validate()?;
        Ok(plan)
    }

    /// Serialize this plan to compact deterministic JSON.
    pub fn to_json_string(&self) -> Result<String, ReliefError> {
        serde_json::to_string(self).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })
    }

    /// Build a [`ShorelineSpec`] carrying both waterfront shoreline geometry and the corridor's
    /// street classification tags & milestones for [`solve_waterfront`].
    pub fn to_shoreline_spec(&self) -> ShorelineSpec {
        let mut s = self.shoreline.clone();
        s.switchback_street_ids = self.climbing_corridor.switchback_street_ids.clone();
        s.market_lane_ids = self.climbing_corridor.market_lane_ids.clone();
        s.ceremonial_axis_edge_ids = self.climbing_corridor.ceremonial_axis_edge_ids.clone();
        s.corridor_milestones = Some(self.climbing_corridor.milestones.clone());
        s
    }

    /// Exhaustively validate internal schema, geometry, milestone references, and ID uniqueness.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.schema_version != V06_WATERFRONT_SCHEMA_VERSION {
            return Err(invalid_wf(format!(
                "expected waterfront schemaVersion {}, got {}",
                V06_WATERFRONT_SCHEMA_VERSION, self.schema_version
            )));
        }
        if self.generator_version != V06_WATERFRONT_GENERATOR_VERSION {
            return Err(invalid_wf(format!(
                "expected waterfront generatorVersion {}, got {}",
                V06_WATERFRONT_GENERATOR_VERSION, self.generator_version
            )));
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(invalid_wf(format!(
                "coordinateSpace must be 'godot_world_m', got '{}'",
                self.coordinate_space
            )));
        }
        if self.region_id.trim().is_empty() || self.waterfront_id.trim().is_empty() {
            return Err(invalid_wf("regionId and waterfrontId cannot be empty"));
        }
        self.shoreline.validate()?;
        if let Some(ref v07) = self.v07_continuity {
            v07.validate()?;
        }

        let node_ids: BTreeSet<&str> = self
            .climbing_corridor
            .road_graph
            .nodes
            .iter()
            .map(|n| n.id.as_str())
            .collect();
        let edge_ids: BTreeSet<&str> = self
            .climbing_corridor
            .road_graph
            .edges
            .iter()
            .map(|e| e.id.as_str())
            .collect();

        if node_ids.len() != self.climbing_corridor.road_graph.nodes.len() {
            return Err(invalid_wf("duplicate roadGraph node id in capital_waterfront_v06"));
        }
        if edge_ids.len() != self.climbing_corridor.road_graph.edges.len() {
            return Err(invalid_wf("duplicate roadGraph edge id in capital_waterfront_v06"));
        }

        let m = &self.climbing_corridor.milestones;
        for (label, nid) in [
            ("harborWestQuayNode", m.harbor_west_quay_node.as_str()),
            ("harborEastQuayNode", m.harbor_east_quay_node.as_str()),
            ("bridgeL05Node", m.bridge_l05_node.as_str()),
            ("marketPlazaNode", m.market_plaza_node.as_str()),
            ("hydromillL08Node", m.hydromill_l08_node.as_str()),
            ("guildH3Node", m.guild_h3_node.as_str()),
            ("guildL13Node", m.guild_l13_node.as_str()),
            ("innerRampartL15Node", m.inner_rampart_l15_node.as_str()),
            ("acropolisL17Node", m.acropolis_l17_node.as_str()),
            ("acropolisL18Node", m.acropolis_l18_node.as_str()),
            ("keepL20Node", m.keep_l20_node.as_str()),
        ] {
            if !node_ids.contains(nid) {
                return Err(invalid_wf(format!(
                    "milestone {label} references unknown roadGraph node '{nid}'"
                )));
            }
        }

        for sid in &self.climbing_corridor.switchback_street_ids {
            if !edge_ids.contains(sid.as_str()) {
                return Err(invalid_wf(format!(
                    "switchbackStreetIds references unknown edge '{sid}'"
                )));
            }
        }
        for mid in &self.climbing_corridor.market_lane_ids {
            if !edge_ids.contains(mid.as_str()) {
                return Err(invalid_wf(format!(
                    "marketLaneIds references unknown edge '{mid}'"
                )));
            }
        }
        for aid in &self.climbing_corridor.ceremonial_axis_edge_ids {
            if !edge_ids.contains(aid.as_str()) {
                return Err(invalid_wf(format!(
                    "ceremonialAxisEdgeIds references unknown edge '{aid}'"
                )));
            }
        }
        for pier in &self.shoreline.stone_piers {
            if !node_ids.contains(pier.connected_street_node_id.as_str()) {
                return Err(invalid_wf(format!(
                    "stonePier '{}' references unknown street node '{}'",
                    pier.id, pier.connected_street_node_id
                )));
            }
        }
        for step in &self.shoreline.boat_launch_steps {
            if !node_ids.contains(step.connected_street_node_id.as_str()) {
                return Err(invalid_wf(format!(
                    "boatLaunchStep '{}' references unknown street node '{}'",
                    step.id, step.connected_street_node_id
                )));
            }
        }
        for app in &self.shoreline.bridge_approaches {
            if !node_ids.contains(app.south_street_node_id.as_str())
                || !node_ids.contains(app.north_street_node_id.as_str())
                || !edge_ids.contains(app.street_edge_id.as_str())
            {
                return Err(invalid_wf(format!(
                    "bridgeApproach '{}' references unknown street node or edge",
                    app.id
                )));
            }
        }

        Ok(())
    }

    /// Cross-validate against the authoritative v0.6 [`CompositionSpec`]: confirms matching
    /// `waterfront_id`, quay IDs, bridge IDs, and catalog asset references.
    pub fn validate_against_composition(&self, comp: &CompositionSpec) -> Result<(), ReliefError> {
        comp.validate()?;
        let wf = comp
            .waterfronts
            .iter()
            .find(|w| w.id == self.waterfront_id)
            .ok_or_else(|| {
                invalid_wf(format!(
                    "waterfrontId '{}' not found in CompositionSpec.waterfronts",
                    self.waterfront_id
                ))
            })?;

        let quay_ids: BTreeSet<&str> = wf.quays.iter().map(|q| q.id.as_str()).collect();
        let bridge_ids: BTreeSet<&str> = wf.bridges.iter().map(|b| b.id.as_str()).collect();

        for pier in &self.shoreline.stone_piers {
            if !quay_ids.contains(pier.quay_id.as_str()) {
                return Err(invalid_wf(format!(
                    "stonePier '{}' references unknown quayId '{}'",
                    pier.id, pier.quay_id
                )));
            }
            for aid in &pier.asset_ids {
                if comp.envelope_for(aid).is_none() {
                    return Err(invalid_wf(format!(
                        "stonePier '{}' references unknown assetId '{}'",
                        pier.id, aid
                    )));
                }
            }
        }
        for step in &self.shoreline.boat_launch_steps {
            if !quay_ids.contains(step.quay_id.as_str()) {
                return Err(invalid_wf(format!(
                    "boatLaunchStep '{}' references unknown quayId '{}'",
                    step.id, step.quay_id
                )));
            }
            if comp.envelope_for(&step.asset_id).is_none() {
                return Err(invalid_wf(format!(
                    "boatLaunchStep '{}' references unknown assetId '{}'",
                    step.id, step.asset_id
                )));
            }
        }
        for app in &self.shoreline.bridge_approaches {
            if !bridge_ids.contains(app.bridge_id.as_str()) {
                return Err(invalid_wf(format!(
                    "bridgeApproach '{}' references unknown bridgeId '{}'",
                    app.id, app.bridge_id
                )));
            }
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Solved Waterfront & Bathymetry Output Types
// ---------------------------------------------------------------------------

/// Semantic classification of each cell in [`HarborBathymetryGrid`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WaterCellKind {
    DryLand,
    QuayDeck,
    StonePier,
    ShallowShore,
    BerthPocket,
    MainChannel,
}

impl WaterCellKind {
    /// Returns `true` if this cell holds open harbor water (not dry land or solid quay masonry).
    #[inline]
    pub const fn is_water(self) -> bool {
        matches!(
            self,
            Self::ShallowShore | Self::BerthPocket | Self::MainChannel | Self::StonePier
        )
    }

    #[inline]
    const fn code(self) -> u8 {
        match self {
            Self::DryLand => 0,
            Self::QuayDeck => 1,
            Self::StonePier => 2,
            Self::ShallowShore => 3,
            Self::BerthPocket => 4,
            Self::MainChannel => 5,
        }
    }
}

/// Bilinearly sampled bathymetry, surface velocity, and shoreline foam state at `(x_m, z_m)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct BathymetrySample {
    pub seabed_y_m: f32,
    pub water_depth_m: f32,
    pub velocity_xz_mps: [f32; 2],
    pub shore_distance_m: f32,
    pub foam_01: f32,
    pub cell_kind: WaterCellKind,
}

/// Aggregate statistical proof of a physically grounded, non-constant harbor bathymetry field.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BathymetryStats {
    pub wet_cell_count: usize,
    pub dry_cell_count: usize,
    pub quay_cell_count: usize,
    pub pier_cell_count: usize,
    pub min_depth_m: f32,
    pub max_depth_m: f32,
    pub mean_depth_m: f32,
    pub depth_stddev_m: f32,
    pub shallow_near_shore_mean_depth_m: f32,
    pub main_channel_mean_depth_m: f32,
    pub max_flow_speed_mps: f32,
    pub is_non_constant: bool,
}

/// Deterministic 2D harbor bathymetry, flow velocity, shoreline distance, and foam grid
/// consumed by Wave 3 (`060-Q`) water-domain rendering and harbor navigation checks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HarborBathymetryGrid {
    pub bounds_xz: [f64; 4],
    pub cell_size_m: f64,
    pub width: u32,
    pub height: u32,
    pub water_datum_y_m: f64,
    pub seabed_y_m: Vec<f32>,
    pub water_depth_m: Vec<f32>,
    pub velocity_x_mps: Vec<f32>,
    pub velocity_z_mps: Vec<f32>,
    pub shore_distance_m: Vec<f32>,
    pub foam_01: Vec<f32>,
    pub cell_kinds: Vec<WaterCellKind>,
    pub stats: BathymetryStats,
}

impl HarborBathymetryGrid {
    /// World-space center `(x_m, z_m)` of grid cell `(ix, iz)`.
    #[inline]
    pub fn cell_center_xz(&self, ix: u32, iz: u32) -> [f64; 2] {
        [
            self.bounds_xz[0] + (f64::from(ix) + 0.5) * self.cell_size_m,
            self.bounds_xz[1] + (f64::from(iz) + 0.5) * self.cell_size_m,
        ]
    }

    /// Sample exact grid cell `(ix, iz)`.
    pub fn get_cell(&self, ix: u32, iz: u32) -> Option<BathymetrySample> {
        if ix >= self.width || iz >= self.height {
            return None;
        }
        let idx = (iz as usize) * (self.width as usize) + (ix as usize);
        Some(BathymetrySample {
            seabed_y_m: self.seabed_y_m[idx],
            water_depth_m: self.water_depth_m[idx],
            velocity_xz_mps: [self.velocity_x_mps[idx], self.velocity_z_mps[idx]],
            shore_distance_m: self.shore_distance_m[idx],
            foam_01: self.foam_01[idx],
            cell_kind: self.cell_kinds[idx],
        })
    }

    /// Sample bathymetry, flow velocity, shore distance, and foam at world coordinate `(x_m, z_m)`.
    pub fn sample_world(&self, x_m: f64, z_m: f64) -> Option<BathymetrySample> {
        if !x_m.is_finite()
            || !z_m.is_finite()
            || x_m < self.bounds_xz[0]
            || x_m > self.bounds_xz[2]
            || z_m < self.bounds_xz[1]
            || z_m > self.bounds_xz[3]
            || self.width == 0
            || self.height == 0
        {
            return None;
        }
        let fx = ((x_m - self.bounds_xz[0]) / self.cell_size_m - 0.5)
            .clamp(0.0, (self.width - 1) as f64);
        let fz = ((z_m - self.bounds_xz[1]) / self.cell_size_m - 0.5)
            .clamp(0.0, (self.height - 1) as f64);

        let x0 = fx.floor() as u32;
        let z0 = fz.floor() as u32;
        let x1 = (x0 + 1).min(self.width - 1);
        let z1 = (z0 + 1).min(self.height - 1);
        let tx = (fx - f64::from(x0)) as f32;
        let tz = (fz - f64::from(z0)) as f32;

        let i00 = (z0 as usize) * (self.width as usize) + (x0 as usize);
        let i10 = (z0 as usize) * (self.width as usize) + (x1 as usize);
        let i01 = (z1 as usize) * (self.width as usize) + (x0 as usize);
        let i11 = (z1 as usize) * (self.width as usize) + (x1 as usize);

        let bilerp = |arr: &[f32]| -> f32 {
            let a = arr[i00] + (arr[i10] - arr[i00]) * tx;
            let b = arr[i01] + (arr[i11] - arr[i01]) * tx;
            a + (b - a) * tz
        };

        let nearest_x = fx.round().clamp(0.0, (self.width - 1) as f64) as u32;
        let nearest_z = fz.round().clamp(0.0, (self.height - 1) as f64) as u32;
        let nearest_idx = (nearest_z as usize) * (self.width as usize) + (nearest_x as usize);
        let kind = self.cell_kinds[nearest_idx];

        let seabed_y_m = bilerp(&self.seabed_y_m);
        let water_depth_m = if kind.is_water() {
            bilerp(&self.water_depth_m).max(0.0)
        } else {
            0.0
        };

        Some(BathymetrySample {
            seabed_y_m,
            water_depth_m,
            velocity_xz_mps: [bilerp(&self.velocity_x_mps), bilerp(&self.velocity_z_mps)],
            shore_distance_m: bilerp(&self.shore_distance_m),
            foam_01: bilerp(&self.foam_01).clamp(0.0, 1.0),
            cell_kind: kind,
        })
    }

    /// Convenience water depth query at `(x_m, z_m)` in meters (`0.0` on dry land/quays).
    pub fn depth_at(&self, x_m: f64, z_m: f64) -> Option<f32> {
        self.sample_world(x_m, z_m).map(|s| s.water_depth_m)
    }
}

/// Solved harbor quay deck with measured berth depth and street/pier/step wiring.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedQuay {
    pub id: String,
    pub polygon_xz: Vec<[f64; 2]>,
    pub area_m2: f64,
    pub deck_y_m: f64,
    pub target_berth_depth_m: f64,
    pub measured_berth_depth_m: f64,
    pub waterfront_edge_length_m: f64,
    pub connected_street_node_id: Option<String>,
    pub pier_ids: Vec<String>,
    pub launch_step_ids: Vec<String>,
    pub asset_ids: Vec<String>,
}

/// Solved vessel mooring berth alongside a stone pier or quay.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedMooringBerth {
    pub id: String,
    pub pier_id: String,
    pub position_xyz: [f64; 3],
    pub heading_deg: f64,
    pub water_depth_m: f64,
    pub required_depth_m: f64,
    pub depth_ok: bool,
    pub max_vessel_length_m: f64,
}

/// Solved projecting stone pier with verified berth depths and street connectivity.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedStonePier {
    pub id: String,
    pub quay_id: String,
    pub polygon_xz: Vec<[f64; 2]>,
    pub deck_y_m: f64,
    pub tip_water_depth_m: f64,
    pub connected_street_node_id: Option<String>,
    pub mooring_berths: Vec<SolvedMooringBerth>,
    pub asset_ids: Vec<String>,
}

/// Solved multi-arch waterfront bridge (`L05` and canal spans) with verified nav clearance and
/// carriage approach grades.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedWaterfrontBridge {
    pub id: String,
    pub landmark_id: Option<String>,
    pub from_xyz: [f64; 3],
    pub to_xyz: [f64; 3],
    pub span_length_m: f64,
    pub width_m: f64,
    pub arch_count: u8,
    pub arch_clear_span_m: f64,
    pub deck_y_m: f64,
    pub soffit_y_m: f64,
    pub required_nav_clearance_m: f64,
    pub actual_nav_clearance_m: f64,
    pub nav_clearance_ok: bool,
    pub under_bridge_water_depth_m: f64,
    pub matched_street_edge_id: Option<String>,
    pub south_approach_node_id: Option<String>,
    pub north_approach_node_id: Option<String>,
    pub max_approach_grade: f64,
    pub carriage_approach_ok: bool,
    pub asset_id: String,
}

/// Solved stepped quay-to-waterline boat-launch stairs with exact validated [`StairFlightSpec`]s.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedBoatLaunchSteps {
    pub id: String,
    pub quay_id: String,
    pub from_xyz: [f64; 3],
    pub to_xyz: [f64; 3],
    pub width_m: f64,
    pub submerged_toe_y_m: f64,
    pub launch_water_depth_m: f64,
    pub stair_flights: Vec<StairFlightSpec>,
    pub connected_street_node_id: Option<String>,
    pub allows_small_craft_launch: bool,
    pub asset_id: String,
}

/// Verification record for an individual hydraulic, mooring, or fluid port.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedHydraulicPort {
    pub id: String,
    pub landmark_id: String,
    pub port_kind: HydraulicPortKind,
    pub position_xyz: [f64; 3],
    pub street_intrusion_free: bool,
    pub upstream_connected: bool,
    pub downstream_connected: bool,
    pub water_depth_ok: bool,
    pub sampled_water_depth_m: Option<f64>,
    pub operational: bool,
}

/// Aggregate hydraulic, mooring, and fluid port integrity audit (`Hydro-Mill L08` & Harbor).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HydraulicConnectivityReport {
    pub total_ports: usize,
    pub operational_ports: usize,
    pub hydromill_l08_port_count: usize,
    pub hydromill_l08_intact: bool,
    pub mooring_berths_total: usize,
    pub mooring_berths_operational: usize,
    pub street_intrusions: usize,
    pub broken_links: Vec<String>,
    pub all_ports_preserved: bool,
}

/// End-to-end reachability verification for one Harbor-to-Acropolis corridor leg.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CorridorLegCheck {
    pub leg_name: String,
    pub from_node: String,
    pub to_node: String,
    pub pedestrian_ok: bool,
    pub pedestrian_length_m: f64,
    pub pedestrian_uses_stairs: bool,
    pub cart_ok: bool,
    pub cart_length_m: f64,
    pub cart_max_grade: f64,
}

/// Complete deterministic output of [`solve_waterfront`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SolvedWaterfront {
    pub waterfront_id: String,
    pub water_datum_y_m: f64,
    pub bathymetry: HarborBathymetryGrid,
    pub quays: Vec<SolvedQuay>,
    pub stone_piers: Vec<SolvedStonePier>,
    pub bridges: Vec<SolvedWaterfrontBridge>,
    pub boat_launch_steps: Vec<SolvedBoatLaunchSteps>,
    pub hydraulic_ports: Vec<SolvedHydraulicPort>,
    pub hydraulic_report: HydraulicConnectivityReport,
    pub reflection_foam: WaterReflectionFoamSpec,
    pub street_audit: Option<ClimbingStreetNetworkAudit>,
    pub corridor_checks: Vec<CorridorLegCheck>,
    pub harbor_to_acropolis_pedestrian_ok: bool,
    pub harbor_to_acropolis_cart_ok: bool,
}

impl SolvedWaterfront {
    /// Compute an order-invariant deterministic FIPS 180-4 SHA-256 digest of this solved waterfront.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"SEED_WATERFRONT_V6\0");
        h.update(&(self.waterfront_id.len() as u32).to_le_bytes());
        h.update(self.waterfront_id.as_bytes());
        h.update(&q_millim(self.water_datum_y_m).to_le_bytes());

        // Bathymetry grid dimensions and exact quantized cell fields.
        for v in self.bathymetry.bounds_xz {
            h.update(&q_millim(v).to_le_bytes());
        }
        h.update(&q_millim(self.bathymetry.cell_size_m).to_le_bytes());
        h.update(&self.bathymetry.width.to_le_bytes());
        h.update(&self.bathymetry.height.to_le_bytes());
        for idx in 0..self.bathymetry.cell_kinds.len() {
            h.update(&[self.bathymetry.cell_kinds[idx].code()]);
            h.update(&q_millim(f64::from(self.bathymetry.seabed_y_m[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.bathymetry.water_depth_m[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.bathymetry.velocity_x_mps[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.bathymetry.velocity_z_mps[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.bathymetry.foam_01[idx])).to_le_bytes());
        }

        // Quays (sorted by id).
        let mut quays: Vec<&SolvedQuay> = self.quays.iter().collect();
        quays.sort_by(|a, b| a.id.cmp(&b.id));
        h.update(&(quays.len() as u32).to_le_bytes());
        for q in quays {
            hash_str(&mut h, &q.id);
            h.update(&q_millim(q.deck_y_m).to_le_bytes());
            h.update(&q_millim(q.measured_berth_depth_m).to_le_bytes());
            h.update(&q_millim(q.area_m2).to_le_bytes());
        }

        // Piers (sorted by id).
        let mut piers: Vec<&SolvedStonePier> = self.stone_piers.iter().collect();
        piers.sort_by(|a, b| a.id.cmp(&b.id));
        h.update(&(piers.len() as u32).to_le_bytes());
        for p in piers {
            hash_str(&mut h, &p.id);
            h.update(&q_millim(p.deck_y_m).to_le_bytes());
            h.update(&q_millim(p.tip_water_depth_m).to_le_bytes());
            h.update(&(p.mooring_berths.len() as u32).to_le_bytes());
            for mb in &p.mooring_berths {
                hash_str(&mut h, &mb.id);
                h.update(&q_millim(mb.water_depth_m).to_le_bytes());
                h.update(&[u8::from(mb.depth_ok)]);
            }
        }

        // Bridges (sorted by id).
        let mut bridges: Vec<&SolvedWaterfrontBridge> = self.bridges.iter().collect();
        bridges.sort_by(|a, b| a.id.cmp(&b.id));
        h.update(&(bridges.len() as u32).to_le_bytes());
        for br in bridges {
            hash_str(&mut h, &br.id);
            h.update(&q_millim(br.span_length_m).to_le_bytes());
            h.update(&q_millim(br.actual_nav_clearance_m).to_le_bytes());
            h.update(&q_millim(br.under_bridge_water_depth_m).to_le_bytes());
            h.update(&[
                br.arch_count,
                u8::from(br.nav_clearance_ok),
                u8::from(br.carriage_approach_ok),
            ]);
        }

        // Boat-launch steps (sorted by id).
        let mut steps: Vec<&SolvedBoatLaunchSteps> = self.boat_launch_steps.iter().collect();
        steps.sort_by(|a, b| a.id.cmp(&b.id));
        h.update(&(steps.len() as u32).to_le_bytes());
        for st in steps {
            hash_str(&mut h, &st.id);
            h.update(&q_millim(st.launch_water_depth_m).to_le_bytes());
            h.update(&(st.stair_flights.len() as u32).to_le_bytes());
            for f in &st.stair_flights {
                h.update(&f.riser_q.0.to_le_bytes());
                h.update(&f.tread_q.0.to_le_bytes());
                h.update(&f.riser_count.to_le_bytes());
                h.update(&f.landing_depth_q.0.to_le_bytes());
                h.update(&f.transition_curb_q.0.to_le_bytes());
            }
        }

        // Hydraulic ports (sorted by id).
        let mut ports: Vec<&SolvedHydraulicPort> = self.hydraulic_ports.iter().collect();
        ports.sort_by(|a, b| a.id.cmp(&b.id));
        h.update(&(ports.len() as u32).to_le_bytes());
        for p in ports {
            hash_str(&mut h, &p.id);
            hash_str(&mut h, &p.landmark_id);
            h.update(&[
                u8::from(p.street_intrusion_free),
                u8::from(p.upstream_connected),
                u8::from(p.downstream_connected),
                u8::from(p.water_depth_ok),
                u8::from(p.operational),
            ]);
        }

        h.update(&[
            u8::from(self.hydraulic_report.all_ports_preserved),
            u8::from(self.hydraulic_report.hydromill_l08_intact),
            u8::from(self.harbor_to_acropolis_pedestrian_ok),
            u8::from(self.harbor_to_acropolis_cart_ok),
        ]);

        h.finalize()
    }

    /// Canonical SHA-256 digest formatted as 64 lowercase hexadecimal characters.
    pub fn canonical_digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }
}

// ---------------------------------------------------------------------------
// Realistic Capital Corridor MacroField (Harbor Sea Level -> Acropolis Crown)
// ---------------------------------------------------------------------------

/// Deterministic macroscopic elevation field modeling the Capital's south-to-north terraced climb:
/// Harbor sea (`y = 0 m`) -> Market (`12 m`) -> Hydro-Mill / Guild (`34..54 m`) ->
/// Inner Rampart (`78..96 m`) -> Acropolis (`136..152 m`).
#[derive(Debug, Clone, Copy, Default)]
pub struct CapitalCorridorMacroField;

impl MacroField for CapitalCorridorMacroField {
    fn sample_macro(&self, x: f64, z: f64) -> MacroSample {
        // Godot -Z is North. Harbor occupies z >= -312; Market -510..-312; Tier 2 -800..-510;
        // Tier 3 -1020..-800; Acropolis -1260..-1020.
        let north = -z;
        let elevation = if north <= 312.0 {
            // Harbor sea & tidal inlet: sea level 0 m (with gentle coastal rise right at z ~ -312).
            let coast_t = ((north - 295.0) / 17.0).clamp(0.0, 1.0);
            smoothstep01(coast_t) * 2.0
        } else if north <= 470.0 {
            // Port Market & coastal bluff rise (12 m in East/Central Market, steeper in West Hydro-Mill bluff).
            let market_t = ((north - 312.0) / 48.0).clamp(0.0, 1.0);
            let west_bluff = ((-x - 190.0) / 110.0).clamp(0.0, 1.0);
            let bluff_climb = ((north - 375.0) / 85.0).clamp(0.0, 1.0);
            2.0 + smoothstep01(market_t) * 10.0 + smoothstep01(west_bluff) * smoothstep01(bluff_climb) * 22.0
        } else if north <= 800.0 {
            // Tier 2 Hydro-Mill (34 m) -> Guild Terrace (42..54 m) -> Spine (42..68 m).
            let t = ((north - 470.0) / 330.0).clamp(0.0, 1.0);
            34.0 + smoothstep01(t) * 34.0
        } else if north <= 1020.0 {
            // Tier 3 Inner Rampart & Merchant Crescent (78..100 m).
            let t = ((north - 800.0) / 220.0).clamp(0.0, 1.0);
            72.0 + smoothstep01(t) * 28.0
        } else {
            // Tier 4-5 Acropolis & Eastern Keep (136..152 m).
            let t = ((north - 1020.0) / 140.0).clamp(0.0, 1.0);
            let east_keep = ((x - 420.0) / 140.0).clamp(0.0, 1.0);
            100.0 + smoothstep01(t) * 36.0 + smoothstep01(east_keep) * 16.0
        };

        let on_scarp = (north - 312.0).abs() < 12.0
            || (north - 520.0).abs() < 14.0
            || (north - 800.0).abs() < 14.0
            || (north - 1024.0).abs() < 14.0;
        let is_harbor = north <= 312.0;

        MacroSample {
            elevation,
            ridge_weight: if north > 1020.0 { 0.8 } else { 0.25 },
            cliff_mask: if on_scarp { 0.72 } else { 0.08 },
            lithology: if is_harbor {
                LithologyId::Alluvium
            } else if on_scarp {
                LithologyId::CoastalCliff
            } else {
                LithologyId::Limestone
            },
            fault_offset: 0.0,
            strata_phase: ((elevation as f32) / 3.0).fract().abs(),
            slope_2m: if on_scarp { 0.65 } else if is_harbor { 0.02 } else { 0.14 },
            slope_6m: if on_scarp { 0.55 } else if is_harbor { 0.02 } else { 0.12 },
            wetness: if is_harbor { 1.0 } else { 0.2 },
            boundary_mode: if on_scarp {
                BoundaryMode::NaturalCliff
            } else {
                BoundaryMode::WalkableBank
            },
        }
    }
}

// ---------------------------------------------------------------------------
// Primary Public Entry Points (`WP-060-M`)
// ---------------------------------------------------------------------------

/// Authoritative `WP-060-M` spatial solver: solves harbor non-constant bathymetry & velocity,
/// quays, stone piers & mooring berths, multi-arch bridge spans & approaches (`L05`), stepped
/// boat-launch stairs, hydraulic/fluid port preservation (`Hydro-Mill L08` intact), and
/// Harbor-to-Acropolis street connectivity.
pub fn solve_waterfront(
    spec: &WaterfrontDomainSpec,
    shoreline: &ShorelineSpec,
    streets: &StreetGraph,
) -> Result<SolvedWaterfront, ReliefError> {
    validate_waterfront_domain(spec)?;
    shoreline.validate()?;
    validate_street_graph(streets)?;

    // 1. Canonicalize all order-independent input slices so output & digest are 100% order-invariant.
    let mut quays_sorted: Vec<&QuaySpec> = spec.quays.iter().collect();
    quays_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut bridges_sorted: Vec<&WaterfrontBridgeSpec> = spec.bridges.iter().collect();
    bridges_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut piers_sorted: Vec<&StonePierSpec> = shoreline.stone_piers.iter().collect();
    piers_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut steps_sorted: Vec<&BoatLaunchStepSpec> = shoreline.boat_launch_steps.iter().collect();
    steps_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut ports_sorted: Vec<&HydraulicPortSpec> = shoreline.hydraulic_ports.iter().collect();
    ports_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    // 2. Build non-constant 2D harbor bathymetry, flow velocity, shore distance & foam grid.
    let bathymetry = build_bathymetry_grid(
        spec,
        shoreline,
        &quays_sorted,
        &piers_sorted,
        &steps_sorted,
    )?;

    // 3. Solve stone piers and mooring berths against the bathymetry grid & street graph.
    let mut solved_piers: Vec<SolvedStonePier> = Vec::with_capacity(piers_sorted.len());
    let mut piers_by_quay: BTreeMap<&str, Vec<String>> = BTreeMap::new();
    for pier in &piers_sorted {
        let solved = solve_stone_pier(pier, &bathymetry, streets);
        piers_by_quay
            .entry(pier.quay_id.as_str())
            .or_default()
            .push(solved.id.clone());
        solved_piers.push(solved);
    }

    // 4. Solve boat-launch steps with exact contract-validated `StairFlightSpec`s.
    let mut solved_steps: Vec<SolvedBoatLaunchSteps> = Vec::with_capacity(steps_sorted.len());
    let mut steps_by_quay: BTreeMap<&str, Vec<String>> = BTreeMap::new();
    for step in &steps_sorted {
        let solved = solve_boat_launch_steps(step, &bathymetry, streets)?;
        steps_by_quay
            .entry(step.quay_id.as_str())
            .or_default()
            .push(solved.id.clone());
        solved_steps.push(solved);
    }

    // 5. Solve harbor quays with measured berth depth along their water-facing faces.
    let mut solved_quays: Vec<SolvedQuay> = Vec::with_capacity(quays_sorted.len());
    for quay in &quays_sorted {
        let quay_piers = piers_by_quay
            .get(quay.id.as_str())
            .cloned()
            .unwrap_or_default();
        let quay_steps = steps_by_quay
            .get(quay.id.as_str())
            .cloned()
            .unwrap_or_default();
        solved_quays.push(solve_quay(
            quay,
            &bathymetry,
            streets,
            quay_piers,
            quay_steps,
        ));
    }

    // 6. Solve waterfront bridges & approaches (L05 Three-Arch Bridge + canal spans).
    let approaches_by_bridge: BTreeMap<&str, &BridgeApproachSpec> = shoreline
        .bridge_approaches
        .iter()
        .map(|a| (a.bridge_id.as_str(), a))
        .collect();
    let mut solved_bridges: Vec<SolvedWaterfrontBridge> = Vec::with_capacity(bridges_sorted.len());
    for br in &bridges_sorted {
        let approach = approaches_by_bridge.get(br.id.as_str()).copied();
        solved_bridges.push(solve_waterfront_bridge(
            br,
            approach,
            spec.reflection_foam.water_datum_y_m,
            &bathymetry,
            streets,
        ));
    }

    // 7. Verify 100% hydraulic, mooring & fluid port connectivity and zero street intrusion.
    let (hydraulic_ports, hydraulic_report) =
        verify_hydraulic_ports(&ports_sorted, &solved_piers, &bathymetry, streets, &shoreline.protected_volumes);

    // 8. Audit v0.6 climbing street network invariants (when street tags are supplied).
    let street_audit = if !shoreline.switchback_street_ids.is_empty()
        || !shoreline.market_lane_ids.is_empty()
        || !shoreline.ceremonial_axis_edge_ids.is_empty()
    {
        Some(audit_climbing_street_network(
            streets,
            &shoreline.switchback_street_ids,
            &shoreline.market_lane_ids,
            &shoreline.ceremonial_axis_edge_ids,
            &shoreline.protected_volumes,
        ))
    } else {
        None
    };

    // 9. Verify end-to-end Harbor -> Bridge L05 -> Market -> Hydro-Mill L08 -> Guild H3 ->
    //    Inner Rampart L15 -> Acropolis L17/L18/L20 connectivity for Pedestrian AND Cart.
    let (corridor_checks, harbor_to_acropolis_pedestrian_ok, harbor_to_acropolis_cart_ok) =
        if let Some(ref milestones) = shoreline.corridor_milestones {
            verify_harbor_to_acropolis_corridor(streets, milestones)
        } else {
            (Vec::new(), false, false)
        };

    Ok(SolvedWaterfront {
        waterfront_id: spec.id.clone(),
        water_datum_y_m: spec.reflection_foam.water_datum_y_m,
        bathymetry,
        quays: solved_quays,
        stone_piers: solved_piers,
        bridges: solved_bridges,
        boat_launch_steps: solved_steps,
        hydraulic_ports,
        hydraulic_report,
        reflection_foam: spec.reflection_foam.clone(),
        street_audit,
        corridor_checks,
        harbor_to_acropolis_pedestrian_ok,
        harbor_to_acropolis_cart_ok,
    })
}

/// End-to-end v0.6 Capital Waterfront + Climbing Streets spatial solver: validates cross-plan
/// consistency between `capital_composition_v06.json` and `capital_waterfront_v06.json`, solves
/// the full Harbor-to-Acropolis [`StreetGraph`], and runs [`solve_waterfront`].
pub fn solve_capital_waterfront(
    composition: &CompositionSpec,
    plan: &CapitalWaterfrontPlanV06,
    field: &dyn MacroField,
) -> Result<(StreetGraph, SolvedWaterfront), ReliefError> {
    plan.validate_against_composition(composition)?;
    let wf_spec = composition
        .waterfronts
        .iter()
        .find(|w| w.id == plan.waterfront_id)
        .ok_or_else(|| {
            invalid_wf(format!(
                "waterfrontId '{}' missing from CompositionSpec",
                plan.waterfront_id
            ))
        })?;

    // Merge protected volumes from both CompositionSpec and CapitalWaterfrontPlanV06 (deduped by id).
    let mut merged_volumes: BTreeMap<String, ProtectedVolume> = BTreeMap::new();
    for v in &composition.protected_volumes {
        merged_volumes.insert(v.id.clone(), v.clone());
    }
    for v in &plan.shoreline.protected_volumes {
        merged_volumes.insert(v.id.clone(), v.clone());
    }
    let protected_volumes: Vec<ProtectedVolume> = merged_volumes.into_values().collect();

    let view_corridors = composition_corridors_to_v05(composition);
    let street_graph = solve_v06_corridor_streets(
        &plan.climbing_corridor.road_graph,
        &protected_volumes,
        &view_corridors,
        composition.corridor_bounds_xz,
        &plan.region_id,
        field,
    )?;

    let mut shoreline = plan.to_shoreline_spec();
    shoreline.protected_volumes = protected_volumes;
    let solved_wf = solve_waterfront(wf_spec, &shoreline, &street_graph)?;
    Ok((street_graph, solved_wf))
}

pub(crate) fn solve_capital_waterfront_parallel<F: MacroField + Sync>(
    composition: &CompositionSpec,
    plan: &CapitalWaterfrontPlanV06,
    field: &F,
) -> Result<(StreetGraph, SolvedWaterfront), ReliefError> {
    plan.validate_against_composition(composition)?;
    let wf_spec = composition
        .waterfronts
        .iter()
        .find(|w| w.id == plan.waterfront_id)
        .ok_or_else(|| {
            invalid_wf(format!(
                "waterfrontId '{}' missing from CompositionSpec",
                plan.waterfront_id
            ))
        })?;

    let mut merged_volumes: BTreeMap<String, ProtectedVolume> = BTreeMap::new();
    for v in &composition.protected_volumes {
        merged_volumes.insert(v.id.clone(), v.clone());
    }
    for v in &plan.shoreline.protected_volumes {
        merged_volumes.insert(v.id.clone(), v.clone());
    }
    let protected_volumes: Vec<ProtectedVolume> = merged_volumes.into_values().collect();

    let view_corridors = composition_corridors_to_v05(composition);
    let street_graph = super::solve_v06_corridor_streets_parallel(
        &plan.climbing_corridor.road_graph,
        &protected_volumes,
        &view_corridors,
        composition.corridor_bounds_xz,
        &plan.region_id,
        field,
    )?;

    let mut shoreline = plan.to_shoreline_spec();
    shoreline.protected_volumes = protected_volumes;
    let solved_wf = solve_waterfront(wf_spec, &shoreline, &street_graph)?;
    Ok((street_graph, solved_wf))
}

// ---------------------------------------------------------------------------
// Non-Constant 2D Harbor Bathymetry & Flow Field Builder
// ---------------------------------------------------------------------------

fn build_bathymetry_grid(
    spec: &WaterfrontDomainSpec,
    shoreline: &ShorelineSpec,
    quays: &[&QuaySpec],
    piers: &[&StonePierSpec],
    steps: &[&BoatLaunchStepSpec],
) -> Result<HarborBathymetryGrid, ReliefError> {
    let bounds = shoreline.harbor_bounds_xz;
    let cs = shoreline.bathymetry_cell_size_m;
    let width = ((bounds[2] - bounds[0]) / cs).ceil().max(4.0) as u32;
    let height = ((bounds[3] - bounds[1]) / cs).ceil().max(4.0) as u32;
    let total = (width as usize) * (height as usize);
    let datum = spec.reflection_foam.water_datum_y_m;
    let foam_w = spec.reflection_foam.shore_foam_width_m.max(0.5);

    let mut seabed_y_m = vec![0.0_f32; total];
    let mut water_depth_m = vec![0.0_f32; total];
    let mut velocity_x_mps = vec![0.0_f32; total];
    let mut velocity_z_mps = vec![0.0_f32; total];
    let mut shore_distance_m = vec![0.0_f32; total];
    let mut foam_01 = vec![0.0_f32; total];
    let mut cell_kinds = vec![WaterCellKind::MainChannel; total];

    let mut wet_count = 0_usize;
    let mut dry_count = 0_usize;
    let mut quay_count = 0_usize;
    let mut pier_count = 0_usize;
    let mut min_depth = f32::INFINITY;
    let mut max_depth = 0.0_f32;
    let mut depth_sum = 0.0_f64;
    let mut depth_sq_sum = 0.0_f64;
    let mut shallow_sum = 0.0_f64;
    let mut shallow_cnt = 0_usize;
    let mut channel_sum = 0.0_f64;
    let mut channel_cnt = 0_usize;
    let mut max_flow = 0.0_f32;

    for iz in 0..height {
        let wz = bounds[1] + (f64::from(iz) + 0.5) * cs;
        for ix in 0..width {
            let wx = bounds[0] + (f64::from(ix) + 0.5) * cs;
            let idx = (iz as usize) * (width as usize) + (ix as usize);

            // Evaluate shoreline Z(x) along the coastal polyline (Godot -Z is North / landward).
            let coast_z = sample_shoreline_z_at_x(&shoreline.polyline_xz, wx);
            let dist_to_shore_poly = point_to_polyline_distance_xz([wx, wz], &shoreline.polyline_xz);

            // Check solid quay occupancy first.
            let containing_quay = quays
                .iter()
                .copied()
                .find(|q| point_in_polygon_xz(wx, wz, &q.polygon_xz));
            if let Some(q) = containing_quay {
                cell_kinds[idx] = WaterCellKind::QuayDeck;
                seabed_y_m[idx] = q.deck_y_m as f32;
                water_depth_m[idx] = 0.0;
                shore_distance_m[idx] = 0.0;
                foam_01[idx] = 0.0;
                quay_count += 1;
                continue;
            }

            // Check dry land north of the shoreline curve (allowing the harbor bridge canal notch).
            let in_bridge_canal = spec.bridges.iter().any(|br| {
                let min_bx = br.from_xyz[0].min(br.to_xyz[0]) - 6.0;
                let max_bx = br.from_xyz[0].max(br.to_xyz[0]) + 6.0;
                let br_z = 0.5 * (br.from_xyz[2] + br.to_xyz[2]);
                wx >= min_bx && wx <= max_bx && wz >= br_z - 14.0 && wz <= coast_z + 8.0
            });
            if wz < coast_z && !in_bridge_canal {
                cell_kinds[idx] = WaterCellKind::DryLand;
                let inland_dist = coast_z - wz;
                seabed_y_m[idx] = (datum + 0.35 + inland_dist * 0.22).min(18.0) as f32;
                water_depth_m[idx] = 0.0;
                shore_distance_m[idx] = -(inland_dist as f32);
                foam_01[idx] = 0.0;
                dry_count += 1;
                continue;
            }

            // Open harbor water cell: compute distance to nearest solid edge (shoreline OR quay wall).
            let dist_to_quay = quays
                .iter()
                .map(|q| point_to_polygon_boundary_distance_xz([wx, wz], &q.polygon_xz))
                .fold(f64::INFINITY, f64::min);
            let nearest_edge_dist = dist_to_shore_poly.min(dist_to_quay);
            let offshore_dist = if in_bridge_canal && wz < coast_z {
                dist_to_shore_poly.min(20.0)
            } else {
                (wz - coast_z).max(0.0).min(dist_to_shore_poly * 1.25 + 4.0)
            };

            // 1. Base seabed & flow speed from authoritative `spec.depth_profile`.
            let (mut bed_y, mut base_speed) =
                interpolate_depth_profile(&spec.depth_profile, offshore_dist);

            // 2. Main shipping channel thalweg deepening along central basin (x ~ sea_gate_center_x).
            let dx_chan = (wx - shoreline.sea_gate_channel_center_x_m).abs();
            let chan_factor = (1.0 - (dx_chan / shoreline.main_channel_half_width_m).powi(2))
                .clamp(0.0, 1.0);
            let channel_t = smoothstep01(chan_factor)
                * smoothstep01(((offshore_dist - 10.0) / 36.0).clamp(0.0, 1.0));
            let target_channel_bed = datum - shoreline.main_channel_depth_m;
            bed_y = bed_y + (target_channel_bed - bed_y) * (channel_t * 0.72);

            // 3. Quay berth pockets: shallow masonry footing right at wall (< 4 m), dredged
            //    berth depth (4.5..5.0 m) across 8..28 m alongside the quay face.
            let mut is_berth_pocket = false;
            for q in quays {
                let d_q = point_to_polygon_boundary_distance_xz([wx, wz], &q.polygon_xz);
                if d_q <= 32.0 {
                    let berth_bed = datum - q.berth_depth_m;
                    if d_q < 4.5 {
                        // Stone toe / quay footing apron: slightly shallower right against wall.
                        let apron_bed = datum - (q.berth_depth_m * 0.52).clamp(1.2, 2.8);
                        let w = smoothstep01(1.0 - d_q / 4.5);
                        bed_y = bed_y * (1.0 - w) + apron_bed * w;
                    } else {
                        let w = smoothstep01(1.0 - ((d_q - 14.0).abs() / 18.0).clamp(0.0, 1.0));
                        bed_y = bed_y.min(bed_y * (1.0 - w * 0.75) + berth_bed * (w * 0.75));
                        if w > 0.35 {
                            is_berth_pocket = true;
                        }
                    }
                }
            }

            // 4. Stone pier mooring berth pockets (guarantee navigable draft right beside piers).
            let inside_pier = piers
                .iter()
                .copied()
                .find(|p| point_in_polygon_xz(wx, wz, &p.polygon_xz));
            for pier in piers {
                let d_p = point_to_polygon_boundary_distance_xz([wx, wz], &pier.polygon_xz);
                if d_p <= 24.0 {
                    let berth_bed = datum - pier.target_berth_depth_m;
                    let w = smoothstep01(1.0 - (d_p / 24.0).clamp(0.0, 1.0));
                    bed_y = bed_y.min(bed_y * (1.0 - w * 0.85) + berth_bed * (w * 0.85));
                    if d_p <= 16.0 {
                        is_berth_pocket = true;
                    }
                }
            }

            // 5. Harbor bridge navigable canal scour beneath L05 and canal spans.
            if in_bridge_canal {
                bed_y = bed_y.min(datum - 3.6);
            }

            // 6. Shallow beach / cove shoals (gently shoaling near beaches & coastal ledges).
            let mut in_shallow_beach = false;
            for beach in &shoreline.shallow_beaches {
                if point_in_polygon_xz(wx, wz, &beach.polygon_xz) {
                    bed_y = bed_y.max(beach.target_seabed_y_m);
                    in_shallow_beach = true;
                } else {
                    let d_b = point_to_polygon_boundary_distance_xz([wx, wz], &beach.polygon_xz);
                    if d_b < beach.transition_width_m {
                        let w = smoothstep01(1.0 - d_b / beach.transition_width_m);
                        bed_y = bed_y + (beach.target_seabed_y_m - bed_y) * (w * 0.65);
                    }
                }
            }

            // 7. River/canal inflow scour & directed discharge current vectors.
            let mut vx = 0.0_f64;
            let mut vz = base_speed * (0.45 + 0.55 * channel_t); // gentle southward ebb toward Sea Gate L01
            for inf in &shoreline.river_inflows {
                let dx = wx - inf.position_xz[0];
                let dz = wz - inf.position_xz[1];
                let dist = (dx * dx + dz * dz).sqrt();
                let reach = (inf.channel_width_m * 4.5).max(36.0);
                if dist < reach {
                    let decay = smoothstep01(1.0 - dist / reach);
                    let dir_len =
                        (inf.flow_direction_xz[0].powi(2) + inf.flow_direction_xz[1].powi(2))
                            .sqrt()
                            .max(1e-6);
                    let ux = inf.flow_direction_xz[0] / dir_len;
                    let uz = inf.flow_direction_xz[1] / dir_len;
                    vx += ux * inf.flow_speed_mps * decay;
                    vz += uz * inf.flow_speed_mps * decay;
                    base_speed = base_speed.max(inf.flow_speed_mps * decay);
                    let scour_bed = datum - inf.scour_depth_m;
                    bed_y = bed_y.min(bed_y * (1.0 - decay * 0.6) + scour_bed * (decay * 0.6));
                }
            }

            // 8. Engineered stone boat-launch slipway aprons (safe 0.6..1.8 m wading/launch shelf
            //    built above the natural/scoured bed).
            let mut near_launch_step = false;
            for st in steps {
                let d_toe = ((wx - st.to_xyz[0]).powi(2) + (wz - st.to_xyz[2]).powi(2)).sqrt();
                if d_toe <= 16.0 {
                    let launch_bed = st.submerged_toe_y_m.min(datum - 0.55).max(datum - 1.8);
                    let w = smoothstep01(1.0 - d_toe / 16.0);
                    bed_y = bed_y * (1.0 - w * 0.92) + launch_bed * (w * 0.92);
                    if d_toe <= 10.0 {
                        near_launch_step = true;
                    }
                }
            }

            // Subtle deterministic seabed undulation (sandbars/bedforms, zero RNG).
            let bedform = ((wx * 0.045).sin() * (wz * 0.038).cos()) * 0.14;
            bed_y = (bed_y + bedform).min(datum - 0.15);

            // Attenuate velocity gently near walls and shallow beaches; funnel slightly toward L01 Sea Gate.
            let wall_damp = smoothstep01((nearest_edge_dist / 10.0).clamp(0.15, 1.0));
            let to_gate_x = shoreline.sea_gate_channel_center_x_m - wx;
            let to_gate_z = -8.0 - wz;
            let gate_dist = (to_gate_x * to_gate_x + to_gate_z * to_gate_z).sqrt().max(1.0);
            if wz > -120.0 && gate_dist < 160.0 {
                let funnel = smoothstep01(1.0 - gate_dist / 160.0) * 0.28;
                vx += (to_gate_x / gate_dist) * funnel;
                vz += (to_gate_z / gate_dist) * funnel;
            }
            vx *= wall_damp;
            vz *= wall_damp;

            let depth = (datum - bed_y).max(0.15);
            let flow_mag = (vx * vx + vz * vz).sqrt() as f32;
            max_flow = max_flow.max(flow_mag);

            // Classify cell kind.
            let kind = if inside_pier.is_some() {
                pier_count += 1;
                WaterCellKind::StonePier
            } else if in_shallow_beach
                || near_launch_step
                || (dist_to_shore_poly <= 18.0 && !is_berth_pocket && !in_bridge_canal)
                || depth < 2.1
            {
                WaterCellKind::ShallowShore
            } else if is_berth_pocket {
                WaterCellKind::BerthPocket
            } else {
                WaterCellKind::MainChannel
            };

            // Shore & quay foam intensity concentrated along waterline and shallow shoals.
            let edge_foam = (1.0 - (nearest_edge_dist / (foam_w * 3.5)).clamp(0.0, 1.0)).powi(2);
            let shallow_foam = (1.0 - (depth / 1.4).clamp(0.0, 1.0)) * 0.55;
            let foam = (edge_foam + shallow_foam).clamp(0.0, 1.0) as f32;

            cell_kinds[idx] = kind;
            seabed_y_m[idx] = bed_y as f32;
            water_depth_m[idx] = depth as f32;
            velocity_x_mps[idx] = vx as f32;
            velocity_z_mps[idx] = vz as f32;
            shore_distance_m[idx] = nearest_edge_dist as f32;
            foam_01[idx] = foam;

            wet_count += 1;
            min_depth = min_depth.min(depth as f32);
            max_depth = max_depth.max(depth as f32);
            depth_sum += depth;
            depth_sq_sum += depth * depth;
            if kind == WaterCellKind::ShallowShore {
                shallow_sum += depth;
                shallow_cnt += 1;
            } else if kind == WaterCellKind::MainChannel {
                channel_sum += depth;
                channel_cnt += 1;
            }
        }
    }

    if wet_count == 0 {
        return Err(invalid_wf(
            "waterfront bathymetry grid contains zero wet harbor cells",
        ));
    }

    let mean_depth = depth_sum / (wet_count as f64);
    let variance = (depth_sq_sum / (wet_count as f64) - mean_depth * mean_depth).max(0.0);
    let stddev = variance.sqrt() as f32;
    let shallow_mean = if shallow_cnt > 0 {
        (shallow_sum / (shallow_cnt as f64)) as f32
    } else {
        min_depth
    };
    let channel_mean = if channel_cnt > 0 {
        (channel_sum / (channel_cnt as f64)) as f32
    } else {
        max_depth
    };
    let is_non_constant = stddev >= MIN_BATHYMETRY_STDDEV_M
        && (max_depth - min_depth) >= MIN_BATHYMETRY_RANGE_M
        && channel_mean > shallow_mean + 0.5;

    let stats = BathymetryStats {
        wet_cell_count: wet_count,
        dry_cell_count: dry_count,
        quay_cell_count: quay_count,
        pier_cell_count: pier_count,
        min_depth_m: min_depth,
        max_depth_m: max_depth,
        mean_depth_m: mean_depth as f32,
        depth_stddev_m: stddev,
        shallow_near_shore_mean_depth_m: shallow_mean,
        main_channel_mean_depth_m: channel_mean,
        max_flow_speed_mps: max_flow,
        is_non_constant,
    };

    Ok(HarborBathymetryGrid {
        bounds_xz: bounds,
        cell_size_m: cs,
        width,
        height,
        water_datum_y_m: datum,
        seabed_y_m,
        water_depth_m,
        velocity_x_mps,
        velocity_z_mps,
        shore_distance_m,
        foam_01,
        cell_kinds,
        stats,
    })
}

// ---------------------------------------------------------------------------
// Quays, Stone Piers, Bridges & Boat-Launch Steps Solvers
// ---------------------------------------------------------------------------

fn solve_quay(
    quay: &QuaySpec,
    bathymetry: &HarborBathymetryGrid,
    streets: &StreetGraph,
    pier_ids: Vec<String>,
    launch_step_ids: Vec<String>,
) -> SolvedQuay {
    let area_m2 = polygon_signed_area_xz(&quay.polygon_xz).abs();
    let n = quay.polygon_xz.len();
    let mut waterfront_edge_length_m = 0.0_f64;
    let mut best_berth_depth = 0.0_f64;

    // Probe outward from every quay polygon edge to measure water-facing length & berth depth.
    for i in 0..n {
        let a = quay.polygon_xz[i];
        let b = quay.polygon_xz[(i + 1) % n];
        let dx = b[0] - a[0];
        let dz = b[1] - a[1];
        let seg_len = (dx * dx + dz * dz).sqrt();
        if seg_len < 1e-4 {
            continue;
        }
        let nx = -dz / seg_len;
        let nz = dx / seg_len;
        let mid = [0.5 * (a[0] + b[0]), 0.5 * (a[1] + b[1])];
        // Pick the normal pointing outside the quay polygon.
        let sign = if point_in_polygon_xz(mid[0] + nx * 2.0, mid[1] + nz * 2.0, &quay.polygon_xz)
        {
            -1.0
        } else {
            1.0
        };
        let ox = nx * sign;
        let oz = nz * sign;

        let samples = (seg_len / 16.0).ceil().clamp(2.0, 20.0) as usize;
        let mut wet_hits = 0_usize;
        for s in 0..samples {
            let t = (s as f64 + 0.5) / (samples as f64);
            let px = a[0] + dx * t + ox * 12.0;
            let pz = a[1] + dz * t + oz * 12.0;
            if let Some(sample) = bathymetry.sample_world(px, pz) {
                if sample.cell_kind.is_water() && sample.water_depth_m > 0.25 {
                    wet_hits += 1;
                    best_berth_depth = best_berth_depth.max(f64::from(sample.water_depth_m));
                }
            }
        }
        if wet_hits > 0 {
            waterfront_edge_length_m += seg_len * (wet_hits as f64) / (samples as f64);
        }
    }

    // Snap quay to nearest street node sitting on or adjacent to the quay deck.
    let mut connected_street_node_id = streets
        .nodes
        .iter()
        .filter(|node| {
            let p = [node.position_q[0].to_meters(), node.position_q[2].to_meters()];
            let dy = (node.position_q[1].to_meters() - quay.deck_y_m).abs();
            dy <= 3.0 && point_in_polygon_xz(p[0], p[1], &quay.polygon_xz)
        })
        .min_by(|a, b| a.id.cmp(&b.id))
        .map(|n| n.id.clone());

    if connected_street_node_id.is_none() {
        let centroid = polygon_centroid_xz(&quay.polygon_xz);
        let q_pos = [
            meters_to_q(centroid[0]).unwrap_or(Q::ZERO),
            meters_to_q(quay.deck_y_m).unwrap_or(Q::ZERO),
            meters_to_q(centroid[1]).unwrap_or(Q::ZERO),
        ];
        connected_street_node_id =
            spatial_lookup_node(streets, q_pos, Some(0), 160.0, 4.0).map(|n| n.id.clone());
    }

    SolvedQuay {
        id: quay.id.clone(),
        polygon_xz: quay.polygon_xz.clone(),
        area_m2,
        deck_y_m: quay.deck_y_m,
        target_berth_depth_m: quay.berth_depth_m,
        measured_berth_depth_m: best_berth_depth,
        waterfront_edge_length_m,
        connected_street_node_id,
        pier_ids,
        launch_step_ids,
        asset_ids: quay.asset_ids.clone(),
    }
}

fn solve_stone_pier(
    pier: &StonePierSpec,
    bathymetry: &HarborBathymetryGrid,
    streets: &StreetGraph,
) -> SolvedStonePier {
    let centroid = polygon_centroid_xz(&pier.polygon_xz);
    let mut tip_depth = bathymetry
        .depth_at(centroid[0], centroid[1])
        .map(f64::from)
        .unwrap_or(0.0);

    let mut mooring_berths = Vec::with_capacity(pier.mooring_slots.len());
    let mut slots: Vec<&MooringSlotSpec> = pier.mooring_slots.iter().collect();
    slots.sort_by(|a, b| a.id.cmp(&b.id));
    for slot in slots {
        let depth = bathymetry
            .depth_at(slot.position_xyz[0], slot.position_xyz[2])
            .map(f64::from)
            .unwrap_or(0.0);
        tip_depth = tip_depth.max(depth);
        mooring_berths.push(SolvedMooringBerth {
            id: slot.id.clone(),
            pier_id: pier.id.clone(),
            position_xyz: slot.position_xyz,
            heading_deg: slot.heading_deg,
            water_depth_m: depth,
            required_depth_m: slot.required_depth_m,
            depth_ok: depth + 0.15 >= slot.required_depth_m,
            max_vessel_length_m: slot.max_vessel_length_m,
        });
    }

    let connected_street_node_id = if streets
        .nodes
        .iter()
        .any(|n| n.id == pier.connected_street_node_id)
    {
        Some(pier.connected_street_node_id.clone())
    } else {
        let q_pos = [
            meters_to_q(centroid[0]).unwrap_or(Q::ZERO),
            meters_to_q(pier.deck_y_m).unwrap_or(Q::ZERO),
            meters_to_q(centroid[1]).unwrap_or(Q::ZERO),
        ];
        spatial_lookup_node(streets, q_pos, Some(0), MAX_WATERFRONT_STREET_SNAP_M, 3.0)
            .map(|n| n.id.clone())
    };

    SolvedStonePier {
        id: pier.id.clone(),
        quay_id: pier.quay_id.clone(),
        polygon_xz: pier.polygon_xz.clone(),
        deck_y_m: pier.deck_y_m,
        tip_water_depth_m: tip_depth,
        connected_street_node_id,
        mooring_berths,
        asset_ids: pier.asset_ids.clone(),
    }
}

fn solve_boat_launch_steps(
    step: &BoatLaunchStepSpec,
    bathymetry: &HarborBathymetryGrid,
    streets: &StreetGraph,
) -> Result<SolvedBoatLaunchSteps, ReliefError> {
    let dx = step.to_xyz[0] - step.from_xyz[0];
    let dz = step.to_xyz[2] - step.from_xyz[2];
    let horiz_m = (dx * dx + dz * dz).sqrt().max(1.0);
    let rise_m = (step.from_xyz[1] - step.to_xyz[1]).abs();
    let rise_q = meters_to_q(rise_m).unwrap_or(Q::ZERO);
    let run_q = meters_to_q(horiz_m).unwrap_or(Q::ZERO);
    let stair_flights = if rise_q >= STAIR_RISER_Q {
        build_stair_flights(rise_q, run_q)?
    } else {
        Vec::new()
    };

    // Sample nearshore water depth right off the submerged launch toe.
    let ux = dx / horiz_m;
    let uz = dz / horiz_m;
    let probe_x = step.to_xyz[0] + ux * 4.0;
    let probe_z = step.to_xyz[2] + uz * 4.0;
    let launch_water_depth_m = bathymetry
        .depth_at(probe_x, probe_z)
        .or_else(|| bathymetry.depth_at(step.to_xyz[0], step.to_xyz[2]))
        .map(f64::from)
        .unwrap_or(0.0);

    let connected_street_node_id = if streets
        .nodes
        .iter()
        .any(|n| n.id == step.connected_street_node_id)
    {
        Some(step.connected_street_node_id.clone())
    } else {
        let q_pos = [
            meters_to_q(step.from_xyz[0]).unwrap_or(Q::ZERO),
            meters_to_q(step.from_xyz[1]).unwrap_or(Q::ZERO),
            meters_to_q(step.from_xyz[2]).unwrap_or(Q::ZERO),
        ];
        spatial_lookup_node(streets, q_pos, Some(0), MAX_WATERFRONT_STREET_SNAP_M, 3.0)
            .map(|n| n.id.clone())
    };

    Ok(SolvedBoatLaunchSteps {
        id: step.id.clone(),
        quay_id: step.quay_id.clone(),
        from_xyz: step.from_xyz,
        to_xyz: step.to_xyz,
        width_m: step.width_m,
        submerged_toe_y_m: step.submerged_toe_y_m,
        launch_water_depth_m,
        stair_flights,
        connected_street_node_id,
        allows_small_craft_launch: step.allows_small_craft_launch,
        asset_id: step.asset_id.clone(),
    })
}

fn solve_waterfront_bridge(
    br: &WaterfrontBridgeSpec,
    approach: Option<&BridgeApproachSpec>,
    water_datum_y_m: f64,
    bathymetry: &HarborBathymetryGrid,
    streets: &StreetGraph,
) -> SolvedWaterfrontBridge {
    let dx = br.to_xyz[0] - br.from_xyz[0];
    let dz = br.to_xyz[2] - br.from_xyz[2];
    let span_length_m = (dx * dx + dz * dz).sqrt();
    let arch_clear_span_m = if br.arch_count > 0 {
        span_length_m / f64::from(br.arch_count)
    } else {
        span_length_m
    };

    // Match the corresponding street edge if present in `streets`.
    let matched_edge: Option<&StreetEdge> = if let Some(app) = approach {
        streets.edges.iter().find(|e| e.id == app.street_edge_id)
    } else {
        streets.edges.iter().find(|e| e.id == br.id)
    };

    let spec_deck_y_m = br.from_xyz[1].min(br.to_xyz[1]);
    let deck_y_m = if let Some(edge) = matched_edge {
        let edge_min_y = edge
            .waypoints_q
            .iter()
            .map(|p| p[1].to_meters())
            .reduce(f64::min)
            .unwrap_or(spec_deck_y_m);
        spec_deck_y_m.min(edge_min_y)
    } else {
        spec_deck_y_m
    };
    let soffit_y_m = deck_y_m - BRIDGE_DECK_THICKNESS_Q.to_meters();
    let required_nav_clearance_m = br
        .nav_clearance_m
        .max(HARBOR_BRIDGE_NAV_CLEAR_Q.to_meters());
    let actual_nav_clearance_m = (soffit_y_m - water_datum_y_m).max(0.0);
    let nav_clearance_ok = actual_nav_clearance_m + 1e-6 >= required_nav_clearance_m;

    // Sample under-bridge navigable water depth across the central 50% of the span.
    let mut under_depth = 0.0_f64;
    for s in 0..=4 {
        let t = 0.25 + 0.50 * (s as f64) / 4.0;
        let mx = br.from_xyz[0] + dx * t;
        let mz = br.from_xyz[2] + dz * t;
        if let Some(d) = bathymetry.depth_at(mx, mz) {
            under_depth = under_depth.max(f64::from(d));
        }
    }

    // Verify carriage approach grades connecting south -> bridge -> north in `streets`.
    let (south_node, north_node, max_approach_grade, carriage_approach_ok) =
        if let Some(app) = approach {
            let mut max_g = matched_edge.map(|e| e.grade).unwrap_or(0.0);
            let mut cart_ok = matched_edge.map(|e| e.allows_cart).unwrap_or(false);
            let mut link_ok = false;
            if let Ok(route) = find_route(
                streets,
                &app.south_street_node_id,
                &app.north_street_node_id,
                TravelMode::Cart,
            ) {
                link_ok = true;
                max_g = max_g.max(route.max_grade);
                cart_ok = cart_ok
                    && !route.uses_stairs
                    && route.max_grade <= app.approach_grade_limit + 1e-6
                    && route.max_grade <= CART_MAX_GRADE + 1e-6;
            }
            (
                Some(app.south_street_node_id.clone()),
                Some(app.north_street_node_id.clone()),
                max_g,
                link_ok && cart_ok && under_depth + 0.1 >= app.min_under_bridge_depth_m,
            )
        } else {
            let g = matched_edge.map(|e| e.grade).unwrap_or(0.0);
            let ok = matched_edge
                .map(|e| e.allows_cart && e.grade <= CART_MAX_GRADE + 1e-6)
                .unwrap_or(true);
            (None, None, g, ok)
        };

    let landmark_id = approach.and_then(|a| a.landmark_id.clone()).or_else(|| {
        if br.id.to_ascii_lowercase().contains("l05") {
            Some("L05".to_string())
        } else {
            None
        }
    });

    SolvedWaterfrontBridge {
        id: br.id.clone(),
        landmark_id,
        from_xyz: br.from_xyz,
        to_xyz: br.to_xyz,
        span_length_m,
        width_m: br.width_m,
        arch_count: br.arch_count,
        arch_clear_span_m,
        deck_y_m,
        soffit_y_m,
        required_nav_clearance_m,
        actual_nav_clearance_m,
        nav_clearance_ok,
        under_bridge_water_depth_m: under_depth,
        matched_street_edge_id: matched_edge.map(|e| e.id.clone()),
        south_approach_node_id: south_node,
        north_approach_node_id: north_node,
        max_approach_grade,
        carriage_approach_ok,
        asset_id: br.asset_id.clone(),
    }
}

// ---------------------------------------------------------------------------
// Hydraulic, Mooring & Fluid Port Preservation Verifier
// ---------------------------------------------------------------------------

fn verify_hydraulic_ports(
    ports: &[&HydraulicPortSpec],
    solved_piers: &[SolvedStonePier],
    bathymetry: &HarborBathymetryGrid,
    streets: &StreetGraph,
    protected_volumes: &[ProtectedVolume],
) -> (Vec<SolvedHydraulicPort>, HydraulicConnectivityReport) {
    let port_ids: BTreeSet<&str> = ports.iter().map(|p| p.id.as_str()).collect();
    let vol_by_id: BTreeMap<&str, &ProtectedVolume> = protected_volumes
        .iter()
        .map(|v| (v.id.as_str(), v))
        .collect();

    let mut solved_ports = Vec::with_capacity(ports.len());
    let mut operational_ports = 0_usize;
    let mut l08_count = 0_usize;
    let mut l08_ok_count = 0_usize;
    let mut street_intrusions = 0_usize;
    let mut broken_links = Vec::new();

    for port in ports {
        // 1. Check ZERO street intrusion into port clearance cylinder AND its linked ProtectedVolume.
        let mut intruded = false;
        let linked_vol: Option<&ProtectedVolume> = port
            .protected_volume_id
            .as_deref()
            .and_then(|vid| vol_by_id.get(vid).copied());

        for edge in &streets.edges {
            let half_w = edge.width_q.to_meters() * 0.5;
            if let Some(vol) = linked_vol {
                if edge.waypoints_q.windows(2).any(|w| {
                    segment_intrudes_protected_volumes(w[0], w[1], half_w, std::slice::from_ref(vol))
                }) {
                    intruded = true;
                    break;
                }
            }
            if port.clearance_radius_m > 0.0 && port_intruded_by_edge(port, edge) {
                intruded = true;
                break;
            }
        }
        if intruded {
            street_intrusions += 1;
        }

        // 2. Check upstream/downstream hydraulic topology connectivity.
        let upstream_connected = match port.upstream_port_id.as_deref() {
            Some(up) => {
                let ok = port_ids.contains(up);
                if !ok {
                    broken_links.push(format!("{} -> missing upstream '{}'", port.id, up));
                }
                ok
            }
            None => true,
        };
        let downstream_connected = match port.downstream_port_id.as_deref() {
            Some(down) => {
                let ok = port_ids.contains(down);
                if !ok {
                    broken_links.push(format!("{} -> missing downstream '{}'", port.id, down));
                }
                ok
            }
            None => true,
        };

        // 3. Check harbor bathymetry depth for maritime/mooring ports that specify `min_water_depth_m`.
        let sampled_water_depth_m = bathymetry
            .depth_at(port.position_xyz[0], port.position_xyz[2])
            .map(f64::from);
        let water_depth_ok = match port.min_water_depth_m {
            Some(min_d) => sampled_water_depth_m
                .map(|d| d + 0.15 >= min_d)
                .unwrap_or(false),
            None => true,
        };

        let operational =
            !intruded && upstream_connected && downstream_connected && water_depth_ok;
        if operational {
            operational_ports += 1;
        }
        if port.landmark_id == "L08" {
            l08_count += 1;
            if operational {
                l08_ok_count += 1;
            }
        }

        solved_ports.push(SolvedHydraulicPort {
            id: port.id.clone(),
            landmark_id: port.landmark_id.clone(),
            port_kind: port.port_kind,
            position_xyz: port.position_xyz,
            street_intrusion_free: !intruded,
            upstream_connected,
            downstream_connected,
            water_depth_ok,
            sampled_water_depth_m,
            operational,
        });
    }

    let mooring_berths_total: usize = solved_piers.iter().map(|p| p.mooring_berths.len()).sum();
    let mooring_berths_operational: usize = solved_piers
        .iter()
        .flat_map(|p| p.mooring_berths.iter())
        .filter(|m| m.depth_ok)
        .count();

    let hydromill_l08_intact = l08_count == 0 || l08_ok_count == l08_count;
    let all_ports_preserved = operational_ports == ports.len()
        && mooring_berths_operational == mooring_berths_total
        && street_intrusions == 0
        && broken_links.is_empty()
        && hydromill_l08_intact;

    let report = HydraulicConnectivityReport {
        total_ports: ports.len(),
        operational_ports,
        hydromill_l08_port_count: l08_count,
        hydromill_l08_intact,
        mooring_berths_total,
        mooring_berths_operational,
        street_intrusions,
        broken_links,
        all_ports_preserved,
    };

    (solved_ports, report)
}

fn port_intruded_by_edge(port: &HydraulicPortSpec, edge: &StreetEdge) -> bool {
    let px = port.position_xyz[0];
    let py = port.position_xyz[1];
    let pz = port.position_xyz[2];
    let min_clear = port.clearance_radius_m + edge.width_q.to_meters() * 0.5;
    for w in edge.waypoints_q.windows(2) {
        let ay = w[0][1].to_meters();
        let by = w[1][1].to_meters();
        let seg_min_y = ay.min(by);
        let seg_max_y = ay.max(by) + 2.5;
        // Elevated bridges passing >= 6 m above a harbor water port do NOT intrude on it.
        if seg_min_y > py + 6.0 || seg_max_y < py - 3.0 {
            continue;
        }
        let d = point_to_segment_distance_2d(
            [px, pz],
            [w[0][0].to_meters(), w[0][2].to_meters()],
            [w[1][0].to_meters(), w[1][2].to_meters()],
        );
        if d < min_clear {
            return true;
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Harbor-to-Acropolis End-to-End Corridor Verification
// ---------------------------------------------------------------------------

fn verify_harbor_to_acropolis_corridor(
    streets: &StreetGraph,
    m: &CorridorMilestoneIds,
) -> (Vec<CorridorLegCheck>, bool, bool) {
    let legs: [(&str, &str, &str); 10] = [
        ("harbor_west_to_bridge_l05", &m.harbor_west_quay_node, &m.bridge_l05_node),
        ("bridge_l05_to_market", &m.bridge_l05_node, &m.market_plaza_node),
        ("harbor_east_to_market", &m.harbor_east_quay_node, &m.market_plaza_node),
        ("market_to_hydromill_l08", &m.market_plaza_node, &m.hydromill_l08_node),
        ("hydromill_l08_to_guild_h3", &m.hydromill_l08_node, &m.guild_h3_node),
        ("guild_h3_to_guild_l13", &m.guild_h3_node, &m.guild_l13_node),
        ("guild_l13_to_inner_rampart_l15", &m.guild_l13_node, &m.inner_rampart_l15_node),
        ("inner_rampart_l15_to_acropolis_l17", &m.inner_rampart_l15_node, &m.acropolis_l17_node),
        ("acropolis_l17_to_spires_l18", &m.acropolis_l17_node, &m.acropolis_l18_node),
        ("acropolis_l17_to_keep_l20", &m.acropolis_l17_node, &m.keep_l20_node),
    ];

    let mut checks = Vec::with_capacity(legs.len() + 2);
    for (name, from, to) in legs {
        checks.push(check_corridor_leg(streets, name, from, to));
    }
    // End-to-end full-capital harbor -> acropolis/keep spans.
    checks.push(check_corridor_leg(
        streets,
        "end_to_end_harbor_west_to_acropolis_l17",
        &m.harbor_west_quay_node,
        &m.acropolis_l17_node,
    ));
    checks.push(check_corridor_leg(
        streets,
        "end_to_end_harbor_west_to_keep_l20",
        &m.harbor_west_quay_node,
        &m.keep_l20_node,
    ));

    let all_ped = checks.iter().all(|c| c.pedestrian_ok);
    let all_cart = checks
        .iter()
        .all(|c| c.cart_ok && c.cart_max_grade <= CART_MAX_GRADE + 1e-6);

    (checks, all_ped, all_cart)
}

fn check_corridor_leg(
    streets: &StreetGraph,
    name: &str,
    from: &str,
    to: &str,
) -> CorridorLegCheck {
    let ped = find_route(streets, from, to, TravelMode::Pedestrian);
    let cart = find_route(streets, from, to, TravelMode::Cart);
    let (ped_ok, ped_len, ped_stairs) = match ped {
        Ok(r) => (true, r.total_horizontal_m, r.uses_stairs),
        Err(_) => (false, 0.0, false),
    };
    let (cart_ok, cart_len, cart_max_grade) = match cart {
        Ok(r) => (!r.uses_stairs && r.max_grade <= CART_MAX_GRADE + 1e-6, r.total_horizontal_m, r.max_grade),
        Err(_) => (false, 0.0, f64::INFINITY),
    };
    CorridorLegCheck {
        leg_name: name.to_string(),
        from_node: from.to_string(),
        to_node: to.to_string(),
        pedestrian_ok: ped_ok,
        pedestrian_length_m: ped_len,
        pedestrian_uses_stairs: ped_stairs,
        cart_ok,
        cart_length_m: cart_len,
        cart_max_grade,
    }
}

// ---------------------------------------------------------------------------
// Internal Geometry, Profile Interpolation & Hashing Helpers
// ---------------------------------------------------------------------------

fn validate_waterfront_domain(spec: &WaterfrontDomainSpec) -> Result<(), ReliefError> {
    if spec.id.trim().is_empty() {
        return Err(invalid_wf("waterfront spec id cannot be empty"));
    }
    if spec.shoreline_polyline_xz.len() < 2 {
        return Err(invalid_wf("waterfront shorelinePolylineXZ requires >= 2 points"));
    }
    if spec.depth_profile.len() < 2 {
        return Err(invalid_wf("waterfront depthProfile requires >= 2 samples"));
    }
    let mut prev_dist = -1.0_f64;
    let mut min_bed = f64::INFINITY;
    let mut max_bed = f64::NEG_INFINITY;
    for s in &spec.depth_profile {
        if !s.distance_from_shore_m.is_finite()
            || s.distance_from_shore_m < 0.0
            || s.distance_from_shore_m <= prev_dist
            || !s.seabed_y_m.is_finite()
            || !s.flow_speed_mps.is_finite()
            || s.flow_speed_mps < 0.0
        {
            return Err(invalid_wf(
                "waterfront depthProfile must have strictly increasing non-negative distances and finite depth/flow",
            ));
        }
        prev_dist = s.distance_from_shore_m;
        min_bed = min_bed.min(s.seabed_y_m);
        max_bed = max_bed.max(s.seabed_y_m);
    }
    if (max_bed - min_bed).abs() <= 1e-4 {
        return Err(invalid_wf(
            "waterfront depthProfile cannot be a flat constant seabed plane",
        ));
    }
    for q in &spec.quays {
        validate_polygon_xz(&q.id, &q.polygon_xz)?;
    }
    Ok(())
}

fn interpolate_depth_profile(profile: &[DepthProfileSample], offshore_dist_m: f64) -> (f64, f64) {
    if profile.is_empty() {
        return (-1.0, 0.15);
    }
    let d = offshore_dist_m.max(0.0);
    if d <= profile[0].distance_from_shore_m {
        return (profile[0].seabed_y_m, profile[0].flow_speed_mps);
    }
    for pair in profile.windows(2) {
        let a = &pair[0];
        let b = &pair[1];
        if d <= b.distance_from_shore_m {
            let span = (b.distance_from_shore_m - a.distance_from_shore_m).max(1e-6);
            let t = smoothstep01(((d - a.distance_from_shore_m) / span).clamp(0.0, 1.0));
            let bed = a.seabed_y_m + (b.seabed_y_m - a.seabed_y_m) * t;
            let vel = a.flow_speed_mps + (b.flow_speed_mps - a.flow_speed_mps) * t;
            return (bed, vel);
        }
    }
    let last = &profile[profile.len() - 1];
    (last.seabed_y_m, last.flow_speed_mps)
}

fn sample_shoreline_z_at_x(polyline: &[[f64; 2]], x: f64) -> f64 {
    if polyline.is_empty() {
        return -280.0;
    }
    if polyline.len() == 1 {
        return polyline[0][1];
    }
    // Sort copy by X ascending to guarantee monotonic piecewise-linear coastal curve interpolation.
    let mut pts: Vec<[f64; 2]> = polyline.to_vec();
    pts.sort_by(|a, b| a[0].total_cmp(&b[0]));
    if x <= pts[0][0] {
        return pts[0][1];
    }
    for w in pts.windows(2) {
        if x <= w[1][0] {
            let dx = w[1][0] - w[0][0];
            if dx.abs() <= 1e-9 {
                return w[0][1];
            }
            let t = ((x - w[0][0]) / dx).clamp(0.0, 1.0);
            return w[0][1] + (w[1][1] - w[0][1]) * t;
        }
    }
    pts[pts.len() - 1][1]
}

fn point_to_polyline_distance_xz(pt: [f64; 2], polyline: &[[f64; 2]]) -> f64 {
    let mut best = f64::INFINITY;
    for seg in polyline.windows(2) {
        let d = point_to_segment_distance_2d(pt, seg[0], seg[1]);
        if d < best {
            best = d;
        }
    }
    best
}

fn point_to_polygon_boundary_distance_xz(pt: [f64; 2], poly: &[[f64; 2]]) -> f64 {
    if poly.len() < 2 {
        return f64::INFINITY;
    }
    let mut best = f64::INFINITY;
    for i in 0..poly.len() {
        let a = poly[i];
        let b = poly[(i + 1) % poly.len()];
        let d = point_to_segment_distance_2d(pt, a, b);
        if d < best {
            best = d;
        }
    }
    best
}

fn polygon_centroid_xz(poly: &[[f64; 2]]) -> [f64; 2] {
    if poly.is_empty() {
        return [0.0, 0.0];
    }
    let mut sx = 0.0;
    let mut sz = 0.0;
    for p in poly {
        sx += p[0];
        sz += p[1];
    }
    [sx / (poly.len() as f64), sz / (poly.len() as f64)]
}

#[inline]
fn smoothstep01(t: f64) -> f64 {
    let c = t.clamp(0.0, 1.0);
    c * c * (3.0 - 2.0 * c)
}

#[inline]
fn q_millim(v: f64) -> i64 {
    if !v.is_finite() {
        0
    } else {
        (v * 1000.0).round() as i64
    }
}

fn hash_str(h: &mut Sha256, s: &str) {
    h.update(&(s.len() as u32).to_le_bytes());
    h.update(s.as_bytes());
}

fn invalid_wf(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

// ===========================================================================
// v0.7.0 Continuous Coastline, Hydro-Connectivity & Signed Shoreline Field
// (`WP-070-R`, Astra Plan Section 8.3 & Section 11)
// ===========================================================================

/// Frozen schema version for v0.7.0 connected water domains (`WP-070-R`).
pub const V07_WATER_DOMAIN_SCHEMA_VERSION: u16 = 1;

/// Domain-separation tag for canonical [`WaterDomain`] SHA-256 digests.
pub const V07_WATER_DOMAIN_DOMAIN_TAG: &[u8] = b"SEED_WATER_DOMAIN_V07";

/// Default minimum valid water depth (`10 mm = 20 Q`) required for a connected water cell.
pub const V07_DEFAULT_MIN_WATER_DEPTH_Q: Q = Q(20);

/// Default horizontal capillary/splash wetness band inland from the shoreline (`3.5 m`).
pub const V07_DEFAULT_WETNESS_BAND_WIDTH_M: f32 = 3.5;

/// Default vertical capillary/wave-runup wetness rise above water datum (`1.25 m`).
pub const V07_DEFAULT_WETNESS_RISE_M: f32 = 1.25;

/// Default near-shore shoreline foam band width (`2.4 m`).
pub const V07_DEFAULT_SHORE_FOAM_WIDTH_M: f32 = 2.4;

/// Default near-shore high-density triangulation collar width (`28.0 m`).
pub const V07_DEFAULT_NEAR_SHORE_BAND_M: f32 = 28.0;

/// Default Beer-Lambert optical absorption reference depth (`6.5 m`).
pub const V07_DEFAULT_MAX_ABSORPTION_DEPTH_M: f32 = 6.5;

/// Hard cell budget guard preventing runaway memory allocation on malformed bounds.
pub const V07_MAX_WATER_DOMAIN_CELLS: usize = 262_144;

/// Minimum sluice open fraction treated as active discharge (matches Godot `SLUICE_DRY_EPSILON`).
pub const V07_SLUICE_DRY_EPSILON: f32 = 0.0001;

/// Semantic category of an authoritative water connectivity seed portal.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WaterPortalKind {
    OpenSea,
    HarborChannel,
    RiverInflow,
    CanalMouth,
    TidalBasin,
    PhysicalFluidLink,
}

impl WaterPortalKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::OpenSea => 0,
            Self::HarborChannel => 1,
            Self::RiverInflow => 2,
            Self::CanalMouth => 3,
            Self::TidalBasin => 4,
            Self::PhysicalFluidLink => 5,
        }
    }
}

/// Authoritative seed portal anchoring valid hydro-connectivity flood-fill for [`WaterDomain`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterPortalSpec {
    pub id: String,
    pub kind: WaterPortalKind,
    pub position_xz: PointQ,
    pub water_surface_y_q: Q,
    pub seed_radius_q: Q,
    pub flow_direction_xz: [f32; 2],
    pub flow_speed_mps: f32,
    pub channel_width_m: f32,
    pub sluice_controlled: bool,
    pub sluice_open_fraction: f32,
}

impl WaterPortalSpec {
    /// Construct a validated open (non-sluice-blocked) water seed portal.
    pub fn new(
        id: impl Into<String>,
        kind: WaterPortalKind,
        position_xz: PointQ,
        water_surface_y_q: Q,
        seed_radius_q: Q,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            position_xz,
            water_surface_y_q,
            seed_radius_q,
            flow_direction_xz: [0.0, 0.0],
            flow_speed_mps: 0.0,
            channel_width_m: 24.0,
            sluice_controlled: false,
            sluice_open_fraction: 1.0,
        }
    }

    /// Return `true` iff this portal is hydrologically open and eligible to seed connected water.
    #[inline]
    pub fn is_open(&self) -> bool {
        !self.sluice_controlled || self.sluice_open_fraction > V07_SLUICE_DRY_EPSILON
    }

    /// Effective discharge speed scaled strictly to `0.0` when a sluice-controlled portal is closed.
    #[inline]
    pub fn effective_flow_speed_mps(&self) -> f32 {
        if !self.is_open() {
            0.0
        } else if self.sluice_controlled {
            self.flow_speed_mps * self.sluice_open_fraction.clamp(0.0, 1.0)
        } else {
            self.flow_speed_mps
        }
    }

    pub fn validate(&self) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "water_portal.id".to_string(),
                reason: "portal id cannot be empty".to_string(),
            });
        }
        if self.seed_radius_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: format!("water_portal.{}.seed_radius_q", self.id),
                reason: format!("seed_radius_q {} must be > 0", self.seed_radius_q.0),
            });
        }
        for (name, v) in [
            ("flow_direction_xz[0]", self.flow_direction_xz[0]),
            ("flow_direction_xz[1]", self.flow_direction_xz[1]),
            ("flow_speed_mps", self.flow_speed_mps),
            ("channel_width_m", self.channel_width_m),
            ("sluice_open_fraction", self.sluice_open_fraction),
        ] {
            if !v.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("water_portal.{}.{}", self.id, name),
                });
            }
        }
        if self.flow_speed_mps < 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("water_portal.{}.flow_speed_mps", self.id),
                reason: format!("flow_speed_mps {} must be >= 0.0", self.flow_speed_mps),
            });
        }
        if self.channel_width_m <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("water_portal.{}.channel_width_m", self.id),
                reason: format!("channel_width_m {} must be > 0.0", self.channel_width_m),
            });
        }
        if !(0.0..=1.0).contains(&self.sluice_open_fraction) {
            return Err(SiteError::OutOfBounds {
                field: format!("water_portal.{}.sluice_open_fraction", self.id),
                reason: format!(
                    "sluice_open_fraction {} must be in [0.0, 1.0]",
                    self.sluice_open_fraction
                ),
            });
        }
        Ok(())
    }
}

/// Structural category of a coastal / harbor waterfront asset checked for seabed seating.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WaterfrontStructureKind {
    Quay,
    Pier,
    Breakwater,
    Seawall,
    Berth,
    BridgePier,
}

impl WaterfrontStructureKind {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::Quay => 0,
            Self::Pier => 1,
            Self::Breakwater => 2,
            Self::Seawall => 3,
            Self::Berth => 4,
            Self::BridgePier => 5,
        }
    }
}

/// Coastal/harbor structural footprint (quay, pier, breakwater, seawall, berth dock, bridge pier)
/// whose solid footing must seat cleanly on authoritative seabed bearing (`<= 25 mm` gap).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterfrontStructureSpec {
    pub id: String,
    pub kind: WaterfrontStructureKind,
    pub footprint: Vec<PointQ>,
    pub deck_y_q: Q,
    pub footing_base_y_q: Q,
    pub blocks_water_flow: bool,
    pub max_seating_gap_q: Q,
    pub required_berth_depth_m: Option<f32>,
    pub owner_id: u64,
}

impl WaterfrontStructureSpec {
    #[inline]
    pub fn effective_owner_id(&self) -> u64 {
        if self.owner_id != 0 {
            self.owner_id
        } else {
            stable_owner_id(&self.id)
        }
    }

    pub fn validate(&self) -> Result<(), SiteError> {
        if self.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_structure.id".to_string(),
                reason: "structure id cannot be empty".to_string(),
            });
        }
        validate_polygon_q(&self.id, &self.footprint)?;
        if self.footing_base_y_q > self.deck_y_q {
            return Err(SiteError::OutOfBounds {
                field: format!("waterfront_structure.{}.footing_base_y_q", self.id),
                reason: format!(
                    "footing_base_y_q {} cannot exceed deck_y_q {}",
                    self.footing_base_y_q.0, self.deck_y_q.0
                ),
            });
        }
        if self.max_seating_gap_q.0 < 0 || self.max_seating_gap_q > V07_MAX_BEARING_GAP_Q {
            return Err(SiteError::OutOfBounds {
                field: format!("waterfront_structure.{}.max_seating_gap_q", self.id),
                reason: format!(
                    "max_seating_gap_q {} must be in [0, {}] (<= 25 mm)",
                    self.max_seating_gap_q.0, V07_MAX_BEARING_GAP_Q.0
                ),
            });
        }
        if let Some(d) = self.required_berth_depth_m {
            if !d.is_finite() || d < 0.0 {
                return Err(SiteError::OutOfBounds {
                    field: format!("waterfront_structure.{}.required_berth_depth_m", self.id),
                    reason: format!("required_berth_depth_m {d} must be finite >= 0.0"),
                });
            }
        }
        Ok(())
    }
}

/// Authoritative boundary, seed-portal, structure-contact, and protected-fluid specification
/// consumed by [`build_connected_water_domain`] (`WP-070-R`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterfrontSpec {
    pub domain_id: String,
    pub bounds: BoundsXZ,
    pub cell_size_q: Q,
    pub water_datum_y_q: Q,
    pub min_water_depth_q: Q,
    pub sample_layer: SurfaceLayer,
    pub expected_revision: Option<u64>,
    pub wetness_band_width_m: f32,
    pub wetness_rise_m: f32,
    pub shore_foam_width_m: f32,
    pub near_shore_refinement_band_m: f32,
    pub max_absorption_depth_m: f32,
    pub seed_portals: Vec<WaterPortalSpec>,
    pub structures: Vec<WaterfrontStructureSpec>,
    pub protected_fluid_volumes: Vec<ProtectedVolume>,
    pub use_eight_way_connectivity: bool,
    pub reject_floating_structures: bool,
}

impl WaterfrontSpec {
    /// Construct a default strict v0.7 [`WaterfrontSpec`] anchored to `bounds`, `cell_size_q`,
    /// `water_datum_y_q`, and authoritative `seed_portals`.
    pub fn new(
        domain_id: impl Into<String>,
        bounds: BoundsXZ,
        cell_size_q: Q,
        water_datum_y_q: Q,
        seed_portals: Vec<WaterPortalSpec>,
    ) -> Self {
        Self {
            domain_id: domain_id.into(),
            bounds,
            cell_size_q,
            water_datum_y_q,
            min_water_depth_q: V07_DEFAULT_MIN_WATER_DEPTH_Q,
            sample_layer: SurfaceLayer::Engineered,
            expected_revision: None,
            wetness_band_width_m: V07_DEFAULT_WETNESS_BAND_WIDTH_M,
            wetness_rise_m: V07_DEFAULT_WETNESS_RISE_M,
            shore_foam_width_m: V07_DEFAULT_SHORE_FOAM_WIDTH_M,
            near_shore_refinement_band_m: V07_DEFAULT_NEAR_SHORE_BAND_M,
            max_absorption_depth_m: V07_DEFAULT_MAX_ABSORPTION_DEPTH_M,
            seed_portals,
            structures: Vec::new(),
            protected_fluid_volumes: Vec::new(),
            use_eight_way_connectivity: false,
            reject_floating_structures: true,
        }
    }

    /// Build a v0.7 [`WaterfrontSpec`] directly from the authoritative Capital v0.6
    /// [`CompositionSpec`] and [`CapitalWaterfrontPlanV06`] (consuming `v07Continuity` when
    /// present, and preserving all protected Hydro-Mill/fluid volumes verbatim).
    pub fn from_capital_waterfront_v06(
        comp: &CompositionSpec,
        plan: &CapitalWaterfrontPlanV06,
    ) -> Result<Self, SiteError> {
        plan.validate_against_composition(comp)?;
        let wf = comp
            .waterfronts
            .iter()
            .find(|w| w.id == plan.waterfront_id)
            .ok_or_else(|| SiteError::OutOfBounds {
                field: "waterfront_id".to_string(),
                reason: format!("waterfront '{}' not found in CompositionSpec", plan.waterfront_id),
            })?;

        let b = plan.shoreline.harbor_bounds_xz;
        let bounds = BoundsXZ::from_meters(b[0], b[1], b[2], b[3])?;
        let cell_size_q = meters_to_q(plan.shoreline.bathymetry_cell_size_m)?;
        let water_datum_y_q = meters_to_q(wf.reflection_foam.water_datum_y_m)?;

        let mut seed_portals = Vec::new();
        let mut structures = Vec::new();

        if let Some(ref v07) = plan.v07_continuity {
            for p in &v07.seed_portals {
                seed_portals.push(WaterPortalSpec {
                    id: p.id.clone(),
                    kind: p.kind,
                    position_xz: PointQ::from_meters(p.position_xz[0], p.position_xz[1])?,
                    water_surface_y_q: meters_to_q(p.water_surface_y_m)?,
                    seed_radius_q: meters_to_q(p.seed_radius_m)?,
                    flow_direction_xz: [p.flow_direction_xz[0] as f32, p.flow_direction_xz[1] as f32],
                    flow_speed_mps: p.flow_speed_mps as f32,
                    channel_width_m: p.channel_width_m as f32,
                    sluice_controlled: p.sluice_controlled,
                    sluice_open_fraction: p.sluice_open_fraction as f32,
                });
            }
            for st in &v07.seawall_breakwaters {
                let mut footprint = Vec::with_capacity(st.polygon_xz.len());
                for pt in &st.polygon_xz {
                    footprint.push(PointQ::from_meters(pt[0], pt[1])?);
                }
                structures.push(WaterfrontStructureSpec {
                    id: st.id.clone(),
                    kind: st.kind,
                    footprint,
                    deck_y_q: meters_to_q(st.deck_y_m)?,
                    footing_base_y_q: meters_to_q(st.footing_base_y_m)?,
                    blocks_water_flow: st.blocks_water_flow,
                    max_seating_gap_q: meters_to_q(st.max_seating_gap_m)?
                        .min(V07_MAX_BEARING_GAP_Q),
                    required_berth_depth_m: st.required_berth_depth_m.map(|v| v as f32),
                    owner_id: stable_owner_id(&st.id),
                });
            }
        }

        if seed_portals.is_empty() {
            seed_portals.push(WaterPortalSpec::new(
                "portal_l01_seagate_channel",
                WaterPortalKind::HarborChannel,
                PointQ::from_meters(plan.shoreline.sea_gate_channel_center_x_m, -8.0)?,
                water_datum_y_q,
                meters_to_q(48.0)?,
            ));
            for inf in &plan.shoreline.river_inflows {
                seed_portals.push(WaterPortalSpec {
                    id: format!("portal_{}", inf.id),
                    kind: WaterPortalKind::RiverInflow,
                    position_xz: PointQ::from_meters(inf.position_xz[0], inf.position_xz[1])?,
                    water_surface_y_q: water_datum_y_q,
                    seed_radius_q: meters_to_q((inf.channel_width_m * 0.75).max(12.0))?,
                    flow_direction_xz: [
                        inf.flow_direction_xz[0] as f32,
                        inf.flow_direction_xz[1] as f32,
                    ],
                    flow_speed_mps: inf.flow_speed_mps as f32,
                    channel_width_m: inf.channel_width_m as f32,
                    sluice_controlled: false,
                    sluice_open_fraction: 1.0,
                });
            }
        }

        let existing_ids: BTreeSet<String> = structures.iter().map(|s| s.id.clone()).collect();
        for q in &wf.quays {
            if existing_ids.contains(&q.id) {
                continue;
            }
            let mut footprint = Vec::with_capacity(q.polygon_xz.len());
            for pt in &q.polygon_xz {
                footprint.push(PointQ::from_meters(pt[0], pt[1])?);
            }
            structures.push(WaterfrontStructureSpec {
                id: q.id.clone(),
                kind: WaterfrontStructureKind::Quay,
                footprint,
                deck_y_q: meters_to_q(q.deck_y_m)?,
                footing_base_y_q: meters_to_q(wf.reflection_foam.water_datum_y_m - q.berth_depth_m - 1.5)?,
                blocks_water_flow: true,
                max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
                required_berth_depth_m: Some(q.berth_depth_m as f32),
                owner_id: stable_owner_id(&q.id),
            });
        }
        for p in &plan.shoreline.stone_piers {
            if existing_ids.contains(&p.id) {
                continue;
            }
            let mut footprint = Vec::with_capacity(p.polygon_xz.len());
            for pt in &p.polygon_xz {
                footprint.push(PointQ::from_meters(pt[0], pt[1])?);
            }
            structures.push(WaterfrontStructureSpec {
                id: p.id.clone(),
                kind: WaterfrontStructureKind::Pier,
                footprint,
                deck_y_q: meters_to_q(p.deck_y_m)?,
                footing_base_y_q: meters_to_q(
                    wf.reflection_foam.water_datum_y_m - p.target_berth_depth_m - 1.5,
                )?,
                blocks_water_flow: false,
                max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
                required_berth_depth_m: Some(p.target_berth_depth_m as f32),
                owner_id: stable_owner_id(&p.id),
            });
        }

        let mut merged_vols: BTreeMap<String, ProtectedVolume> = BTreeMap::new();
        for v in &comp.protected_volumes {
            merged_vols.insert(v.id.clone(), v.clone());
        }
        for v in &plan.shoreline.protected_volumes {
            merged_vols.insert(v.id.clone(), v.clone());
        }

        let mut spec = Self::new(
            wf.id.clone(),
            bounds,
            cell_size_q,
            water_datum_y_q,
            seed_portals,
        );
        spec.structures = structures;
        spec.protected_fluid_volumes = merged_vols.into_values().collect();
        spec.shore_foam_width_m = wf.reflection_foam.shore_foam_width_m as f32;
        spec.max_absorption_depth_m = wf.reflection_foam.max_absorption_depth_m as f32;
        if let Some(ref v07) = plan.v07_continuity {
            spec.wetness_band_width_m = v07.wetness_band_width_m as f32;
            spec.wetness_rise_m = v07.wetness_rise_m as f32;
            spec.shore_foam_width_m = v07.shore_foam_width_m as f32;
            spec.near_shore_refinement_band_m = v07.near_shore_refinement_band_m as f32;
            spec.min_water_depth_q = meters_to_q(v07.min_water_depth_m)?;
        }
        spec.validate()?;
        Ok(spec)
    }

    /// Strictly validate bounds, resolution, non-visual layer, portals, structures, and volumes.
    pub fn validate(&self) -> Result<(), SiteError> {
        if self.domain_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_spec.domain_id".to_string(),
                reason: "domain_id cannot be empty".to_string(),
            });
        }
        if !self.sample_layer.is_bearing_eligible() {
            return Err(SiteError::InvalidLayerForBearing {
                layer: self.sample_layer,
            });
        }
        self.bounds.validate()?;
        if self.cell_size_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_spec.cell_size_q".to_string(),
                reason: format!("cell_size_q {} must be > 0", self.cell_size_q.0),
            });
        }
        if self.min_water_depth_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_spec.min_water_depth_q".to_string(),
                reason: format!(
                    "min_water_depth_q {} must be > 0 so D(x,z) > 0",
                    self.min_water_depth_q.0
                ),
            });
        }
        for (name, v, min_v) in [
            ("wetness_band_width_m", self.wetness_band_width_m, 0.05),
            ("wetness_rise_m", self.wetness_rise_m, 0.05),
            ("shore_foam_width_m", self.shore_foam_width_m, 0.1),
            ("near_shore_refinement_band_m", self.near_shore_refinement_band_m, 0.5),
            ("max_absorption_depth_m", self.max_absorption_depth_m, 0.5),
        ] {
            if !v.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("waterfront_spec.{name}"),
                });
            }
            if v < min_v {
                return Err(SiteError::OutOfBounds {
                    field: format!("waterfront_spec.{name}"),
                    reason: format!("{name} {v} must be >= {min_v}"),
                });
            }
        }
        if self.seed_portals.is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_spec.seed_portals".to_string(),
                reason: "at least one authoritative water seed portal is required".to_string(),
            });
        }
        let mut seen_portals = BTreeSet::new();
        for p in &self.seed_portals {
            p.validate()?;
            if !seen_portals.insert(p.id.as_str()) {
                return Err(SiteError::OutOfBounds {
                    field: "waterfront_spec.seed_portals".to_string(),
                    reason: format!("duplicate seed portal id '{}'", p.id),
                });
            }
        }
        let mut seen_structs = BTreeSet::new();
        for s in &self.structures {
            s.validate()?;
            if !seen_structs.insert(s.id.as_str()) {
                return Err(SiteError::OutOfBounds {
                    field: "waterfront_spec.structures".to_string(),
                    reason: format!("duplicate waterfront structure id '{}'", s.id),
                });
            }
        }
        for vol in &self.protected_fluid_volumes {
            vol.validate()?;
        }

        let (w, h) = self.grid_dimensions()?;
        let total = (w as usize).saturating_mul(h as usize);
        if total == 0 || total > V07_MAX_WATER_DOMAIN_CELLS {
            return Err(SiteError::OutOfBounds {
                field: "waterfront_spec.grid_cells".to_string(),
                reason: format!(
                    "grid size {w}x{h} ({total} cells) outside [1, {V07_MAX_WATER_DOMAIN_CELLS}]"
                ),
            });
        }
        Ok(())
    }

    fn grid_dimensions(&self) -> Result<(u32, u32), SiteError> {
        let step = u64::try_from(self.cell_size_q.0).map_err(|_| SiteError::OutOfBounds {
            field: "waterfront_spec.cell_size_q".to_string(),
            reason: "cell_size_q must be positive".to_string(),
        })?;
        let w_u64 = self.bounds.width_u64_q().div_ceil(step).max(2);
        let h_u64 = self.bounds.depth_u64_q().div_ceil(step).max(2);
        let w = u32::try_from(w_u64).map_err(|_| SiteError::OutOfBounds {
            field: "waterfront_spec.width".to_string(),
            reason: "grid width overflow".to_string(),
        })?;
        let h = u32::try_from(h_u64).map_err(|_| SiteError::OutOfBounds {
            field: "waterfront_spec.height".to_string(),
            reason: "grid height overflow".to_string(),
        })?;
        Ok((w, h))
    }
}

/// Authoritative hydro-connectivity state of every cell in a v0.7 [`WaterDomain`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WaterDomainCellState {
    DryLand,
    ConnectedWater,
    StructureBlocked,
    IsolatedDryDepression,
    ProtectedFluid,
}

impl WaterDomainCellState {
    #[inline]
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::DryLand => 0,
            Self::ConnectedWater => 1,
            Self::StructureBlocked => 2,
            Self::IsolatedDryDepression => 3,
            Self::ProtectedFluid => 4,
        }
    }

    #[inline]
    pub const fn is_connected_water(self) -> bool {
        matches!(self, Self::ConnectedWater)
    }
}

/// Extracted boundary cell sitting directly along the authoritative connected shoreline contour.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ShorelineContourCell {
    pub ix: u32,
    pub iz: u32,
    pub center_xz_m: [f64; 2],
    pub contour_xz_m: [f64; 2],
    pub normal_to_water_xz: [f32; 2],
    pub seabed_y_m: f32,
    pub water_depth_m: f32,
    pub is_structure_edge: bool,
}

/// Sub-cell Marching Squares zero-contour shoreline segment extracted from the unified seabed/depth
/// field (`phi = 0`).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ShorelineContourSegment {
    pub a_xz_m: [f64; 2],
    pub b_xz_m: [f64; 2],
    pub normal_to_water_xz: [f32; 2],
    pub is_structure_edge: bool,
}

/// Seabed seating & adjacent berth depth verification record for one coastal structure
/// (quay, pier, breakwater, seawall, berth dock, bridge pier).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterfrontStructureContact {
    pub id: String,
    pub kind: WaterfrontStructureKind,
    pub grounded: bool,
    pub max_seating_gap_q: Q,
    pub min_embedment_q: Q,
    pub seabed_min_y_q: Q,
    pub seabed_max_y_q: Q,
    pub sample_count: usize,
    pub floating_sample_count: usize,
    pub adjacent_water_depth_m: f32,
    pub berth_depth_ok: bool,
    pub support_source: BearingSourceKind,
}

/// Unified bilinearly sampled v0.7 water-domain query at world `(x_m, z_m)`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct WaterDomainSample {
    pub seabed_y_m: f32,
    pub water_surface_y_m: f32,
    pub water_depth_m: f32,
    /// Signed shoreline distance in meters (`> 0` open water, `0` shoreline contour, `< 0` dry land).
    pub signed_shore_distance_m: f32,
    pub wetness_01: f32,
    pub shore_foam_01: f32,
    pub pier_foam_01: f32,
    pub velocity_xz_mps: [f32; 2],
    pub connected_wet: bool,
    pub cell_state: WaterDomainCellState,
}

/// Aggregate statistical proof of hydro-connectivity, zero dry-land leakage, and bathymetry health.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterDomainStats {
    pub wet_cell_count: usize,
    pub dry_cell_count: usize,
    pub structure_blocked_cell_count: usize,
    pub isolated_depression_cell_count: usize,
    pub protected_fluid_cell_count: usize,
    pub contour_cell_count: usize,
    pub contour_segment_count: usize,
    pub wet_rock_band_cell_count: usize,
    /// Must strictly be `0`: count of any non-connected cell leaking `water_depth_m > 0.0`.
    pub dry_leak_cell_count: usize,
    pub min_depth_m: f32,
    pub max_depth_m: f32,
    pub mean_depth_m: f32,
    pub depth_stddev_m: f32,
    pub max_flow_speed_mps: f32,
    pub is_non_constant: bool,
}

/// Single authoritative v0.7 continuous coastline & connected water domain (`WP-070-R`).
///
/// Seabed height, hydro-connectivity mask, water depth `D(x,z) = max(0, H_water - H_bed)`,
/// sub-cell shoreline contour, signed shoreline distance field, capillary wetness band, shoreline
/// foam, and berth/pier/breakwater/seawall seabed seating contacts are ALL derived from ONE
/// authoritative `SiteSurface` query pass.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WaterDomain {
    pub domain_id: String,
    pub schema_version: u16,
    pub site_revision: u64,
    pub sample_layer: SurfaceLayer,
    pub bounds: BoundsXZ,
    pub cell_size_q: Q,
    pub cell_size_m: f64,
    pub width: u32,
    pub height: u32,
    pub water_datum_y_q: Q,
    pub water_datum_y_m: f64,
    pub wetness_band_width_m: f32,
    pub wetness_rise_m: f32,
    pub shore_foam_width_m: f32,
    pub near_shore_refinement_band_m: f32,
    pub max_absorption_depth_m: f32,
    pub seabed_y_m: Vec<f32>,
    pub water_depth_m: Vec<f32>,
    /// Exact Euclidean signed shoreline distance (`> 0` connected water, `0` contour, `< 0` dry land).
    pub signed_shore_distance_m: Vec<f32>,
    pub wetness_01: Vec<f32>,
    pub shore_foam_01: Vec<f32>,
    pub pier_foam_01: Vec<f32>,
    pub velocity_x_mps: Vec<f32>,
    pub velocity_z_mps: Vec<f32>,
    pub connected_wet_mask: Vec<bool>,
    pub cell_states: Vec<WaterDomainCellState>,
    pub contour_cells: Vec<ShorelineContourCell>,
    pub contour_segments: Vec<ShorelineContourSegment>,
    pub structure_contacts: Vec<WaterfrontStructureContact>,
    pub all_structures_grounded: bool,
    pub active_portal_ids: Vec<String>,
    pub closed_sluice_portal_ids: Vec<String>,
    pub stats: WaterDomainStats,
}

impl WaterDomain {
    /// Exact quantized XZ center `(x_q, z_q)` of grid cell `(ix, iz)`.
    #[inline]
    pub fn cell_center_q(&self, ix: u32, iz: u32) -> PointQ {
        cell_center_q_for_bounds(self.bounds, self.cell_size_q, ix, iz)
    }

    /// World-space meter center `[x_m, z_m]` of grid cell `(ix, iz)`.
    #[inline]
    pub fn cell_center_m(&self, ix: u32, iz: u32) -> [f64; 2] {
        self.cell_center_q(ix, iz).to_meters()
    }

    /// Sample exact grid cell `(ix, iz)`.
    pub fn get_cell(&self, ix: u32, iz: u32) -> Option<WaterDomainSample> {
        if ix >= self.width || iz >= self.height {
            return None;
        }
        let idx = (iz as usize) * (self.width as usize) + (ix as usize);
        Some(WaterDomainSample {
            seabed_y_m: self.seabed_y_m[idx],
            water_surface_y_m: self.water_datum_y_m as f32,
            water_depth_m: self.water_depth_m[idx],
            signed_shore_distance_m: self.signed_shore_distance_m[idx],
            wetness_01: self.wetness_01[idx],
            shore_foam_01: self.shore_foam_01[idx],
            pier_foam_01: self.pier_foam_01[idx],
            velocity_xz_mps: [self.velocity_x_mps[idx], self.velocity_z_mps[idx]],
            connected_wet: self.connected_wet_mask[idx],
            cell_state: self.cell_states[idx],
        })
    }

    /// Sample authoritative seabed, depth, signed shoreline distance, wetness, foam, and
    /// connectivity at world coordinate `(x_m, z_m)`. Strictly guarantees `water_depth_m == 0.0`
    /// whenever the containing cell is not hydrologically connected.
    pub fn sample_world(&self, x_m: f64, z_m: f64) -> Option<WaterDomainSample> {
        let b = self.bounds.to_meters();
        if !x_m.is_finite()
            || !z_m.is_finite()
            || x_m < b[0]
            || x_m > b[2]
            || z_m < b[1]
            || z_m > b[3]
            || self.width == 0
            || self.height == 0
        {
            return None;
        }
        let fx = ((x_m - b[0]) / self.cell_size_m - 0.5).clamp(0.0, (self.width - 1) as f64);
        let fz = ((z_m - b[1]) / self.cell_size_m - 0.5).clamp(0.0, (self.height - 1) as f64);

        let x0 = fx.floor() as u32;
        let z0 = fz.floor() as u32;
        let x1 = (x0 + 1).min(self.width - 1);
        let z1 = (z0 + 1).min(self.height - 1);
        let tx = (fx - f64::from(x0)) as f32;
        let tz = (fz - f64::from(z0)) as f32;

        let i00 = (z0 as usize) * (self.width as usize) + (x0 as usize);
        let i10 = (z0 as usize) * (self.width as usize) + (x1 as usize);
        let i01 = (z1 as usize) * (self.width as usize) + (x0 as usize);
        let i11 = (z1 as usize) * (self.width as usize) + (x1 as usize);

        let bilerp = |arr: &[f32]| -> f32 {
            let a = arr[i00] + (arr[i10] - arr[i00]) * tx;
            let b = arr[i01] + (arr[i11] - arr[i01]) * tx;
            a + (b - a) * tz
        };

        let nx = fx.round().clamp(0.0, (self.width - 1) as f64) as u32;
        let nz = fz.round().clamp(0.0, (self.height - 1) as f64) as u32;
        let nidx = (nz as usize) * (self.width as usize) + (nx as usize);

        let connected_wet = self.connected_wet_mask[nidx];
        let cell_state = self.cell_states[nidx];
        let seabed_y_m = bilerp(&self.seabed_y_m);
        let water_depth_m = if connected_wet {
            bilerp(&self.water_depth_m).max(0.0)
        } else {
            0.0
        };

        Some(WaterDomainSample {
            seabed_y_m,
            water_surface_y_m: self.water_datum_y_m as f32,
            water_depth_m,
            signed_shore_distance_m: bilerp(&self.signed_shore_distance_m),
            wetness_01: bilerp(&self.wetness_01).clamp(0.0, 1.0),
            shore_foam_01: if connected_wet {
                bilerp(&self.shore_foam_01).clamp(0.0, 1.0)
            } else {
                0.0
            },
            pier_foam_01: if connected_wet {
                bilerp(&self.pier_foam_01).clamp(0.0, 1.0)
            } else {
                0.0
            },
            velocity_xz_mps: if connected_wet {
                [bilerp(&self.velocity_x_mps), bilerp(&self.velocity_z_mps)]
            } else {
                [0.0, 0.0]
            },
            connected_wet,
            cell_state,
        })
    }

    /// Fast connectivity predicate confirming whether `(x_m, z_m)` belongs to valid connected water.
    #[inline]
    pub fn is_connected_water_at(&self, x_m: f64, z_m: f64) -> bool {
        self.sample_world(x_m, z_m)
            .is_some_and(|s| s.connected_wet && s.water_depth_m > 0.0)
    }

    /// Compute an order-invariant canonical SHA-256 digest of this [`WaterDomain`].
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(V07_WATER_DOMAIN_DOMAIN_TAG);
        hash_str(&mut h, &self.domain_id);
        h.update(&self.schema_version.to_le_bytes());
        h.update(&self.site_revision.to_le_bytes());
        h.update(&[self.sample_layer.as_u8()]);
        h.update(&self.bounds.min_x_q.0.to_le_bytes());
        h.update(&self.bounds.min_z_q.0.to_le_bytes());
        h.update(&self.bounds.max_x_q.0.to_le_bytes());
        h.update(&self.bounds.max_z_q.0.to_le_bytes());
        h.update(&self.cell_size_q.0.to_le_bytes());
        h.update(&self.water_datum_y_q.0.to_le_bytes());
        h.update(&self.width.to_le_bytes());
        h.update(&self.height.to_le_bytes());

        for idx in 0..self.cell_states.len() {
            h.update(&[
                self.cell_states[idx].as_u8(),
                u8::from(self.connected_wet_mask[idx]),
            ]);
            h.update(&q_millim(f64::from(self.seabed_y_m[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.water_depth_m[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.signed_shore_distance_m[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.wetness_01[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.shore_foam_01[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.pier_foam_01[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.velocity_x_mps[idx])).to_le_bytes());
            h.update(&q_millim(f64::from(self.velocity_z_mps[idx])).to_le_bytes());
        }

        h.update(&(self.contour_segments.len() as u64).to_le_bytes());
        for seg in &self.contour_segments {
            h.update(&q_millim(seg.a_xz_m[0]).to_le_bytes());
            h.update(&q_millim(seg.a_xz_m[1]).to_le_bytes());
            h.update(&q_millim(seg.b_xz_m[0]).to_le_bytes());
            h.update(&q_millim(seg.b_xz_m[1]).to_le_bytes());
            h.update(&[u8::from(seg.is_structure_edge)]);
        }

        h.update(&(self.structure_contacts.len() as u64).to_le_bytes());
        for sc in &self.structure_contacts {
            hash_str(&mut h, &sc.id);
            h.update(&[
                sc.kind.as_u8(),
                u8::from(sc.grounded),
                u8::from(sc.berth_depth_ok),
                sc.support_source.as_u8(),
            ]);
            h.update(&sc.max_seating_gap_q.0.to_le_bytes());
            h.update(&sc.min_embedment_q.0.to_le_bytes());
            h.update(&q_millim(f64::from(sc.adjacent_water_depth_m)).to_le_bytes());
        }

        h.update(&(self.active_portal_ids.len() as u64).to_le_bytes());
        for pid in &self.active_portal_ids {
            hash_str(&mut h, pid);
        }
        h.update(&(self.closed_sluice_portal_ids.len() as u64).to_le_bytes());
        for pid in &self.closed_sluice_portal_ids {
            hash_str(&mut h, pid);
        }
        h.update(&[u8::from(self.all_structures_grounded)]);
        h.finalize()
    }

    #[inline]
    pub fn canonical_digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }
}

/// Canonical `WP-070-R` Rust entry point: builds a unified, hydrologically connected water domain,
/// sub-cell shoreline contour, exact Euclidean signed shoreline distance field, wetness/foam band,
/// and grounded berth/pier/breakwater/seawall contact verification from ONE authoritative
/// [`SiteSurface`] source.
///
/// Hard engineering guarantees:
/// 1. Rejects [`SurfaceLayer::Visual`] (`SiteError::InvalidLayerForBearing`).
/// 2. Zero dry-land water leakage: water depth `D(x,z) = max(0, H_water - H_bed)` is emitted ONLY
///    for cells reachable via hydro-connectivity flood-fill from open authoritative `seed_portals`
///    and outside solid flow-blocking structures & protected physical-fluid volumes.
/// 3. Berths, piers, breakwaters, seawalls, quays, and bridge piers are verified for solid seabed
///    seating via [`query_verified_bearing`] (zero floating docks/seawalls).
/// 4. Protected physical fluid volumes (`Hydro-Mill L08` flumes/sluices/waterwheels/buckets) are
///    never overlaid with static visual water sheets.
/// 5. 100% deterministic and invariant to input portal/structure/volume slice ordering.
pub fn build_connected_water_domain(
    surface: &dyn SiteSurface,
    boundary: &WaterfrontSpec,
) -> Result<WaterDomain, SiteError> {
    boundary.validate()?;

    let (width, height) = boundary.grid_dimensions()?;
    let total = (width as usize) * (height as usize);
    let cell_size_m = q_to_meters(boundary.cell_size_q);
    let datum_m = q_to_meters(boundary.water_datum_y_q);
    let min_depth_m = q_to_meters(boundary.min_water_depth_q);

    // Canonicalize order-independent input collections so digests and flood-fill order are 100%
    // input-permutation invariant.
    let mut portals_sorted: Vec<&WaterPortalSpec> = boundary.seed_portals.iter().collect();
    portals_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut structures_sorted: Vec<&WaterfrontStructureSpec> = boundary.structures.iter().collect();
    structures_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    let mut protected_sorted: Vec<&ProtectedVolume> =
        boundary.protected_fluid_volumes.iter().collect();
    protected_sorted.sort_by(|a, b| a.id.cmp(&b.id));

    // 1. Sample authoritative seabed elevation from `surface` for every grid cell.
    let mut seabed_y_q = vec![Q::ZERO; total];
    let mut seabed_y_m = vec![0.0_f32; total];
    let mut blocked_by_structure = vec![false; total];
    let mut protected_fluid_mask = vec![false; total];
    let mut site_revision: u64 = 0;

    for iz in 0..height {
        for ix in 0..width {
            let idx = (iz as usize) * (width as usize) + (ix as usize);
            let center_q = cell_center_q_for_bounds(boundary.bounds, boundary.cell_size_q, ix, iz);
            let sample = surface.sample(center_q.x_q, center_q.z_q, boundary.sample_layer)?;
            if let Some(expected_rev) = boundary.expected_revision {
                if sample.revision != expected_rev {
                    return Err(SiteError::RevisionMismatch {
                        expected: SiteRevision {
                            seed: 0,
                            terrain_revision: expected_rev,
                            composition_revision: 0,
                            schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
                        },
                        actual: SiteRevision {
                            seed: 0,
                            terrain_revision: sample.revision,
                            composition_revision: 0,
                            schema_version: V07_SITE_CONTRACT_SCHEMA_VERSION,
                        },
                    });
                }
            }
            if site_revision == 0 {
                site_revision = sample.revision;
            }

            let bed_q = match boundary.sample_layer {
                SurfaceLayer::Natural => sample.natural_y_q,
                SurfaceLayer::Engineered | SurfaceLayer::Bearing | SurfaceLayer::Visual => {
                    sample.engineered_y_q
                }
            };
            seabed_y_q[idx] = bed_q;
            seabed_y_m[idx] = q_to_meters(bed_q) as f32;

            // Mark solid flow-blocking coastal structures (quays, seawalls, breakwaters).
            for st in &structures_sorted {
                if st.blocks_water_flow && point_in_polygon_q(center_q, &st.footprint) {
                    blocked_by_structure[idx] = true;
                    // Solid structure top defines effective barrier height above water datum.
                    let deck_m = q_to_meters(st.deck_y_q) as f32;
                    if deck_m > seabed_y_m[idx] {
                        seabed_y_m[idx] = deck_m;
                    }
                    break;
                }
            }

            // Protect authoritative physical fluid zones (e.g. Hydro-Mill MPM flumes, sluices,
            // waterwheel troughs) so static water sheets NEVER overlay live fluid physics.
            let center_m = center_q.to_meters();
            for vol in &protected_sorted {
                if is_hydro_fluid_protected_volume(vol)
                    && vol.contains_point(center_m[0], datum_m, center_m[1])
                {
                    protected_fluid_mask[idx] = true;
                    break;
                }
            }
        }
    }

    // 2. Flood-fill hydro-connectivity strictly from open authoritative seed portals.
    let mut active_portal_ids = Vec::new();
    let mut closed_sluice_portal_ids = Vec::new();
    let mut connected_wet_mask = vec![false; total];
    let mut queue: VecDeque<(u32, u32)> = VecDeque::new();

    for portal in &portals_sorted {
        if !portal.is_open() {
            closed_sluice_portal_ids.push(portal.id.clone());
            continue;
        }
        active_portal_ids.push(portal.id.clone());

        let radius_m = q_to_meters(portal.seed_radius_q);
        let p_m = portal.position_xz.to_meters();
        let b_m = boundary.bounds.to_meters();

        let min_ix = (((p_m[0] - radius_m - b_m[0]) / cell_size_m).floor() as i64)
            .clamp(0, i64::from(width) - 1) as u32;
        let max_ix = (((p_m[0] + radius_m - b_m[0]) / cell_size_m).ceil() as i64)
            .clamp(0, i64::from(width) - 1) as u32;
        let min_iz = (((p_m[1] - radius_m - b_m[1]) / cell_size_m).floor() as i64)
            .clamp(0, i64::from(height) - 1) as u32;
        let max_iz = (((p_m[1] + radius_m - b_m[1]) / cell_size_m).ceil() as i64)
            .clamp(0, i64::from(height) - 1) as u32;

        let radius_sq = radius_m * radius_m + 1e-6;
        let mut seeded_any = false;

        for iz in min_iz..=max_iz {
            for ix in min_ix..=max_ix {
                let idx = (iz as usize) * (width as usize) + (ix as usize);
                if connected_wet_mask[idx]
                    || blocked_by_structure[idx]
                    || protected_fluid_mask[idx]
                {
                    continue;
                }
                let cm = cell_center_q_for_bounds(boundary.bounds, boundary.cell_size_q, ix, iz)
                    .to_meters();
                let dx = cm[0] - p_m[0];
                let dz = cm[1] - p_m[1];
                if dx * dx + dz * dz > radius_sq {
                    continue;
                }
                let raw_depth_q = boundary.water_datum_y_q.saturating_sub(seabed_y_q[idx]);
                if raw_depth_q >= boundary.min_water_depth_q {
                    connected_wet_mask[idx] = true;
                    queue.push_back((ix, iz));
                    seeded_any = true;
                }
            }
        }

        // If portal center is inside bounds and radius was smaller than half a cell, test exact
        // containing cell so thin canal mouths seed deterministically.
        if !seeded_any && boundary.bounds.contains_point(portal.position_xz) {
            let ix = (((p_m[0] - b_m[0]) / cell_size_m).floor() as i64)
                .clamp(0, i64::from(width) - 1) as u32;
            let iz = (((p_m[1] - b_m[1]) / cell_size_m).floor() as i64)
                .clamp(0, i64::from(height) - 1) as u32;
            let idx = (iz as usize) * (width as usize) + (ix as usize);
            if !connected_wet_mask[idx]
                && !blocked_by_structure[idx]
                && !protected_fluid_mask[idx]
                && boundary.water_datum_y_q.saturating_sub(seabed_y_q[idx])
                    >= boundary.min_water_depth_q
            {
                connected_wet_mask[idx] = true;
                queue.push_back((ix, iz));
            }
        }
    }

    let dirs_4: [(i32, i32); 4] = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    let dirs_8: [(i32, i32); 8] = [
        (-1, 0),
        (1, 0),
        (0, -1),
        (0, 1),
        (-1, -1),
        (1, -1),
        (-1, 1),
        (1, 1),
    ];
    let neighbor_dirs: &[(i32, i32)] = if boundary.use_eight_way_connectivity {
        &dirs_8
    } else {
        &dirs_4
    };

    while let Some((cx, cz)) = queue.pop_front() {
        for &(dx, dz) in neighbor_dirs {
            let nx_i = (cx as i32) + dx;
            let nz_i = (cz as i32) + dz;
            if nx_i < 0 || nz_i < 0 || nx_i >= (width as i32) || nz_i >= (height as i32) {
                continue;
            }
            let nx = nx_i as u32;
            let nz = nz_i as u32;
            let nidx = (nz as usize) * (width as usize) + (nx as usize);
            if connected_wet_mask[nidx]
                || blocked_by_structure[nidx]
                || protected_fluid_mask[nidx]
            {
                continue;
            }
            let raw_depth_q = boundary.water_datum_y_q.saturating_sub(seabed_y_q[nidx]);
            if raw_depth_q >= boundary.min_water_depth_q {
                connected_wet_mask[nidx] = true;
                queue.push_back((nx, nz));
            }
        }
    }

    // 3. Classify every cell and compute authoritative `D(x,z) = max(0, H_water - H_bed)` ONLY
    //    on hydrologically connected water cells (strictly ZERO dry-land leakage).
    let mut cell_states = vec![WaterDomainCellState::DryLand; total];
    let mut water_depth_m = vec![0.0_f32; total];
    let mut phi_field = vec![0.0_f64; total];

    let mut wet_cell_count = 0_usize;
    let mut dry_cell_count = 0_usize;
    let mut structure_blocked_cell_count = 0_usize;
    let mut isolated_depression_cell_count = 0_usize;
    let mut protected_fluid_cell_count = 0_usize;

    for idx in 0..total {
        let bed_m = f64::from(seabed_y_m[idx]);
        if protected_fluid_mask[idx] {
            cell_states[idx] = WaterDomainCellState::ProtectedFluid;
            water_depth_m[idx] = 0.0;
            phi_field[idx] = -0.25;
            protected_fluid_cell_count += 1;
        } else if blocked_by_structure[idx] {
            cell_states[idx] = WaterDomainCellState::StructureBlocked;
            water_depth_m[idx] = 0.0;
            phi_field[idx] = -((bed_m - datum_m).max(0.5));
            structure_blocked_cell_count += 1;
        } else if connected_wet_mask[idx] {
            let depth = (datum_m - bed_m).max(min_depth_m);
            cell_states[idx] = WaterDomainCellState::ConnectedWater;
            water_depth_m[idx] = depth as f32;
            phi_field[idx] = depth;
            wet_cell_count += 1;
        } else {
            let raw_below = datum_m - bed_m;
            if raw_below >= min_depth_m {
                cell_states[idx] = WaterDomainCellState::IsolatedDryDepression;
                isolated_depression_cell_count += 1;
                phi_field[idx] = -0.25;
            } else {
                cell_states[idx] = WaterDomainCellState::DryLand;
                dry_cell_count += 1;
                phi_field[idx] = -((bed_m - datum_m).max(0.05));
            }
            water_depth_m[idx] = 0.0;
        }
    }

    // 4. Extract Marching Squares zero-contour shoreline segments & shoreline boundary cells.
    let (contour_cells, contour_segments) = extract_shoreline_contours(
        boundary.bounds,
        boundary.cell_size_q,
        width,
        height,
        &connected_wet_mask,
        &cell_states,
        &seabed_y_m,
        &water_depth_m,
        &phi_field,
    );

    // 5. Compute exact Euclidean Signed Shoreline Distance Field (`> 0` water, `< 0` dry land)
    //    via O(W*H) Felzenszwalb-Huttenlocher 2D EDT + sub-cell contour-segment refinement.
    let signed_shore_distance_m = compute_exact_signed_shore_distance_field(
        boundary.bounds,
        boundary.cell_size_q,
        width,
        height,
        &connected_wet_mask,
        &contour_segments,
    );

    // 6. Compute unified wetness band, shoreline foam, structure contact foam, and directed
    //    portal velocity vectors from the EXACT SAME authoritative domain.
    let mut wetness_01 = vec![0.0_f32; total];
    let mut shore_foam_01 = vec![0.0_f32; total];
    let mut pier_foam_01 = vec![0.0_f32; total];
    let mut velocity_x_mps = vec![0.0_f32; total];
    let mut velocity_z_mps = vec![0.0_f32; total];

    let struct_polys_m: Vec<(WaterfrontStructureKind, Vec<[f64; 2]>)> = structures_sorted
        .iter()
        .map(|s| (s.kind, s.footprint.iter().map(|p| p.to_meters()).collect()))
        .collect();

    let mut wet_rock_band_cell_count = 0_usize;
    let mut min_depth = f32::INFINITY;
    let mut max_depth = 0.0_f32;
    let mut depth_sum = 0.0_f64;
    let mut depth_sq_sum = 0.0_f64;
    let mut max_flow_speed_mps = 0.0_f32;
    let mut dry_leak_cell_count = 0_usize;

    let foam_w = f64::from(boundary.shore_foam_width_m.max(0.25));
    let wet_w = f64::from(boundary.wetness_band_width_m.max(0.1));
    let wet_rise = f64::from(boundary.wetness_rise_m.max(0.05));

    for iz in 0..height {
        for ix in 0..width {
            let idx = (iz as usize) * (width as usize) + (ix as usize);
            let sdist = f64::from(signed_shore_distance_m[idx]);
            let cm =
                cell_center_q_for_bounds(boundary.bounds, boundary.cell_size_q, ix, iz).to_meters();

            if connected_wet_mask[idx] {
                let d = water_depth_m[idx];
                wetness_01[idx] = 1.0;

                // Continuous shore wave-lap & shallow shoal foam.
                let edge_foam = (1.0 - (sdist.max(0.0) / (foam_w * 2.5)).clamp(0.0, 1.0)).powi(2);
                let shallow_foam = (1.0 - (f64::from(d) / 1.25).clamp(0.0, 1.0)) * 0.55;
                shore_foam_01[idx] = (edge_foam + shallow_foam).clamp(0.0, 1.0) as f32;

                // Pier / quay / breakwater / seawall contact foam.
                let mut best_struct_dist = f64::INFINITY;
                for (_, poly) in &struct_polys_m {
                    let dp = point_to_polygon_boundary_distance_xz(cm, poly);
                    if dp < best_struct_dist {
                        best_struct_dist = dp;
                    }
                }
                if best_struct_dist.is_finite() {
                    let pf = (1.0 - (best_struct_dist / (foam_w * 2.5)).clamp(0.0, 1.0)).powi(2);
                    pier_foam_01[idx] = pf as f32;
                }

                // Directed flow velocity from open active portals (strictly 0 from closed sluices).
                let mut vx = 0.0_f64;
                let mut vz = 0.0_f64;
                for portal in &portals_sorted {
                    let eff_speed = f64::from(portal.effective_flow_speed_mps());
                    if eff_speed <= 1e-6 {
                        continue;
                    }
                    let pm = portal.position_xz.to_meters();
                    let dx = cm[0] - pm[0];
                    let dz = cm[1] - pm[1];
                    let dist = (dx * dx + dz * dz).sqrt();
                    let reach = (f64::from(portal.channel_width_m) * 4.5).max(36.0);
                    if dist < reach {
                        let decay = smoothstep01(1.0 - dist / reach);
                        let dir_x = f64::from(portal.flow_direction_xz[0]);
                        let dir_z = f64::from(portal.flow_direction_xz[1]);
                        let dir_len = (dir_x * dir_x + dir_z * dir_z).sqrt();
                        if dir_len > 1e-6 {
                            vx += (dir_x / dir_len) * eff_speed * decay;
                            vz += (dir_z / dir_len) * eff_speed * decay;
                        }
                    }
                }
                let wall_damp = smoothstep01((sdist.max(0.0) / 8.0).clamp(0.15, 1.0));
                vx *= wall_damp;
                vz *= wall_damp;
                velocity_x_mps[idx] = vx as f32;
                velocity_z_mps[idx] = vz as f32;

                let spd = (vx * vx + vz * vz).sqrt() as f32;
                max_flow_speed_mps = max_flow_speed_mps.max(spd);
                min_depth = min_depth.min(d);
                max_depth = max_depth.max(d);
                depth_sum += f64::from(d);
                depth_sq_sum += f64::from(d) * f64::from(d);
            } else {
                // Guarantee strict zero water depth on every non-connected cell.
                if water_depth_m[idx] > 0.0 {
                    dry_leak_cell_count += 1;
                }
                let inland_dist = (-sdist).max(0.0);
                let height_above = (f64::from(seabed_y_m[idx]) - datum_m).max(0.0);
                let w_h = 1.0 - smoothstep01(inland_dist / wet_w);
                let w_v = 1.0 - smoothstep01(height_above / wet_rise);
                let wet = if wet_cell_count > 0 {
                    (w_h * w_v).clamp(0.0, 1.0) as f32
                } else {
                    0.0
                };
                wetness_01[idx] = wet;
                if wet > 0.05 {
                    wet_rock_band_cell_count += 1;
                }
                shore_foam_01[idx] = 0.0;
                pier_foam_01[idx] = 0.0;
                velocity_x_mps[idx] = 0.0;
                velocity_z_mps[idx] = 0.0;
            }
        }
    }

    // 7. Verify solid seabed seating & adjacent berth depth for every coastal structure.
    let mut structure_contacts = Vec::with_capacity(structures_sorted.len());
    let mut all_structures_grounded = true;
    for st in &structures_sorted {
        let contact = verify_waterfront_structure_contact(
            surface,
            boundary,
            st,
            width,
            height,
            &connected_wet_mask,
            &water_depth_m,
        )?;
        if !contact.grounded {
            all_structures_grounded = false;
            if boundary.reject_floating_structures {
                return Err(SiteError::UnsupportedBearing {
                    id: st.id.clone(),
                    reason: format!(
                        "waterfront {:?} '{}' floats above seabed by {} Q ({:.3} m > max {} Q across {}/{} samples)",
                        st.kind,
                        st.id,
                        contact.max_seating_gap_q.0,
                        q_to_meters(contact.max_seating_gap_q),
                        st.max_seating_gap_q.0,
                        contact.floating_sample_count,
                        contact.sample_count
                    ),
                });
            }
        }
        structure_contacts.push(contact);
    }

    let (mean_depth_m, depth_stddev_m, eff_min_depth) = if wet_cell_count > 0 {
        let mean = depth_sum / (wet_cell_count as f64);
        let var = (depth_sq_sum / (wet_cell_count as f64) - mean * mean).max(0.0);
        (mean as f32, var.sqrt() as f32, min_depth)
    } else {
        (0.0, 0.0, 0.0)
    };
    let is_non_constant =
        wet_cell_count > 0 && depth_stddev_m >= 0.10 && (max_depth - eff_min_depth) >= 0.5;

    let stats = WaterDomainStats {
        wet_cell_count,
        dry_cell_count,
        structure_blocked_cell_count,
        isolated_depression_cell_count,
        protected_fluid_cell_count,
        contour_cell_count: contour_cells.len(),
        contour_segment_count: contour_segments.len(),
        wet_rock_band_cell_count,
        dry_leak_cell_count,
        min_depth_m: eff_min_depth,
        max_depth_m: max_depth,
        mean_depth_m,
        depth_stddev_m,
        max_flow_speed_mps,
        is_non_constant,
    };

    Ok(WaterDomain {
        domain_id: boundary.domain_id.clone(),
        schema_version: V07_WATER_DOMAIN_SCHEMA_VERSION,
        site_revision,
        sample_layer: boundary.sample_layer,
        bounds: boundary.bounds,
        cell_size_q: boundary.cell_size_q,
        cell_size_m,
        width,
        height,
        water_datum_y_q: boundary.water_datum_y_q,
        water_datum_y_m: datum_m,
        wetness_band_width_m: boundary.wetness_band_width_m,
        wetness_rise_m: boundary.wetness_rise_m,
        shore_foam_width_m: boundary.shore_foam_width_m,
        near_shore_refinement_band_m: boundary.near_shore_refinement_band_m,
        max_absorption_depth_m: boundary.max_absorption_depth_m,
        seabed_y_m,
        water_depth_m,
        signed_shore_distance_m,
        wetness_01,
        shore_foam_01,
        pier_foam_01,
        velocity_x_mps,
        velocity_z_mps,
        connected_wet_mask,
        cell_states,
        contour_cells,
        contour_segments,
        structure_contacts,
        all_structures_grounded,
        active_portal_ids,
        closed_sluice_portal_ids,
        stats,
    })
}

#[inline]
fn cell_center_q_for_bounds(bounds: BoundsXZ, cell_size_q: Q, ix: u32, iz: u32) -> PointQ {
    let half = cell_size_q.0 / 2;
    let raw_x = bounds
        .min_x_q
        .0
        .saturating_add(i64::from(ix).saturating_mul(cell_size_q.0))
        .saturating_add(half);
    let raw_z = bounds
        .min_z_q
        .0
        .saturating_add(i64::from(iz).saturating_mul(cell_size_q.0))
        .saturating_add(half);
    PointQ::new(
        Q(raw_x.clamp(bounds.min_x_q.0, bounds.max_x_q.0)),
        Q(raw_z.clamp(bounds.min_z_q.0, bounds.max_z_q.0)),
    )
}

fn is_hydro_fluid_protected_volume(vol: &ProtectedVolume) -> bool {
    let k = vol.kind.to_ascii_lowercase();
    k.contains("flume")
        || k.contains("canal")
        || k.contains("hydro")
        || k.contains("waterwheel")
        || k.contains("sluice")
        || k.contains("mpm")
        || k.contains("trough")
        || k.contains("bucket")
        || k.contains("fluid")
}

/// Verify solid seabed seating (`gap_q <= max_seating_gap_q`) and adjacent navigable water depth
/// for a waterfront quay, pier, breakwater, seawall, berth, or bridge pier via
/// [`query_verified_bearing`].
fn verify_waterfront_structure_contact(
    surface: &dyn SiteSurface,
    boundary: &WaterfrontSpec,
    structure: &WaterfrontStructureSpec,
    width: u32,
    height: u32,
    connected_wet_mask: &[bool],
    water_depth_m: &[f32],
) -> Result<WaterfrontStructureContact, SiteError> {
    let owner_id = structure.effective_owner_id();
    let sample_step_m = q_to_meters(boundary.cell_size_q).clamp(0.5, 4.0);

    // Collect deterministic perimeter + centroid seating probe coordinates.
    let mut probe_pts: Vec<PointQ> = Vec::new();
    let n = structure.footprint.len();
    for i in 0..n {
        let a = structure.footprint[i];
        let b = structure.footprint[(i + 1) % n];
        probe_pts.push(a);
        let seg_m = a.distance_m(b);
        let steps = ((seg_m / sample_step_m).ceil() as usize).clamp(1, 32);
        for s in 1..steps {
            let t = (s as f64) / (steps as f64);
            let px = q_to_meters(a.x_q) + (q_to_meters(b.x_q) - q_to_meters(a.x_q)) * t;
            let pz = q_to_meters(a.z_q) + (q_to_meters(b.z_q) - q_to_meters(a.z_q)) * t;
            probe_pts.push(PointQ::from_meters(px, pz)?);
        }
    }
    let centroid_m = {
        let mut sx = 0.0;
        let mut sz = 0.0;
        for pt in &structure.footprint {
            let m = pt.to_meters();
            sx += m[0];
            sz += m[1];
        }
        [sx / (n as f64), sz / (n as f64)]
    };
    probe_pts.push(PointQ::from_meters(centroid_m[0], centroid_m[1])?);

    let mut max_seating_gap_q = Q(i64::MIN);
    let mut min_embedment_q = Q(i64::MAX);
    let mut seabed_min_y_q = Q(i64::MAX);
    let mut seabed_max_y_q = Q(i64::MIN);
    let mut floating_sample_count = 0_usize;
    let mut sample_count = 0_usize;
    let mut support_source = BearingSourceKind::NaturalColumn;

    let probe_layer = match boundary.sample_layer {
        SurfaceLayer::Visual => SurfaceLayer::Bearing,
        other => other,
    };

    for &pt in &probe_pts {
        if !boundary.bounds.contains_point(pt) {
            continue;
        }
        let samp = surface.sample(pt.x_q, pt.z_q, probe_layer)?;
        let samp_bed_q = match probe_layer {
            SurfaceLayer::Natural => samp.natural_y_q,
            _ => samp.engineered_y_q,
        };
        let start_y_q = structure
            .deck_y_q
            .max(samp_bed_q)
            .saturating_add(Q(2_000));
        let mut probe = BearingProbe::new(
            pt.x_q,
            pt.z_q,
            start_y_q,
            Q(400_000), // 200 m vertical range for deep-water caissons/piers
            Q::ZERO,
            probe_layer,
            owner_id,
        );
        if let Some(rev) = boundary.expected_revision {
            probe = probe.with_expected_revision(rev);
        }
        let hit = query_verified_bearing(surface, probe, &structure.id, true)?;
        support_source = hit.hit_source;

        seabed_min_y_q = seabed_min_y_q.min(hit.y_q);
        seabed_max_y_q = seabed_max_y_q.max(hit.y_q);

        // Positive gap => footing bottom floats ABOVE seabed top; <= 0 => embedded solidly in bed.
        let gap_q = structure.footing_base_y_q.saturating_sub(hit.y_q);
        let embedment_q = hit.y_q.saturating_sub(structure.footing_base_y_q);
        max_seating_gap_q = max_seating_gap_q.max(gap_q);
        min_embedment_q = min_embedment_q.min(embedment_q);
        if gap_q > structure.max_seating_gap_q {
            floating_sample_count += 1;
        }
        sample_count += 1;
    }

    if sample_count == 0 {
        return Err(SiteError::UnsupportedBearing {
            id: structure.id.clone(),
            reason: "waterfront structure footprint has zero samples inside domain bounds"
                .to_string(),
        });
    }

    // Measure adjacent connected water depth just outside the structure's water-facing perimeter.
    let poly_m: Vec<[f64; 2]> = structure.footprint.iter().map(|p| p.to_meters()).collect();
    let cell_m = q_to_meters(boundary.cell_size_q);
    let search_band_m = (cell_m * 2.5).max(10.0);
    let mut adjacent_water_depth_m = 0.0_f32;
    for iz in 0..height {
        for ix in 0..width {
            let idx = (iz as usize) * (width as usize) + (ix as usize);
            if !connected_wet_mask[idx] {
                continue;
            }
            let cm =
                cell_center_q_for_bounds(boundary.bounds, boundary.cell_size_q, ix, iz).to_meters();
            let d_edge = point_to_polygon_boundary_distance_xz(cm, &poly_m);
            if d_edge <= search_band_m {
                adjacent_water_depth_m = adjacent_water_depth_m.max(water_depth_m[idx]);
            }
        }
    }

    let berth_depth_ok = match structure.required_berth_depth_m {
        Some(req) => adjacent_water_depth_m + 0.15 >= req,
        None => true,
    };

    Ok(WaterfrontStructureContact {
        id: structure.id.clone(),
        kind: structure.kind,
        grounded: floating_sample_count == 0,
        max_seating_gap_q: max_seating_gap_q.max(Q::ZERO),
        min_embedment_q,
        seabed_min_y_q,
        seabed_max_y_q,
        sample_count,
        floating_sample_count,
        adjacent_water_depth_m,
        berth_depth_ok,
        support_source,
    })
}

/// Extract sub-cell Marching Squares zero-contour shoreline segments (`phi = 0`) and boundary
/// shoreline cells directly from the connected water mask and signed scalar field.
#[allow(clippy::too_many_arguments)]
fn extract_shoreline_contours(
    bounds: BoundsXZ,
    cell_size_q: Q,
    width: u32,
    height: u32,
    connected_wet: &[bool],
    cell_states: &[WaterDomainCellState],
    seabed_y_m: &[f32],
    water_depth_m: &[f32],
    phi_field: &[f64],
) -> (Vec<ShorelineContourCell>, Vec<ShorelineContourSegment>) {
    let mut contour_cells = Vec::new();
    let mut contour_segments = Vec::new();
    let w = width as usize;

    // 1. Collect shoreline boundary cells (connected wet cells bordering any non-wet cell).
    let dirs_4: [(i32, i32); 4] = [(-1, 0), (1, 0), (0, -1), (0, 1)];
    for iz in 0..height {
        for ix in 0..width {
            let idx = (iz as usize) * w + (ix as usize);
            if !connected_wet[idx] {
                continue;
            }
            let cm = cell_center_q_for_bounds(bounds, cell_size_q, ix, iz).to_meters();
            let phi_c = phi_field[idx];
            let mut has_dry_neighbor = false;
            let mut is_structure_edge = false;
            let mut nx_sum = 0.0_f64;
            let mut nz_sum = 0.0_f64;
            let mut contour_x_sum = 0.0_f64;
            let mut contour_z_sum = 0.0_f64;
            let mut crossing_count = 0_usize;

            for &(dx, dz) in &dirs_4 {
                let nxi = (ix as i32) + dx;
                let nzi = (iz as i32) + dz;
                if nxi < 0 || nzi < 0 || nxi >= (width as i32) || nzi >= (height as i32) {
                    continue;
                }
                let nidx = (nzi as usize) * w + (nxi as usize);
                if !connected_wet[nidx] {
                    has_dry_neighbor = true;
                    if cell_states[nidx] == WaterDomainCellState::StructureBlocked {
                        is_structure_edge = true;
                    }
                    // Normal pointing from dry/structure INTO connected water.
                    nx_sum -= f64::from(dx);
                    nz_sum -= f64::from(dz);

                    let nm =
                        cell_center_q_for_bounds(bounds, cell_size_q, nxi as u32, nzi as u32)
                            .to_meters();
                    let phi_n = phi_field[nidx];
                    let denom = phi_c - phi_n;
                    let t = if denom.abs() > 1e-9 {
                        (phi_c / denom).clamp(0.05, 0.95)
                    } else {
                        0.5
                    };
                    contour_x_sum += cm[0] + (nm[0] - cm[0]) * t;
                    contour_z_sum += cm[1] + (nm[1] - cm[1]) * t;
                    crossing_count += 1;
                }
            }

            if has_dry_neighbor && crossing_count > 0 {
                let nlen = (nx_sum * nx_sum + nz_sum * nz_sum).sqrt().max(1e-6);
                contour_cells.push(ShorelineContourCell {
                    ix,
                    iz,
                    center_xz_m: cm,
                    contour_xz_m: [
                        contour_x_sum / (crossing_count as f64),
                        contour_z_sum / (crossing_count as f64),
                    ],
                    normal_to_water_xz: [(nx_sum / nlen) as f32, (nz_sum / nlen) as f32],
                    seabed_y_m: seabed_y_m[idx],
                    water_depth_m: water_depth_m[idx],
                    is_structure_edge,
                });
            }
        }
    }

    // 2. Marching Squares zero-contour extraction over dual `2x2` cell quads.
    for iz in 0..height.saturating_sub(1) {
        for ix in 0..width.saturating_sub(1) {
            let i00 = (iz as usize) * w + (ix as usize);
            let i10 = (iz as usize) * w + ((ix + 1) as usize);
            let i11 = ((iz + 1) as usize) * w + ((ix + 1) as usize);
            let i01 = ((iz + 1) as usize) * w + (ix as usize);

            let b0 = u8::from(connected_wet[i00]);
            let b1 = u8::from(connected_wet[i10]);
            let b2 = u8::from(connected_wet[i11]);
            let b3 = u8::from(connected_wet[i01]);
            let mask = b0 | (b1 << 1) | (b2 << 2) | (b3 << 3);
            if mask == 0 || mask == 15 {
                continue;
            }

            let is_struct = [i00, i10, i11, i01]
                .iter()
                .any(|&k| cell_states[k] == WaterDomainCellState::StructureBlocked);

            let p0 = cell_center_q_for_bounds(bounds, cell_size_q, ix, iz).to_meters();
            let p1 = cell_center_q_for_bounds(bounds, cell_size_q, ix + 1, iz).to_meters();
            let p2 = cell_center_q_for_bounds(bounds, cell_size_q, ix + 1, iz + 1).to_meters();
            let p3 = cell_center_q_for_bounds(bounds, cell_size_q, ix, iz + 1).to_meters();

            let v0 = phi_field[i00];
            let v1 = phi_field[i10];
            let v2 = phi_field[i11];
            let v3 = phi_field[i01];

            let interp = |pa: [f64; 2], pb: [f64; 2], va: f64, vb: f64| -> [f64; 2] {
                let d = va - vb;
                let t = if d.abs() > 1e-9 {
                    (va / d).clamp(0.05, 0.95)
                } else {
                    0.5
                };
                [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t]
            };

            // Edge indices: 0 = (p0->p1), 1 = (p1->p2), 2 = (p2->p3), 3 = (p3->p0)
            let edge_pt = |e: u8| -> [f64; 2] {
                match e {
                    0 => interp(p0, p1, v0, v1),
                    1 => interp(p1, p2, v1, v2),
                    2 => interp(p2, p3, v2, v3),
                    _ => interp(p3, p0, v3, v0),
                }
            };

            let gx = (v1 + v2) - (v0 + v3);
            let gz = (v2 + v3) - (v0 + v1);
            let glen = (gx * gx + gz * gz).sqrt().max(1e-6);
            let normal = [(gx / glen) as f32, (gz / glen) as f32];

            let mut emit = |ea: u8, eb: u8| {
                let a = edge_pt(ea);
                let b = edge_pt(eb);
                let seg_len = ((b[0] - a[0]).powi(2) + (b[1] - a[1]).powi(2)).sqrt();
                if seg_len > 1e-5 {
                    contour_segments.push(ShorelineContourSegment {
                        a_xz_m: a,
                        b_xz_m: b,
                        normal_to_water_xz: normal,
                        is_structure_edge: is_struct,
                    });
                }
            };

            match mask {
                1 | 14 => emit(3, 0),
                2 | 13 => emit(0, 1),
                3 | 12 => emit(3, 1),
                4 | 11 => emit(1, 2),
                5 => {
                    let center = 0.25 * (v0 + v1 + v2 + v3);
                    if center > 0.0 {
                        emit(3, 2);
                        emit(0, 1);
                    } else {
                        emit(3, 0);
                        emit(1, 2);
                    }
                }
                6 | 9 => emit(0, 2),
                7 | 8 => emit(3, 2),
                10 => {
                    let center = 0.25 * (v0 + v1 + v2 + v3);
                    if center > 0.0 {
                        emit(0, 3);
                        emit(2, 1);
                    } else {
                        emit(0, 1);
                        emit(2, 3);
                    }
                }
                _ => {}
            }
        }
    }

    (contour_cells, contour_segments)
}

/// Exact O(W*H) 2D Euclidean Signed Distance Field (`> 0` connected water, `< 0` dry land),
/// refined within `2 * cell_size_m` of the Marching Squares contour segments for sub-cell accuracy.
fn compute_exact_signed_shore_distance_field(
    bounds: BoundsXZ,
    cell_size_q: Q,
    width: u32,
    height: u32,
    connected_wet: &[bool],
    contour_segments: &[ShorelineContourSegment],
) -> Vec<f32> {
    let w = width as usize;
    let h = height as usize;
    let total = w * h;
    let cell_m = q_to_meters(cell_size_q);
    let max_finite_dist = ((width.max(height) as f64) * cell_m).max(cell_m);

    let any_wet = connected_wet.iter().any(|&v| v);
    let any_dry = connected_wet.iter().any(|&v| !v);
    if !any_wet {
        return vec![-(max_finite_dist as f32); total];
    }
    if !any_dry {
        return vec![max_finite_dist as f32; total];
    }

    // Distance in cell units from each wet cell to nearest dry cell, and vice versa.
    let dry_seeds: Vec<bool> = connected_wet.iter().map(|&v| !v).collect();
    let dist_to_dry_cells = edt_2d_cells(w, h, &dry_seeds);
    let dist_to_wet_cells = edt_2d_cells(w, h, connected_wet);

    let mut sdf = vec![0.0_f32; total];
    for idx in 0..total {
        if connected_wet[idx] {
            // Subtract 0.5 cell offset because the shoreline interface sits halfway between
            // adjacent wet and dry cell centers, then refine directly against contour segments.
            let d_m = ((dist_to_dry_cells[idx] - 0.5).max(0.05)) * cell_m;
            sdf[idx] = d_m.min(max_finite_dist) as f32;
        } else {
            let d_m = ((dist_to_wet_cells[idx] - 0.5).max(0.05)) * cell_m;
            sdf[idx] = -(d_m.min(max_finite_dist) as f32);
        }
    }

    if contour_segments.is_empty() {
        return sdf;
    }

    // Spatial bin contour segments by coarse cell buckets so near-band refinement runs in O(W*H).
    let b_m = bounds.to_meters();
    let bucket_span_m = (cell_m * 4.0).max(4.0);
    let bw = (((b_m[2] - b_m[0]) / bucket_span_m).ceil() as usize).max(1);
    let bh = (((b_m[3] - b_m[1]) / bucket_span_m).ceil() as usize).max(1);
    let mut buckets: Vec<Vec<usize>> = vec![Vec::new(); bw * bh];

    for (seg_idx, seg) in contour_segments.iter().enumerate() {
        let mid_x = 0.5 * (seg.a_xz_m[0] + seg.b_xz_m[0]);
        let mid_z = 0.5 * (seg.a_xz_m[1] + seg.b_xz_m[1]);
        let bx = (((mid_x - b_m[0]) / bucket_span_m).floor() as isize).clamp(0, (bw - 1) as isize)
            as usize;
        let bz = (((mid_z - b_m[1]) / bucket_span_m).floor() as isize).clamp(0, (bh - 1) as isize)
            as usize;
        buckets[bz * bw + bx].push(seg_idx);
    }

    let refine_band_m = cell_m * 2.5;
    for iz in 0..height {
        for ix in 0..width {
            let idx = (iz as usize) * w + (ix as usize);
            if f64::from(sdf[idx].abs()) > refine_band_m {
                continue;
            }
            let cm = cell_center_q_for_bounds(bounds, cell_size_q, ix, iz).to_meters();
            let bx = (((cm[0] - b_m[0]) / bucket_span_m).floor() as isize)
                .clamp(0, (bw - 1) as isize);
            let bz = (((cm[1] - b_m[1]) / bucket_span_m).floor() as isize)
                .clamp(0, (bh - 1) as isize);

            let mut best_d = f64::INFINITY;
            for dz in -1..=1 {
                let nbz = bz + dz;
                if nbz < 0 || nbz >= (bh as isize) {
                    continue;
                }
                for dx in -1..=1 {
                    let nbx = bx + dx;
                    if nbx < 0 || nbx >= (bw as isize) {
                        continue;
                    }
                    for &seg_idx in &buckets[(nbz as usize) * bw + (nbx as usize)] {
                        let seg = &contour_segments[seg_idx];
                        let d = point_to_segment_distance_2d(cm, seg.a_xz_m, seg.b_xz_m);
                        if d < best_d {
                            best_d = d;
                        }
                    }
                }
            }

            if best_d.is_finite() {
                if connected_wet[idx] {
                    sdf[idx] = best_d.max(0.01) as f32;
                } else {
                    sdf[idx] = -(best_d.max(0.01) as f32);
                }
            }
        }
    }

    sdf
}

/// Exact 2D Euclidean Distance Transform (Felzenszwalb & Huttenlocher 2012) returning distances
/// in cell units.
fn edt_2d_cells(w: usize, h: usize, seeds: &[bool]) -> Vec<f64> {
    const INF: f64 = 1.0e20;
    let total = w * h;
    let mut grid = vec![INF; total];
    for i in 0..total {
        if seeds[i] {
            grid[i] = 0.0;
        }
    }

    let max_dim = w.max(h).max(1);
    let mut f = vec![0.0_f64; max_dim];
    let mut d = vec![0.0_f64; max_dim];
    let mut v = vec![0_usize; max_dim];
    let mut z = vec![0.0_f64; max_dim + 1];

    // Pass 1: transform along each column (Z).
    for x in 0..w {
        for y in 0..h {
            f[y] = grid[y * w + x];
        }
        edt_1d(&f[..h], &mut d[..h], &mut v[..h], &mut z[..=h]);
        for y in 0..h {
            grid[y * w + x] = d[y];
        }
    }

    // Pass 2: transform along each row (X).
    for y in 0..h {
        let row_off = y * w;
        f[..w].copy_from_slice(&grid[row_off..(row_off + w)]);
        edt_1d(&f[..w], &mut d[..w], &mut v[..w], &mut z[..=w]);
        for x in 0..w {
            grid[row_off + x] = d[x].max(0.0).sqrt();
        }
    }

    grid
}

fn edt_1d(f: &[f64], d: &mut [f64], v: &mut [usize], z: &mut [f64]) {
    let n = f.len();
    if n == 0 {
        return;
    }
    let mut k: usize = 0;
    v[0] = 0;
    z[0] = f64::NEG_INFINITY;
    z[1] = f64::INFINITY;

    for q in 1..n {
        let fq = f[q];
        let qf = q as f64;
        loop {
            let vk = v[k];
            let vkf = vk as f64;
            let s = ((fq + qf * qf) - (f[vk] + vkf * vkf)) / (2.0 * (qf - vkf));
            if s <= z[k] {
                if k == 0 {
                    v[0] = q;
                    z[0] = f64::NEG_INFINITY;
                    z[1] = f64::INFINITY;
                    break;
                }
                k -= 1;
            } else {
                k += 1;
                v[k] = q;
                z[k] = s;
                z[k + 1] = f64::INFINITY;
                break;
            }
        }
    }

    let mut cur: usize = 0;
    for q in 0..n {
        let qf = q as f64;
        while z[cur + 1] < qf {
            cur += 1;
        }
        let dq = qf - (v[cur] as f64);
        d[q] = dq * dq + f[v[cur]];
    }
}

#[cfg(test)]
mod v07_water_domain_tests {
    use super::*;
    use crate::relief::site_contract::{LayeredSiteSurface, SiteRevision};
    use crate::relief::types::{
        ColumnSpans, DEFAULT_TILE_CELLS, ReliefMaterialId, SolidSpan, SpanFlags, SparseColumnWorld,
        TerrainRevision,
    };

    /// Build a realistic synthetic coastal + inland-depression multi-layer [`LayeredSiteSurface`]:
    /// - Sea & bay in `z >= 0` sloping smoothly from `y = 0 m` shoreline down to `y = -6.0 m`
    /// - Coastal ridge in `z in [-16, 0)` rising up to `+3.5 m` (strictly dry!)
    /// - Deep sunken inland dry pit in `x in [-12, 12], z in [-36, -20]` with bed at `-3.5 m`
    ///   (BELOW sea level `0.0 m`, but completely separated from the sea by the coastal ridge!)
    fn build_coastal_with_inland_pit_surface() -> LayeredSiteSurface {
        let rev = SiteRevision::new(70_101, 7, 3);
        let trev = TerrainRevision::v05([0xAB; 32], 1, 1);
        let mut world = SparseColumnWorld::new(2.0, DEFAULT_TILE_CELLS, trev).unwrap();

        for cz in -24..24 {
            for cx in -24..24 {
                let wx = (cx as f64 + 0.5) * 2.0;
                let wz = (cz as f64 + 0.5) * 2.0;

                let bed_y = if wz >= 0.0 {
                    // Gently undulating curved shoreline bay (`coast_z ~ 4 * sin(x * 0.08)`).
                    let coast_z = (wx * 0.08).sin() * 4.0;
                    if wz < coast_z {
                        0.4 + (coast_z - wz) * 0.35
                    } else {
                        let offshore = wz - coast_z;
                        let channel_boost = (1.0 - (wx / 24.0).powi(2)).clamp(0.0, 1.0) * 1.8;
                        -((offshore * 0.16 + channel_boost * (offshore / 18.0).clamp(0.0, 1.0))
                            .min(6.2))
                    }
                } else if (-12.0..=12.0).contains(&wx) && (-36.0..=-20.0).contains(&wz) {
                    // Sunken inland quarry/plaza BELOW sea level (`-3.5 m`) behind the dry ridge!
                    -3.5
                } else {
                    // Dry coastal ridge rising northward.
                    let inland = -wz;
                    (0.6 + inland * 0.28).min(5.0)
                };

                let mat = if bed_y < 0.0 {
                    ReliefMaterialId::SAND
                } else {
                    ReliefMaterialId::LIMESTONE
                };
                let span = SolidSpan::from_meters(
                    -16.0,
                    bed_y,
                    mat,
                    10,
                    SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
                )
                .unwrap();
                world
                    .set_column_at_cell(cx, cz, ColumnSpans::single(span).unwrap())
                    .unwrap();
            }
        }

        let bounds = BoundsXZ::from_meters(-46.0, -46.0, 46.0, 46.0).unwrap();
        LayeredSiteSurface::new(rev, Some(bounds), world.clone(), world.clone(), world).unwrap()
    }

    fn rect_poly(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Vec<PointQ> {
        vec![
            PointQ::from_meters(min_x, min_z).unwrap(),
            PointQ::from_meters(max_x, min_z).unwrap(),
            PointQ::from_meters(max_x, max_z).unwrap(),
            PointQ::from_meters(min_x, max_z).unwrap(),
        ]
    }

    #[test]
    fn connected_water_domain_zero_dry_leak_and_blocks_inland_depression() {
        let surface = build_coastal_with_inland_pit_surface();
        let bounds = BoundsXZ::from_meters(-40.0, -40.0, 40.0, 40.0).unwrap();
        let mut portal = WaterPortalSpec::new(
            "portal_open_sea_south",
            WaterPortalKind::OpenSea,
            PointQ::from_meters(0.0, 34.0).unwrap(),
            Q::ZERO,
            meters_to_q(12.0).unwrap(),
        );
        portal.flow_direction_xz = [0.0, 1.0];
        portal.flow_speed_mps = 0.65;

        let spec = WaterfrontSpec::new(
            "test_bay_v07",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![portal],
        );

        let domain =
            build_connected_water_domain(&surface, &spec).expect("connected water domain valid");

        // 1. Strict zero dry-land leakage invariant.
        assert_eq!(domain.stats.dry_leak_cell_count, 0);
        assert!(domain.stats.wet_cell_count > 300);
        assert!(domain.stats.dry_cell_count > 200);
        assert!(
            domain.stats.isolated_depression_cell_count >= 50,
            "sunken inland pit below sea level must be detected as isolated dry depression (got {})",
            domain.stats.isolated_depression_cell_count
        );
        assert!(domain.stats.contour_cell_count >= 20);
        assert!(domain.stats.contour_segment_count >= 20);
        assert!(domain.stats.wet_rock_band_cell_count > 0);
        assert!(domain.stats.is_non_constant);

        // 2. Verify inland pit at (0, -28) has seabed < 0 yet STRICTLY ZERO water!
        let pit = domain.sample_world(0.0, -28.0).expect("pit sample");
        assert!(pit.seabed_y_m < -2.0, "pit seabed is below sea level");
        assert!(!pit.connected_wet, "inland pit MUST NOT be connected wet");
        assert_eq!(pit.water_depth_m, 0.0, "inland pit MUST have 0.0 water depth");
        assert_eq!(pit.cell_state, WaterDomainCellState::IsolatedDryDepression);
        assert!(pit.signed_shore_distance_m < 0.0);

        // 3. Verify open bay at (0, 28) is deep connected water with positive SDF and zero dry leak.
        let bay = domain.sample_world(0.0, 28.0).expect("bay sample");
        assert!(bay.connected_wet);
        assert!(bay.water_depth_m > 3.5);
        assert!(bay.signed_shore_distance_m > 10.0);
        assert_eq!(bay.wetness_01, 1.0);

        // 4. Verify every single cell obeys `connected_wet => depth > 0` and `!connected_wet => depth == 0`.
        for idx in 0..domain.cell_states.len() {
            if domain.connected_wet_mask[idx] {
                assert!(domain.water_depth_m[idx] > 0.0);
                assert!(domain.signed_shore_distance_m[idx] > 0.0);
            } else {
                assert_eq!(domain.water_depth_m[idx], 0.0);
                assert!(domain.signed_shore_distance_m[idx] <= 0.0);
            }
        }
    }

    #[test]
    fn seawall_pier_berth_seabed_seating_grounded_and_rejects_floating_dock() {
        let surface = build_coastal_with_inland_pit_surface();
        let bounds = BoundsXZ::from_meters(-40.0, -40.0, 40.0, 40.0).unwrap();
        let portal = WaterPortalSpec::new(
            "portal_sea",
            WaterPortalKind::OpenSea,
            PointQ::from_meters(0.0, 34.0).unwrap(),
            Q::ZERO,
            meters_to_q(12.0).unwrap(),
        );

        // 1. Grounded seawall + projecting stone pier + berth apron embedded solidly into seabed.
        let mut spec = WaterfrontSpec::new(
            "test_grounded_harbor",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![portal.clone()],
        );
        spec.structures = vec![
            WaterfrontStructureSpec {
                id: "seawall_west".to_string(),
                kind: WaterfrontStructureKind::Seawall,
                footprint: rect_poly(-36.0, 2.0, -20.0, 14.0),
                deck_y_q: meters_to_q(2.2).unwrap(),
                footing_base_y_q: meters_to_q(-4.5).unwrap(),
                blocks_water_flow: true,
                max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
                required_berth_depth_m: None,
                owner_id: stable_owner_id("seawall_west"),
            },
            WaterfrontStructureSpec {
                id: "pier_central".to_string(),
                kind: WaterfrontStructureKind::Pier,
                footprint: rect_poly(-4.0, 6.0, 4.0, 22.0),
                deck_y_q: meters_to_q(2.0).unwrap(),
                footing_base_y_q: meters_to_q(-6.5).unwrap(),
                blocks_water_flow: true,
                max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
                required_berth_depth_m: Some(2.0),
                owner_id: stable_owner_id("pier_central"),
            },
            WaterfrontStructureSpec {
                id: "breakwater_east".to_string(),
                kind: WaterfrontStructureKind::Breakwater,
                footprint: rect_poly(20.0, 12.0, 36.0, 20.0),
                deck_y_q: meters_to_q(2.5).unwrap(),
                footing_base_y_q: meters_to_q(-6.0).unwrap(),
                blocks_water_flow: true,
                max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
                required_berth_depth_m: None,
                owner_id: stable_owner_id("breakwater_east"),
            },
        ];

        let domain = build_connected_water_domain(&surface, &spec)
            .expect("grounded seawall/pier/breakwater must pass");
        assert!(domain.all_structures_grounded);
        assert_eq!(domain.structure_contacts.len(), 3);
        assert!(domain.stats.structure_blocked_cell_count > 10);
        for sc in &domain.structure_contacts {
            assert!(sc.grounded, "structure '{}' must be grounded", sc.id);
            assert_eq!(sc.floating_sample_count, 0);
            assert!(sc.max_seating_gap_q <= V07_MAX_BEARING_GAP_Q);
        }
        let pier_contact = domain
            .structure_contacts
            .iter()
            .find(|c| c.id == "pier_central")
            .unwrap();
        assert!(pier_contact.berth_depth_ok);
        assert!(pier_contact.adjacent_water_depth_m >= 2.0);

        // Inside seawall must be blocked with 0 water depth.
        let wall_cell = domain.sample_world(-28.0, 8.0).unwrap();
        assert!(!wall_cell.connected_wet);
        assert_eq!(wall_cell.water_depth_m, 0.0);
        assert_eq!(wall_cell.cell_state, WaterDomainCellState::StructureBlocked);

        // 2. Floating dock (`footing_base_y_q = +0.8 m` hovering above `-3.0 m` seabed) MUST fail!
        let mut floating_spec = WaterfrontSpec::new(
            "test_floating_dock",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![portal],
        );
        floating_spec.structures = vec![WaterfrontStructureSpec {
            id: "floating_berth_bad".to_string(),
            kind: WaterfrontStructureKind::Berth,
            footprint: rect_poly(-6.0, 18.0, 6.0, 26.0),
            deck_y_q: meters_to_q(2.0).unwrap(),
            footing_base_y_q: meters_to_q(0.8).unwrap(),
            blocks_water_flow: true,
            max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
            required_berth_depth_m: None,
            owner_id: stable_owner_id("floating_berth_bad"),
        }];

        let err = build_connected_water_domain(&surface, &floating_spec)
            .expect_err("floating dock MUST be rejected by default");
        assert!(matches!(err, SiteError::UnsupportedBearing { .. }));

        // Diagnostic mode (`reject_floating_structures = false`) still reports exact floating gap.
        floating_spec.reject_floating_structures = false;
        let diag = build_connected_water_domain(&surface, &floating_spec).unwrap();
        assert!(!diag.all_structures_grounded);
        assert!(!diag.structure_contacts[0].grounded);
        assert!(diag.structure_contacts[0].floating_sample_count > 0);
        assert!(diag.structure_contacts[0].max_seating_gap_q > V07_MAX_BEARING_GAP_Q);
    }

    #[test]
    fn rejects_visual_layer_protects_fluid_volumes_and_enforces_sluice_close() {
        let surface = build_coastal_with_inland_pit_surface();
        let bounds = BoundsXZ::from_meters(-40.0, -40.0, 40.0, 40.0).unwrap();

        // 1. Visual layer is strictly forbidden for authoritative water domain construction.
        let mut vis_spec = WaterfrontSpec::new(
            "test_visual_reject",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![WaterPortalSpec::new(
                "portal_sea",
                WaterPortalKind::OpenSea,
                PointQ::from_meters(0.0, 34.0).unwrap(),
                Q::ZERO,
                meters_to_q(10.0).unwrap(),
            )],
        );
        vis_spec.sample_layer = SurfaceLayer::Visual;
        assert!(matches!(
            build_connected_water_domain(&surface, &vis_spec),
            Err(SiteError::InvalidLayerForBearing {
                layer: SurfaceLayer::Visual
            })
        ));

        // 2. Protected physical fluid volume (MPM trough / waterwheel) NEVER gets static water overlay.
        let mut prot_spec = vis_spec.clone();
        prot_spec.sample_layer = SurfaceLayer::Engineered;
        prot_spec.protected_fluid_volumes = vec![ProtectedVolume {
            id: "pv_live_mpm_trough".to_string(),
            kind: "hydro_flume".to_string(),
            geometry: crate::relief::types::ProtectedGeometry::aabb(-6.0, 16.0, 6.0, 26.0),
            min_y: -8.0,
            max_y: 4.0,
            clearance_m: 0.5,
            locked: true,
        }];
        let prot_domain = build_connected_water_domain(&surface, &prot_spec).unwrap();
        assert!(prot_domain.stats.protected_fluid_cell_count >= 16);
        let mpm_cell = prot_domain.sample_world(0.0, 21.0).unwrap();
        assert!(!mpm_cell.connected_wet);
        assert_eq!(mpm_cell.water_depth_m, 0.0);
        assert_eq!(mpm_cell.cell_state, WaterDomainCellState::ProtectedFluid);

        // 3. Closed sluice-controlled portal produces ZERO active flow and ZERO seeded water.
        let mut sluice_portal = WaterPortalSpec::new(
            "portal_sluice_tailrace",
            WaterPortalKind::RiverInflow,
            PointQ::from_meters(0.0, 20.0).unwrap(),
            Q::ZERO,
            meters_to_q(10.0).unwrap(),
        );
        sluice_portal.flow_direction_xz = [0.0, 1.0];
        sluice_portal.flow_speed_mps = 2.5;
        sluice_portal.sluice_controlled = true;
        sluice_portal.sluice_open_fraction = 0.0;

        let closed_spec = WaterfrontSpec::new(
            "test_closed_sluice",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![sluice_portal.clone()],
        );
        let closed_domain = build_connected_water_domain(&surface, &closed_spec).unwrap();
        assert_eq!(closed_domain.stats.wet_cell_count, 0);
        assert_eq!(closed_domain.stats.max_flow_speed_mps, 0.0);
        assert!(closed_domain.active_portal_ids.is_empty());
        assert_eq!(
            closed_domain.closed_sluice_portal_ids,
            vec!["portal_sluice_tailrace".to_string()]
        );

        // Opening the sluice portal restores connected water & directed flow immediately.
        sluice_portal.sluice_open_fraction = 1.0;
        let open_spec = WaterfrontSpec::new(
            "test_open_sluice",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![sluice_portal],
        );
        let open_domain = build_connected_water_domain(&surface, &open_spec).unwrap();
        assert!(open_domain.stats.wet_cell_count > 200);
        assert!(open_domain.stats.max_flow_speed_mps > 0.5);
        assert_eq!(
            open_domain.active_portal_ids,
            vec!["portal_sluice_tailrace".to_string()]
        );
    }

    #[test]
    fn water_domain_digest_is_bit_for_bit_order_invariant() {
        let surface = build_coastal_with_inland_pit_surface();
        let bounds = BoundsXZ::from_meters(-40.0, -40.0, 40.0, 40.0).unwrap();

        let p_a = WaterPortalSpec {
            id: "portal_a".to_string(),
            kind: WaterPortalKind::OpenSea,
            position_xz: PointQ::from_meters(-12.0, 34.0).unwrap(),
            water_surface_y_q: Q::ZERO,
            seed_radius_q: meters_to_q(10.0).unwrap(),
            flow_direction_xz: [0.2, 0.98],
            flow_speed_mps: 0.5,
            channel_width_m: 18.0,
            sluice_controlled: false,
            sluice_open_fraction: 1.0,
        };
        let p_b = WaterPortalSpec {
            id: "portal_b".to_string(),
            kind: WaterPortalKind::HarborChannel,
            position_xz: PointQ::from_meters(12.0, 34.0).unwrap(),
            water_surface_y_q: Q::ZERO,
            seed_radius_q: meters_to_q(10.0).unwrap(),
            flow_direction_xz: [-0.2, 0.98],
            flow_speed_mps: 0.7,
            channel_width_m: 20.0,
            sluice_controlled: false,
            sluice_open_fraction: 1.0,
        };
        let s_a = WaterfrontStructureSpec {
            id: "seawall_a".to_string(),
            kind: WaterfrontStructureKind::Seawall,
            footprint: rect_poly(-32.0, 4.0, -22.0, 12.0),
            deck_y_q: meters_to_q(2.0).unwrap(),
            footing_base_y_q: meters_to_q(-5.0).unwrap(),
            blocks_water_flow: true,
            max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
            required_berth_depth_m: None,
            owner_id: stable_owner_id("seawall_a"),
        };
        let s_b = WaterfrontStructureSpec {
            id: "pier_b".to_string(),
            kind: WaterfrontStructureKind::Pier,
            footprint: rect_poly(16.0, 8.0, 24.0, 20.0),
            deck_y_q: meters_to_q(2.0).unwrap(),
            footing_base_y_q: meters_to_q(-6.0).unwrap(),
            blocks_water_flow: true,
            max_seating_gap_q: V07_MAX_BEARING_GAP_Q,
            required_berth_depth_m: Some(1.5),
            owner_id: stable_owner_id("pier_b"),
        };

        let mut spec_1 = WaterfrontSpec::new(
            "det_bay",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![p_a.clone(), p_b.clone()],
        );
        spec_1.structures = vec![s_a.clone(), s_b.clone()];

        let mut spec_2 = WaterfrontSpec::new(
            "det_bay",
            bounds,
            meters_to_q(2.0).unwrap(),
            Q::ZERO,
            vec![p_b, p_a],
        );
        spec_2.structures = vec![s_b, s_a];

        let d1 = build_connected_water_domain(&surface, &spec_1).unwrap();
        let d2 = build_connected_water_domain(&surface, &spec_2).unwrap();
        assert_eq!(d1.canonical_digest(), d2.canonical_digest());
        assert_eq!(d1.canonical_digest_hex().len(), 64);
        assert_eq!(d1, d2);
    }

    #[test]
    fn capital_v06_v07_plan_bridges_into_connected_water_domain_with_zero_dry_leaks() {
        use crate::relief::site_contract::{BearingHit, SiteSample, SurfaceClass};

        struct CapitalBathymetrySiteSurface {
            grid: HarborBathymetryGrid,
            revision: u64,
        }

        impl SiteSurface for CapitalBathymetrySiteSurface {
            fn sample(&self, x_q: Q, z_q: Q, layer: SurfaceLayer) -> Result<SiteSample, SiteError> {
                if layer == SurfaceLayer::Visual {
                    return Err(SiteError::InvalidLayerForBearing { layer });
                }
                let x = q_to_meters(x_q);
                let z = q_to_meters(z_q);
                let s = self
                    .grid
                    .sample_world(x, z)
                    .ok_or_else(|| SiteError::OutOfBounds {
                        field: "capital_surface".to_string(),
                        reason: format!("({x}, {z}) outside harbor bounds"),
                    })?;
                // Under quay decks return the natural seabed beneath the quay masonry footing so
                // footing seating checks probe the real underlying seabed (non-self-supporting!).
                let bed_m = if s.cell_kind == WaterCellKind::QuayDeck {
                    -4.5_f64
                } else {
                    f64::from(s.seabed_y_m)
                };
                let bed_q = meters_to_q(bed_m)?;
                Ok(SiteSample {
                    natural_y_q: bed_q,
                    engineered_y_q: bed_q,
                    normal: [0.0, 1.0, 0.0],
                    slope: 0.02,
                    curvature: 0.0,
                    moisture: if s.water_depth_m > 0.0 { 1.0 } else { 0.2 },
                    road_distance_m: 100.0,
                    shore_distance_m: s.shore_distance_m,
                    material: if bed_m < 0.0 {
                        SurfaceClass::Sand
                    } else {
                        SurfaceClass::Limestone
                    },
                    owner_id: 1,
                    revision: self.revision,
                })
            }

            fn bearing_below(&self, probe: BearingProbe) -> Result<BearingHit, SiteError> {
                probe.validate()?;
                let sample = self.sample(probe.x_q, probe.z_q, probe.layer)?;
                Ok(BearingHit {
                    y_q: sample.engineered_y_q,
                    normal: [0.0, 1.0, 0.0],
                    material: sample.material,
                    hit_source: BearingSourceKind::NaturalColumn,
                    layer: probe.layer,
                    owner_id: 1,
                    span_index: 0,
                    solid_thickness_q: Q(20_000),
                    clearance_above_q: Q::MAX,
                    revision: self.revision,
                })
            }
        }

        const COMP_JSON: &str = include_str!("../../../../godot/data/capital_composition_v06.json");
        const WF_JSON: &str = include_str!("../../../../godot/data/capital_waterfront_v06.json");
        let comp = CompositionSpec::from_json_str(COMP_JSON).unwrap();
        let plan = CapitalWaterfrontPlanV06::from_json_str(WF_JSON).unwrap();
        assert!(plan.v07_continuity.is_some());

        let (_, solved_wf) =
            solve_capital_waterfront(&comp, &plan, &CapitalCorridorMacroField).unwrap();
        let spec = WaterfrontSpec::from_capital_waterfront_v06(&comp, &plan).unwrap();
        let surface = CapitalBathymetrySiteSurface {
            grid: solved_wf.bathymetry,
            revision: 707,
        };
        let domain = build_connected_water_domain(&surface, &spec)
            .expect("Capital v0.7 connected water domain must solve cleanly");

        assert_eq!(domain.stats.dry_leak_cell_count, 0);
        assert!(domain.all_structures_grounded);
        assert!(domain.structure_contacts.len() >= 8);
        assert!(domain.stats.wet_cell_count > 1000);
        assert!(domain.stats.contour_segment_count > 80);
        assert!(domain.stats.is_non_constant);
        assert!(domain.active_portal_ids.len() >= 4);
        assert!(domain.closed_sluice_portal_ids.is_empty());

        // Solid quay deck cell is blocked with 0 water depth; central channel is connected deep water.
        let quay_pt = domain.sample_world(-260.0, -180.0).unwrap();
        assert!(!quay_pt.connected_wet);
        assert_eq!(quay_pt.water_depth_m, 0.0);
        assert_eq!(quay_pt.cell_state, WaterDomainCellState::StructureBlocked);

        let chan_pt = domain.sample_world(0.0, -140.0).unwrap();
        assert!(chan_pt.connected_wet);
        assert!(chan_pt.water_depth_m > 4.5);
        assert!(chan_pt.signed_shore_distance_m > 20.0);
    }
}
