//! Strictly Authored Non-Random Capital Masterplan Blueprint Loader, Validator & Layout Compiler.
//!
//! Enforces the architectural rule that main capitals MUST NEVER rely on procedural/random
//! generation or random prop scatter inside `masterplan_bounds_xz`. Wilderness outside capital
//! masterplan bounds remains seeded procedural.
//!
//! Pure Rust, zero Godot runtime dependencies; designed for registration in
//! `seed_core::urban_grammar` (`pub mod capital_masterplan;`).

use crc32fast::Hasher;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashMap, HashSet};
use thiserror::Error;

/// Errors returned when loading or validating a capital masterplan blueprint.
#[derive(Debug, Error)]
pub enum MasterplanError {
    #[error("failed to parse capital masterplan JSON: {0}")]
    JsonParse(#[from] serde_json::Error),
    #[error("proceduralFallbackAllowed must be false inside capital masterplan '{0}'")]
    ProceduralFallbackForbidden(String),
    #[error("randomScatterAllowed must be false inside capital masterplan '{0}'")]
    RandomScatterForbidden(String),
    #[error("masterplan '{0}' failed validation with {1} error(s)")]
    ValidationFailed(String, usize),
}

/// Top-level 5-capital registry (`data/worldgen/capitals/capitals_registry.v1.json`).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapitalsRegistry {
    pub schema_version: u32,
    pub registry_id: String,
    pub world_atlas_ref: String,
    pub masterplan_schema_ref: String,
    pub surface_binding_ref: String,
    pub facade_binding_ref: String,
    pub wilderness_policy: WildernessPolicy,
    pub capitals: Vec<CapitalRegistryEntry>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WildernessPolicy {
    pub inside_capital_masterplan_bounds: String,
    pub outside_capital_masterplan_bounds: String,
    pub procedural_fallback_allowed_in_capitals: bool,
    pub random_scatter_allowed_in_capitals: bool,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapitalRegistryEntry {
    pub city_id: String,
    pub region_id: String,
    pub display_name: String,
    pub display_name_zh: String,
    pub polity: String,
    pub biome_id: String,
    #[serde(rename = "worldCenterXZ")]
    pub world_center_xz: [f64; 2],
    pub base_elevation_m: f64,
    pub atlas_radius_m: f64,
    #[serde(rename = "masterplanBoundsXZ")]
    pub masterplan_bounds_xz: [f64; 4],
    pub status: String,
    pub blueprint_path: String,
    pub procedural_fallback_allowed: bool,
    pub random_scatter_allowed: bool,
    pub required_district_ids: Vec<String>,
    pub required_camera_count: usize,
    pub min_authored_buildings: usize,
    pub min_authored_props: usize,
}

impl CapitalsRegistry {
    pub fn from_json_str(raw: &str) -> Result<Self, MasterplanError> {
        let reg: Self = serde_json::from_str(raw)?;
        Ok(reg)
    }

    /// Returns the capital entry if `(x, z)` lies inside any registered capital's masterplan bounds.
    /// Any point returning `Some(_)` MUST NOT receive procedural city generation or random scatter.
    pub fn capital_containing_xz(&self, x: f64, z: f64) -> Option<&CapitalRegistryEntry> {
        self.capitals
            .iter()
            .find(|c| point_in_bounds_xz(x, z, &c.masterplan_bounds_xz))
    }

    /// True if procedural wilderness generation is allowed at `(x, z)`.
    pub fn allows_procedural_at_xz(&self, x: f64, z: f64) -> bool {
        self.capital_containing_xz(x, z).is_none()
    }
}

/// Complete authored non-random capital masterplan (`data/worldgen/capitals/*_masterplan.v1.json`).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CapitalMasterplan {
    pub schema_version: u32,
    pub blueprint_id: String,
    pub city_id: String,
    pub display_name: String,
    pub display_name_zh: String,
    #[serde(default)]
    pub authoring_status: String,
    pub coordinate_space: String,
    pub procedural_fallback_allowed: bool,
    pub random_scatter_allowed: bool,
    #[serde(rename = "masterplanBoundsXZ")]
    pub masterplan_bounds_xz: [f64; 4],
    pub surface_binding_ref: String,
    pub facade_binding_ref: String,
    pub catalog_registry_ref: String,
    #[serde(default)]
    pub site_plan_ref: Option<String>,
    pub streetwall_rules: StreetwallRules,
    pub lighting_rules: LightingRules,
    pub districts: Vec<MasterplanDistrict>,
    pub roads: Vec<MasterplanRoad>,
    pub plazas: Vec<MasterplanPlaza>,
    pub retaining_walls: Vec<MasterplanRetainingWall>,
    pub protected_volumes: Vec<MasterplanProtectedVolume>,
    pub buildings: Vec<MasterplanBuilding>,
    pub props: Vec<MasterplanProp>,
    #[serde(rename = "masterplan_cameras")]
    pub masterplan_cameras: Vec<MasterplanCamera>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallRules {
    pub min_commercial_frontage_coverage: f64,
    pub max_unplanned_gap_m: f64,
    pub min_building_clearance_m: f64,
    pub min_doorway_clearance_m: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LightingRules {
    pub min_lamp_spacing_m: f64,
    pub max_lamp_spacing_m: f64,
    pub curb_setback_m: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanDistrict {
    pub id: String,
    pub name: String,
    pub name_zh: String,
    pub zone_id: String,
    pub tier_id: String,
    pub archetype: String,
    pub elevation_band_m: [f64; 2],
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    pub default_surface_layer: u8,
    pub default_facade_layer: u8,
    #[serde(default)]
    pub architectural_notes: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetwallSpanSpec {
    pub side: String,
    pub start_m: f64,
    pub end_m: f64,
    pub min_coverage: f64,
    pub max_gap_m: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RoadCrossSectionSpec {
    pub carriageway_width_m: f64,
    pub carriageway_layer: u8,
    pub gutter_width_m: f64,
    pub gutter_layer: u8,
    pub curb_width_m: f64,
    pub curb_layer: u8,
    pub sidewalk_width_m: f64,
    pub sidewalk_layer: u8,
    pub frontage_apron_width_m: f64,
    pub frontage_apron_layer: u8,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanRoad {
    pub id: String,
    pub name: String,
    pub district: String,
    pub kind: String,
    #[serde(rename = "centerlineXYZ")]
    pub centerline_xyz: Vec<[f64; 3]>,
    pub width_m: f64,
    pub max_grade: f64,
    #[serde(default)]
    pub is_ceremonial_axis: bool,
    #[serde(default)]
    pub requires_continuous_streetwall: bool,
    #[serde(default)]
    pub streetwall_spans: Vec<StreetwallSpanSpec>,
    pub connects: Vec<String>,
    pub cross_section: RoadCrossSectionSpec,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReservedEventRing {
    pub inner_radius_m: f64,
    pub outer_radius_m: f64,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlazaPavingRing {
    pub id: String,
    pub inner_radius_m: f64,
    pub outer_radius_m: f64,
    pub surface_layer: u8,
    pub secondary_surface_layer: u8,
    #[serde(default)]
    pub facade_ground_layer: Option<u8>,
    pub uv_mode: String,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanPlaza {
    pub id: String,
    pub name: String,
    pub district: String,
    #[serde(rename = "centerXYZ")]
    pub center_xyz: [f64; 3],
    pub outer_radius_m: f64,
    pub focal_prop_id: String,
    pub facade_accent_layer: u8,
    pub reserved_event_ring: ReservedEventRing,
    pub paving_rings: Vec<PlazaPavingRing>,
    #[serde(default)]
    pub enclosing_frontage_edges: Vec<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanRetainingWall {
    pub id: String,
    pub district: String,
    #[serde(rename = "startXYZ")]
    pub start_xyz: [f64; 3],
    #[serde(rename = "endXYZ")]
    pub end_xyz: [f64; 3],
    pub height_m: f64,
    pub facade_binding_layer: u8,
    pub module_asset_id: String,
    #[serde(default)]
    pub articulation_style: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanProtectedVolume {
    pub id: String,
    pub kind: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    pub min_y: f64,
    pub max_y: f64,
    #[serde(default)]
    pub notes: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanBuilding {
    pub id: String,
    pub asset_id: String,
    pub district: String,
    pub lot_id: String,
    pub pos_m: [f64; 3],
    pub yaw_deg: f64,
    /// `[width_x, depth_z, height_y]` in meters.
    pub footprint_m: [f64; 3],
    pub street_frontage_edge: String,
    #[serde(default)]
    pub frontage_side: String,
    pub entrance_world_pos: [f64; 3],
    pub facade_binding_layer: u8,
    pub role: String,
    #[serde(default)]
    pub stories: u8,
    #[serde(default)]
    pub landmark_id: Option<String>,
    #[serde(default)]
    pub allow_road_span: bool,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanProp {
    pub id: String,
    pub asset_id: String,
    pub district: String,
    pub cluster_id: String,
    pub prop_role: String,
    pub pos_m: [f64; 3],
    pub yaw_deg: f64,
    /// `[width_x, depth_z, height_y]` in meters.
    pub footprint_m: [f64; 3],
    pub surface_zone: String,
    #[serde(default)]
    pub lamp_line_id: Option<String>,
    #[serde(default)]
    pub co_seated_with: Option<String>,
    #[serde(default, rename = "facingTargetXZ")]
    pub facing_target_xz: Option<[f64; 2]>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MasterplanCamera {
    pub id: String,
    pub name: String,
    pub district: String,
    pub camera_mode: String,
    pub eye_m: [f64; 3],
    pub target_m: [f64; 3],
    pub pavement_y_m: f64,
    pub fov_deg: f64,
    pub subject: String,
    pub verification_focus: Vec<String>,
    #[serde(default)]
    pub min_wall_clearance_m: Option<f64>,
    #[serde(default)]
    pub expected_visible_ids: Vec<String>,
}

/// 3D Axis-Aligned Bounding Box (for rotated footprint XZ + elevation band Y).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Aabb3 {
    pub x0: f64,
    pub x1: f64,
    pub y0: f64,
    pub y1: f64,
    pub z0: f64,
    pub z1: f64,
}

impl Aabb3 {
    pub fn from_footprint(pos: [f64; 3], footprint_wdh: [f64; 3], yaw_deg: f64) -> Self {
        let rad = yaw_deg.to_radians();
        let c = rad.cos().abs();
        let s = rad.sin().abs();
        let hx = 0.5 * (footprint_wdh[0] * c + footprint_wdh[1] * s);
        let hz = 0.5 * (footprint_wdh[0] * s + footprint_wdh[1] * c);
        Self {
            x0: pos[0] - hx,
            x1: pos[0] + hx,
            y0: pos[1],
            y1: pos[1] + footprint_wdh[2],
            z0: pos[2] - hz,
            z1: pos[2] + hz,
        }
    }

    pub fn y_overlaps(&self, other: &Self) -> bool {
        self.y0 < other.y1 - 0.05 && other.y0 < self.y1 - 0.05
    }

    pub fn xz_overlaps(&self, other: &Self) -> bool {
        !(self.x1 <= other.x0 || other.x1 <= self.x0 || self.z1 <= other.z0 || other.z1 <= self.z0)
    }

    pub fn xz_distance(&self, other: &Self) -> f64 {
        let dx = (self.x0 - other.x1).max(other.x0 - self.x1).max(0.0);
        let dz = (self.z0 - other.z1).max(other.z0 - self.z1).max(0.0);
        dx.hypot(dz)
    }

    pub fn xz_point_distance(&self, px: f64, pz: f64) -> f64 {
        let cx = px.clamp(self.x0, self.x1);
        let cz = pz.clamp(self.z0, self.z1);
        (px - cx).hypot(pz - cz)
    }
}

/// Validation diagnostic entry.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct AuditIssue {
    pub code: String,
    pub detail: String,
}

/// Complete spatial & governance validation report for a `CapitalMasterplan`.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct MasterplanAuditReport {
    pub ok: bool,
    pub city_id: String,
    pub procedural_fallback_allowed: bool,
    pub random_scatter_allowed: bool,
    pub district_count: usize,
    pub road_count: usize,
    pub plaza_count: usize,
    pub building_count: usize,
    pub prop_count: usize,
    pub camera_count: usize,
    pub building_overlaps: usize,
    pub prop_overlaps: usize,
    pub road_intrusions: usize,
    pub doorway_obstructions: usize,
    pub plaza_ring_intrusions: usize,
    pub camera_obstructions: usize,
    pub issues: Vec<AuditIssue>,
}

/// Deterministic compiled building placement emitted for runtime hydration.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct CompiledBuildingPlacement {
    pub id: String,
    pub asset_id: String,
    pub district: String,
    pub lot_id: String,
    pub pos_m: [f64; 3],
    pub yaw_deg: f64,
    pub footprint_m: [f64; 3],
    pub facade_binding_layer: u8,
    pub entrance_world_pos: [f64; 3],
    pub role: String,
}

/// Deterministic compiled prop placement emitted for runtime hydration.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct CompiledPropPlacement {
    pub id: String,
    pub asset_id: String,
    pub district: String,
    pub cluster_id: String,
    pub prop_role: String,
    pub pos_m: [f64; 3],
    pub yaw_deg: f64,
    pub footprint_m: [f64; 3],
    pub surface_zone: String,
}

/// Deterministic layout artifact compiled from a validated `CapitalMasterplan`.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct CompiledCapitalLayout {
    pub city_id: String,
    pub blueprint_id: String,
    pub masterplan_bounds_xz: [f64; 4],
    pub procedural_fallback_allowed: bool,
    pub random_scatter_allowed: bool,
    pub layout_crc32: u32,
    pub buildings: Vec<CompiledBuildingPlacement>,
    pub props: Vec<CompiledPropPlacement>,
    pub cameras: Vec<MasterplanCamera>,
    pub counts_by_district: BTreeMap<String, (usize, usize)>,
}

impl CompiledCapitalLayout {
    /// Returns true if `(x, z)` lies inside this capital's non-random masterplan bounds.
    pub fn forbids_procedural_at_xz(&self, x: f64, z: f64) -> bool {
        point_in_bounds_xz(x, z, &self.masterplan_bounds_xz)
    }
}

impl CapitalMasterplan {
    pub fn from_json_str(raw: &str) -> Result<Self, MasterplanError> {
        let mp: Self = serde_json::from_str(raw)?;
        if mp.procedural_fallback_allowed {
            return Err(MasterplanError::ProceduralFallbackForbidden(mp.city_id));
        }
        if mp.random_scatter_allowed {
            return Err(MasterplanError::RandomScatterForbidden(mp.city_id));
        }
        Ok(mp)
    }

    pub fn contains_xz(&self, x: f64, z: f64) -> bool {
        point_in_bounds_xz(x, z, &self.masterplan_bounds_xz)
    }
}

pub fn point_in_bounds_xz(x: f64, z: f64, bounds_xz: &[f64; 4]) -> bool {
    x >= bounds_xz[0] && x <= bounds_xz[2] && z >= bounds_xz[1] && z <= bounds_xz[3]
}

fn segment_distance_to_aabb_xz(ax: f64, az: f64, bx: f64, bz: f64, box3: &Aabb3) -> f64 {
    let seg_len = (bx - ax).hypot(bz - az);
    let steps = ((seg_len / 0.5).ceil() as usize).max(8);
    let mut best = f64::INFINITY;
    for i in 0..=steps {
        let t = (i as f64) / (steps as f64);
        let x = ax + (bx - ax) * t;
        let z = az + (bz - az) * t;
        let d = box3.xz_point_distance(x, z);
        if d < best {
            best = d;
        }
        if best == 0.0 {
            return 0.0;
        }
    }
    best
}

fn ray_intersects_aabb3(eye: [f64; 3], target: [f64; 3], b: &Aabb3) -> Option<(f64, f64)> {
    let dir = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
    let mins = [b.x0, b.y0, b.z0];
    let maxs = [b.x1, b.y1, b.z1];
    let mut t_min = 0.0_f64;
    let mut t_max = 1.0_f64;
    for axis in 0..3 {
        if dir[axis].abs() < 1e-9 {
            if eye[axis] < mins[axis] || eye[axis] > maxs[axis] {
                return None;
            }
        } else {
            let mut t1 = (mins[axis] - eye[axis]) / dir[axis];
            let mut t2 = (maxs[axis] - eye[axis]) / dir[axis];
            if t1 > t2 {
                std::mem::swap(&mut t1, &mut t2);
            }
            t_min = t_min.max(t1);
            t_max = t_max.min(t2);
            if t_min > t_max {
                return None;
            }
        }
    }
    Some((t_min, t_max))
}

fn measure_interval_coverage(intervals: &[(f64, f64)], span_start: f64, span_end: f64) -> (f64, f64) {
    let mut clipped: Vec<(f64, f64)> = intervals
        .iter()
        .filter_map(|&(a, b)| {
            let lo = a.min(b).max(span_start);
            let hi = a.max(b).min(span_end);
            (hi > lo).then_some((lo, hi))
        })
        .collect();
    clipped.sort_by(|u, v| u.0.total_cmp(&v.0));

    let mut merged: Vec<(f64, f64)> = Vec::new();
    for (lo, hi) in clipped {
        if let Some(last) = merged.last_mut() {
            if lo <= last.1 + 1e-4 {
                last.1 = last.1.max(hi);
                continue;
            }
        }
        merged.push((lo, hi));
    }

    let total_len = (span_end - span_start).max(1e-6);
    let mut covered = 0.0;
    let mut max_gap = 0.0_f64;
    let mut prev = span_start;
    for (lo, hi) in merged {
        covered += hi - lo;
        max_gap = max_gap.max(lo - prev);
        prev = hi;
    }
    max_gap = max_gap.max(span_end - prev);
    (covered / total_len, max_gap)
}

/// Strictly validates a `CapitalMasterplan` against non-random governance, bounds,
/// optional real `world_glb` catalog ID set, spatial collisions/clearances, continuous
/// streetwalls, plaza reserved event rings, rhythmic lamp lines, and camera sightlines.
pub fn validate_masterplan(
    mp: &CapitalMasterplan,
    world_glb_catalog_ids: Option<&HashSet<String>>,
) -> MasterplanAuditReport {
    let mut issues: Vec<AuditIssue> = Vec::new();
    let mut push_issue = |code: &str, detail: String| {
        issues.push(AuditIssue {
            code: code.to_string(),
            detail,
        });
    };

    if mp.procedural_fallback_allowed {
        push_issue(
            "PROCEDURAL_FALLBACK_FORBIDDEN",
            "proceduralFallbackAllowed must be false".to_string(),
        );
    }
    if mp.random_scatter_allowed {
        push_issue(
            "RANDOM_SCATTER_FORBIDDEN",
            "randomScatterAllowed must be false".to_string(),
        );
    }
    if mp.coordinate_space != "godot_world_m" {
        push_issue(
            "BAD_COORDINATE_SPACE",
            format!("expected godot_world_m, got {}", mp.coordinate_space),
        );
    }
    if mp.masterplan_bounds_xz[0] >= mp.masterplan_bounds_xz[2]
        || mp.masterplan_bounds_xz[1] >= mp.masterplan_bounds_xz[3]
    {
        push_issue("BAD_BOUNDS", format!("{:?}", mp.masterplan_bounds_xz));
    }

    let district_ids: HashSet<&str> = mp.districts.iter().map(|d| d.id.as_str()).collect();
    let mut plaza_edges: HashSet<&str> = HashSet::new();
    for pl in &mp.plazas {
        if !district_ids.contains(pl.district.as_str()) {
            push_issue(
                "UNKNOWN_PLAZA_DISTRICT",
                format!("{} -> {}", pl.id, pl.district),
            );
        }
        if pl.facade_accent_layer > 15 {
            push_issue("BAD_PLAZA_FACADE", format!("{}: {}", pl.id, pl.facade_accent_layer));
        }
        for ring in &pl.paving_rings {
            if ring.surface_layer > 23 || ring.secondary_surface_layer > 23 {
                push_issue("BAD_PLAZA_SURFACE_LAYER", format!("{}.{}", pl.id, ring.id));
            }
        }
        for edge in &pl.enclosing_frontage_edges {
            plaza_edges.insert(edge.as_str());
        }
    }

    let road_ids: HashSet<&str> = mp.roads.iter().map(|r| r.id.as_str()).collect();
    for r in &mp.roads {
        if !district_ids.contains(r.district.as_str()) {
            push_issue("UNKNOWN_ROAD_DISTRICT", format!("{} -> {}", r.id, r.district));
        }
        let cs = &r.cross_section;
        if cs.carriageway_layer > 23
            || cs.gutter_layer > 23
            || cs.curb_layer > 23
            || cs.sidewalk_layer > 23
            || cs.frontage_apron_layer > 23
        {
            push_issue("BAD_ROAD_SURFACE_LAYER", r.id.clone());
        }
        for pt in &r.centerline_xyz {
            if !mp.contains_xz(pt[0], pt[2]) {
                push_issue("ROAD_OUT_OF_BOUNDS", format!("{} {:?}", r.id, pt));
            }
        }
    }

    if mp.buildings.len() < 60 {
        push_issue(
            "INSUFFICIENT_BUILDINGS",
            format!("need >= 60 buildings, got {}", mp.buildings.len()),
        );
    }
    if mp.props.len() < 120 {
        push_issue(
            "INSUFFICIENT_PROPS",
            format!("need >= 120 props, got {}", mp.props.len()),
        );
    }
    if mp.masterplan_cameras.len() < 8 {
        push_issue(
            "INSUFFICIENT_CAMERAS",
            format!("need >= 8 cameras, got {}", mp.masterplan_cameras.len()),
        );
    }

    let mut bld_ids: HashSet<&str> = HashSet::new();
    let mut bld_boxes: Vec<(&MasterplanBuilding, Aabb3)> = Vec::with_capacity(mp.buildings.len());
    for b in &mp.buildings {
        if !bld_ids.insert(b.id.as_str()) {
            push_issue("DUPLICATE_BUILDING_ID", b.id.clone());
        }
        if !district_ids.contains(b.district.as_str()) {
            push_issue("UNKNOWN_BUILDING_DISTRICT", format!("{} -> {}", b.id, b.district));
        }
        if !road_ids.contains(b.street_frontage_edge.as_str())
            && !plaza_edges.contains(b.street_frontage_edge.as_str())
        {
            push_issue(
                "UNKNOWN_BUILDING_FRONTAGE_EDGE",
                format!("{} -> {}", b.id, b.street_frontage_edge),
            );
        }
        if b.facade_binding_layer > 15 {
            push_issue(
                "BAD_BUILDING_FACADE_LAYER",
                format!("{}: {}", b.id, b.facade_binding_layer),
            );
        }
        if !mp.contains_xz(b.pos_m[0], b.pos_m[2]) {
            push_issue("BUILDING_OUT_OF_BOUNDS", b.id.clone());
        }
        if let Some(cat) = world_glb_catalog_ids {
            if !cat.contains(&b.asset_id) {
                push_issue("BUILDING_ASSET_MISSING", format!("{} -> {}", b.id, b.asset_id));
            }
        }
        bld_boxes.push((b, Aabb3::from_footprint(b.pos_m, b.footprint_m, b.yaw_deg)));
    }

    // Building-Building overlaps & clearance
    let mut building_overlaps = 0usize;
    let min_bld_clear = mp.streetwall_rules.min_building_clearance_m;
    for i in 0..bld_boxes.len() {
        for j in (i + 1)..bld_boxes.len() {
            let (ba, box_a) = bld_boxes[i];
            let (bb, box_b) = bld_boxes[j];
            if !box_a.y_overlaps(&box_b) {
                continue;
            }
            if box_a.xz_overlaps(&box_b) {
                building_overlaps += 1;
                push_issue("BUILDING_OVERLAP", format!("{} overlaps {}", ba.id, bb.id));
            } else {
                let d = box_a.xz_distance(&box_b);
                if d < min_bld_clear - 1e-4 {
                    building_overlaps += 1;
                    push_issue(
                        "BUILDING_CLEARANCE",
                        format!("{} <-> {} clearance {:.3}m", ba.id, bb.id, d),
                    );
                }
            }
        }
    }

    // Building vs Road carriageway
    let mut road_intrusions = 0usize;
    for &(b, b_box) in &bld_boxes {
        if b.allow_road_span {
            continue;
        }
        for r in &mp.roads {
            let half_road =
                r.cross_section.carriageway_width_m * 0.5 + r.cross_section.gutter_width_m + r.cross_section.curb_width_m;
            for seg in r.centerline_xyz.windows(2) {
                let r_min_y = seg[0][1].min(seg[1][1]) - 0.5;
                let r_max_y = seg[0][1].max(seg[1][1]) + 3.5;
                if b_box.y1 <= r_min_y || b_box.y0 >= r_max_y {
                    continue;
                }
                let d = segment_distance_to_aabb_xz(seg[0][0], seg[0][2], seg[1][0], seg[1][2], &b_box);
                if d < half_road - 0.05 {
                    road_intrusions += 1;
                    push_issue(
                        "BUILDING_ROAD_INTRUSION",
                        format!("{} intrudes {} ({:.2}m < {:.2}m)", b.id, r.id, d, half_road),
                    );
                }
            }
        }
    }

    // Props indexing & catalog check
    let mut prop_ids: HashSet<&str> = HashSet::new();
    let mut prop_boxes: Vec<(&MasterplanProp, Aabb3)> = Vec::with_capacity(mp.props.len());
    for p in &mp.props {
        if !prop_ids.insert(p.id.as_str()) {
            push_issue("DUPLICATE_PROP_ID", p.id.clone());
        }
        if !district_ids.contains(p.district.as_str()) {
            push_issue("UNKNOWN_PROP_DISTRICT", format!("{} -> {}", p.id, p.district));
        }
        if !mp.contains_xz(p.pos_m[0], p.pos_m[2]) {
            push_issue("PROP_OUT_OF_BOUNDS", p.id.clone());
        }
        if let Some(cat) = world_glb_catalog_ids {
            if !cat.contains(&p.asset_id) {
                push_issue("PROP_ASSET_MISSING", format!("{} -> {}", p.id, p.asset_id));
            }
        }
        prop_boxes.push((p, Aabb3::from_footprint(p.pos_m, p.footprint_m, p.yaw_deg)));
    }

    let focal_prop_ids: HashSet<&str> = mp.plazas.iter().map(|pl| pl.focal_prop_id.as_str()).collect();
    for pl in &mp.plazas {
        if !prop_ids.contains(pl.focal_prop_id.as_str()) {
            push_issue(
                "PLAZA_FOCAL_PROP_MISSING",
                format!("{} -> {}", pl.id, pl.focal_prop_id),
            );
        }
    }

    // Prop vs Building (>= 0.2m clearance, zero overlap)
    let mut prop_overlaps = 0usize;
    for &(p, p_box) in &prop_boxes {
        for &(b, b_box) in &bld_boxes {
            if !p_box.y_overlaps(&b_box) {
                continue;
            }
            let d = p_box.xz_distance(&b_box);
            if p_box.xz_overlaps(&b_box) || d < 0.2 - 1e-4 {
                prop_overlaps += 1;
                push_issue(
                    "PROP_BUILDING_CLEARANCE",
                    format!("{} <-> {} ({:.3}m < 0.2m)", p.id, b.id, d),
                );
            }
        }
    }

    // Prop vs Prop (respecting symmetric co_seated_with pairs)
    for i in 0..prop_boxes.len() {
        for j in (i + 1)..prop_boxes.len() {
            let (pa, box_a) = prop_boxes[i];
            let (pb, box_b) = prop_boxes[j];
            if pa.co_seated_with.as_deref() == Some(pb.id.as_str())
                && pb.co_seated_with.as_deref() == Some(pa.id.as_str())
            {
                continue;
            }
            if !box_a.y_overlaps(&box_b) {
                continue;
            }
            let d = box_a.xz_distance(&box_b);
            if box_a.xz_overlaps(&box_b) || d < 0.2 - 1e-4 {
                prop_overlaps += 1;
                push_issue(
                    "PROP_PROP_CLEARANCE",
                    format!("{} <-> {} ({:.3}m < 0.2m)", pa.id, pb.id, d),
                );
            }
        }
    }

    // Prop vs Road Carriageway
    for &(p, p_box) in &prop_boxes {
        if focal_prop_ids.contains(p.id.as_str()) {
            continue;
        }
        for r in &mp.roads {
            let half_carriage = r.cross_section.carriageway_width_m * 0.5;
            for seg in r.centerline_xyz.windows(2) {
                let r_min_y = seg[0][1].min(seg[1][1]) - 0.5;
                let r_max_y = seg[0][1].max(seg[1][1]) + 2.5;
                if p_box.y1 <= r_min_y || p_box.y0 >= r_max_y {
                    continue;
                }
                let d = segment_distance_to_aabb_xz(seg[0][0], seg[0][2], seg[1][0], seg[1][2], &p_box);
                if d < half_carriage + 0.2 - 1e-4 {
                    road_intrusions += 1;
                    push_issue(
                        "PROP_ROAD_INTRUSION",
                        format!("{} intrudes {} ({:.2}m)", p.id, r.id, d),
                    );
                }
            }
        }
    }

    // Protected Volumes audit
    for pv in &mp.protected_volumes {
        let pv_box = Aabb3 {
            x0: pv.bounds_xz[0],
            x1: pv.bounds_xz[2],
            y0: pv.min_y,
            y1: pv.max_y,
            z0: pv.bounds_xz[1],
            z1: pv.bounds_xz[3],
        };
        for &(b, b_box) in &bld_boxes {
            if b_box.y_overlaps(&pv_box) && b_box.xz_overlaps(&pv_box) {
                push_issue("BUILDING_IN_PROTECTED_VOLUME", format!("{} -> {}", b.id, pv.id));
            }
        }
        for &(p, p_box) in &prop_boxes {
            if p_box.y_overlaps(&pv_box) && p_box.xz_overlaps(&pv_box) {
                push_issue("PROP_IN_PROTECTED_VOLUME", format!("{} -> {}", p.id, pv.id));
            }
        }
    }

    // Doorway obstructions
    let mut doorway_obstructions = 0usize;
    let min_door_r = mp.streetwall_rules.min_doorway_clearance_m;
    for &(b, _) in &bld_boxes {
        let [ex, ey, ez] = b.entrance_world_pos;
        for &(p, p_box) in &prop_boxes {
            if (p.pos_m[1] - ey).abs() > 2.0 {
                continue;
            }
            let d = p_box.xz_point_distance(ex, ez);
            if d < min_door_r - 1e-4 {
                doorway_obstructions += 1;
                push_issue(
                    "DOORWAY_OBSTRUCTION",
                    format!("{} blocks {} entrance ({:.2}m)", p.id, b.id, d),
                );
            }
        }
    }

    // Plaza reserved event rings
    let mut plaza_ring_intrusions = 0usize;
    for pl in &mp.plazas {
        let [pcx, pcy, pcz] = pl.center_xyz;
        let r_in = pl.reserved_event_ring.inner_radius_m;
        let r_out = pl.reserved_event_ring.outer_radius_m;
        for &(p, p_box) in &prop_boxes {
            if (p.pos_m[1] - pcy).abs() > 3.0 {
                continue;
            }
            let min_d = p_box.xz_point_distance(pcx, pcz);
            let far_x = if (pcx - p_box.x0).abs() > (pcx - p_box.x1).abs() {
                p_box.x0
            } else {
                p_box.x1
            };
            let far_z = if (pcz - p_box.z0).abs() > (pcz - p_box.z1).abs() {
                p_box.z0
            } else {
                p_box.z1
            };
            let max_d = (pcx - far_x).hypot(pcz - far_z);
            if min_d < r_out - 1e-4 && max_d > r_in + 1e-4 {
                plaza_ring_intrusions += 1;
                push_issue(
                    "PLAZA_EVENT_RING_INTRUSION",
                    format!("{} intrudes {} [{}, {}]", p.id, pl.id, r_in, r_out),
                );
            }
        }
        for &(b, b_box) in &bld_boxes {
            if (b.pos_m[1] - pcy).abs() > 3.0 {
                continue;
            }
            if b_box.xz_point_distance(pcx, pcz) < r_out - 1e-4 {
                plaza_ring_intrusions += 1;
                push_issue("BUILDING_IN_PLAZA_EVENT_RING", format!("{} -> {}", b.id, pl.id));
            }
        }
    }

    // Continuous streetwalls along Commercial Street
    for r in &mp.roads {
        if !r.requires_continuous_streetwall || r.centerline_xyz.len() < 2 {
            continue;
        }
        let p0 = r.centerline_xyz[0];
        let p1 = r.centerline_xyz[r.centerline_xyz.len() - 1];
        let axis_len = (p1[0] - p0[0]).hypot(p1[2] - p0[2]).max(1e-6);
        let ux = (p1[0] - p0[0]) / axis_len;
        let uz = (p1[2] - p0[2]) / axis_len;
        for span in &r.streetwall_spans {
            let mut intervals = Vec::new();
            for &(b, b_box) in &bld_boxes {
                if b.street_frontage_edge != r.id {
                    continue;
                }
                let side_matches = matches!(
                    (span.side.as_str(), b.frontage_side.as_str()),
                    ("north", "south")
                        | ("south", "north")
                        | ("west", "east")
                        | ("east", "west")
                );
                if !side_matches {
                    continue;
                }
                let corners = [
                    (b_box.x0, b_box.z0),
                    (b_box.x1, b_box.z0),
                    (b_box.x1, b_box.z1),
                    (b_box.x0, b_box.z1),
                ];
                let mut lo = f64::INFINITY;
                let mut hi = f64::NEG_INFINITY;
                for (cx, cz) in corners {
                    let proj = (cx - p0[0]) * ux + (cz - p0[2]) * uz;
                    lo = lo.min(proj);
                    hi = hi.max(proj);
                }
                if hi > span.start_m && lo < span.end_m {
                    intervals.push((lo, hi));
                }
            }
            let (cov, max_gap) = measure_interval_coverage(&intervals, span.start_m, span.end_m);
            if cov < span.min_coverage - 1e-4 {
                push_issue(
                    "STREETWALL_COVERAGE_LOW",
                    format!("{}:{} cov={:.3} < {:.3}", r.id, span.side, cov, span.min_coverage),
                );
            }
            if max_gap > span.max_gap_m + 1e-4 {
                push_issue(
                    "STREETWALL_GAP_TOO_WIDE",
                    format!("{}:{} gap={:.2}m > {:.2}m", r.id, span.side, max_gap, span.max_gap_m),
                );
            }
        }
    }

    // Rhythmic lamp line spacing audit
    let mut lamp_lines: HashMap<&str, Vec<&MasterplanProp>> = HashMap::new();
    for p in &mp.props {
        if p.prop_role == "streetlamp" {
            if let Some(ref lid) = p.lamp_line_id {
                lamp_lines.entry(lid.as_str()).or_default().push(p);
            }
        }
    }
    for (lid, line) in lamp_lines {
        for pair in line.windows(2) {
            let d = (pair[1].pos_m[0] - pair[0].pos_m[0]).hypot(pair[1].pos_m[2] - pair[0].pos_m[2]);
            if d < mp.lighting_rules.min_lamp_spacing_m - 0.05
                || d > mp.lighting_rules.max_lamp_spacing_m + 0.05
            {
                push_issue(
                    "LAMP_SPACING_OUT_OF_RANGE",
                    format!("{}: {} -> {} ({:.2}m)", lid, pair[0].id, pair[1].id, d),
                );
            }
        }
    }

    // Curated Cameras audit (wall clearance, eye height, 3D line-of-sight)
    let mut camera_obstructions = 0usize;
    for cam in &mp.masterplan_cameras {
        if !mp.contains_xz(cam.eye_m[0], cam.eye_m[2])
            || !mp.contains_xz(cam.target_m[0], cam.target_m[2])
        {
            push_issue("CAMERA_OUT_OF_BOUNDS", cam.id.clone());
        }
        let eye_h = cam.eye_m[1] - cam.pavement_y_m;
        if cam.camera_mode == "player_eye" && !(1.50..=1.85).contains(&eye_h) {
            push_issue("CAMERA_BAD_EYE_HEIGHT", format!("{}: {:.2}m", cam.id, eye_h));
        } else if eye_h < 1.4 {
            push_issue("CAMERA_KNEE_HEIGHT", format!("{}: {:.2}m", cam.id, eye_h));
        }
        let min_clear = cam.min_wall_clearance_m.unwrap_or(1.5);
        let expected: HashSet<&str> = cam.expected_visible_ids.iter().map(|s| s.as_str()).collect();
        for &(b, b_box) in &bld_boxes {
            if cam.eye_m[1] >= b_box.y0 - 1.0 && cam.eye_m[1] <= b_box.y1 + 1.0 {
                let d = b_box.xz_point_distance(cam.eye_m[0], cam.eye_m[2]);
                if d < min_clear - 1e-4 {
                    camera_obstructions += 1;
                    push_issue(
                        "CAMERA_WALL_CLIPPING",
                        format!("{} too close to {} ({:.2}m)", cam.id, b.id, d),
                    );
                }
            }
            if !expected.contains(b.id.as_str()) && !b.allow_road_span {
                if let Some((t_min, _)) = ray_intersects_aabb3(cam.eye_m, cam.target_m, &b_box) {
                    if t_min > 0.01 && t_min < 0.92 {
                        camera_obstructions += 1;
                        push_issue(
                            "CAMERA_LOS_BLOCKED",
                            format!("{} blocked by {} at t={:.3}", cam.id, b.id, t_min),
                        );
                    }
                }
            }
        }
        for &(p, p_box) in &prop_boxes {
            if cam.eye_m[1] >= p_box.y0 - 0.3 && cam.eye_m[1] <= p_box.y1 + 0.3 {
                let d = p_box.xz_point_distance(cam.eye_m[0], cam.eye_m[2]);
                if d < 0.8 - 1e-4 {
                    camera_obstructions += 1;
                    push_issue(
                        "CAMERA_PROP_CLIPPING",
                        format!("{} too close to {} ({:.2}m)", cam.id, p.id, d),
                    );
                }
            }
        }
    }

    MasterplanAuditReport {
        ok: issues.is_empty(),
        city_id: mp.city_id.clone(),
        procedural_fallback_allowed: mp.procedural_fallback_allowed,
        random_scatter_allowed: mp.random_scatter_allowed,
        district_count: mp.districts.len(),
        road_count: mp.roads.len(),
        plaza_count: mp.plazas.len(),
        building_count: mp.buildings.len(),
        prop_count: mp.props.len(),
        camera_count: mp.masterplan_cameras.len(),
        building_overlaps,
        prop_overlaps,
        road_intrusions,
        doorway_obstructions,
        plaza_ring_intrusions,
        camera_obstructions,
        issues,
    }
}

/// Deterministically compiles a validated `CapitalMasterplan` into a stable sorted layout
/// with a reproducible CRC32 layout fingerprint. Rejects invalid or random-fallback plans.
pub fn compile_masterplan_layout(
    mp: &CapitalMasterplan,
    world_glb_catalog_ids: Option<&HashSet<String>>,
) -> Result<CompiledCapitalLayout, MasterplanError> {
    let report = validate_masterplan(mp, world_glb_catalog_ids);
    if !report.ok {
        return Err(MasterplanError::ValidationFailed(
            mp.city_id.clone(),
            report.issues.len(),
        ));
    }

    let mut buildings: Vec<CompiledBuildingPlacement> = mp
        .buildings
        .iter()
        .map(|b| CompiledBuildingPlacement {
            id: b.id.clone(),
            asset_id: b.asset_id.clone(),
            district: b.district.clone(),
            lot_id: b.lot_id.clone(),
            pos_m: b.pos_m,
            yaw_deg: b.yaw_deg,
            footprint_m: b.footprint_m,
            facade_binding_layer: b.facade_binding_layer,
            entrance_world_pos: b.entrance_world_pos,
            role: b.role.clone(),
        })
        .collect();
    buildings.sort_by(|a, b| a.id.cmp(&b.id));

    let mut props: Vec<CompiledPropPlacement> = mp
        .props
        .iter()
        .map(|p| CompiledPropPlacement {
            id: p.id.clone(),
            asset_id: p.asset_id.clone(),
            district: p.district.clone(),
            cluster_id: p.cluster_id.clone(),
            prop_role: p.prop_role.clone(),
            pos_m: p.pos_m,
            yaw_deg: p.yaw_deg,
            footprint_m: p.footprint_m,
            surface_zone: p.surface_zone.clone(),
        })
        .collect();
    props.sort_by(|a, b| a.id.cmp(&b.id));

    let mut cameras = mp.masterplan_cameras.clone();
    cameras.sort_by(|a, b| a.id.cmp(&b.id));

    let mut counts_by_district: BTreeMap<String, (usize, usize)> = BTreeMap::new();
    for d in &mp.districts {
        counts_by_district.insert(d.id.clone(), (0, 0));
    }
    for b in &buildings {
        counts_by_district.entry(b.district.clone()).or_default().0 += 1;
    }
    for p in &props {
        counts_by_district.entry(p.district.clone()).or_default().1 += 1;
    }

    let mut hasher = Hasher::new();
    hasher.update(mp.blueprint_id.as_bytes());
    hasher.update(mp.city_id.as_bytes());
    for b in &buildings {
        hasher.update(b.id.as_bytes());
        hasher.update(b.asset_id.as_bytes());
        for v in b.pos_m {
            hasher.update(&((v * 1000.0).round() as i64).to_le_bytes());
        }
    }
    for p in &props {
        hasher.update(p.id.as_bytes());
        hasher.update(p.asset_id.as_bytes());
        for v in p.pos_m {
            hasher.update(&((v * 1000.0).round() as i64).to_le_bytes());
        }
    }
    let layout_crc32 = hasher.finalize();

    Ok(CompiledCapitalLayout {
        city_id: mp.city_id.clone(),
        blueprint_id: mp.blueprint_id.clone(),
        masterplan_bounds_xz: mp.masterplan_bounds_xz,
        procedural_fallback_allowed: false,
        random_scatter_allowed: false,
        layout_crc32,
        buildings,
        props,
        cameras,
        counts_by_district,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    const GREYHARBOR_JSON: &str =
        include_str!("../../../../data/worldgen/capitals/greyharbor_masterplan.v1.json");
    const REGISTRY_JSON: &str =
        include_str!("../../../../data/worldgen/capitals/capitals_registry.v1.json");

    #[test]
    fn greyharbor_masterplan_loads_validates_and_compiles_deterministically() {
        let mp = CapitalMasterplan::from_json_str(GREYHARBOR_JSON)
            .expect("greyharbor masterplan parses and forbids procedural fallback");
        assert!(!mp.procedural_fallback_allowed);
        assert!(!mp.random_scatter_allowed);

        let report = validate_masterplan(&mp, None);
        assert!(report.ok, "unexpected issues: {:?}", report.issues);
        assert!(report.building_count >= 60);
        assert!(report.prop_count >= 120);
        assert!(report.camera_count >= 8);
        assert_eq!(report.building_overlaps, 0);
        assert_eq!(report.prop_overlaps, 0);
        assert_eq!(report.road_intrusions, 0);
        assert_eq!(report.doorway_obstructions, 0);
        assert_eq!(report.plaza_ring_intrusions, 0);
        assert_eq!(report.camera_obstructions, 0);

        let compiled_a = compile_masterplan_layout(&mp, None).expect("compile A");
        let compiled_b = compile_masterplan_layout(&mp, None).expect("compile B");
        assert_eq!(compiled_a.layout_crc32, compiled_b.layout_crc32);
        assert!(compiled_a.forbids_procedural_at_xz(48.5, -452.2));
        assert!(!compiled_a.forbids_procedural_at_xz(-1660.0, -590.0));
    }

    #[test]
    fn five_capitals_registry_forbids_random_generation_in_all_capitals() {
        let reg = CapitalsRegistry::from_json_str(REGISTRY_JSON).expect("parse registry");
        assert_eq!(reg.capitals.len(), 5);
        for cap in &reg.capitals {
            assert!(!cap.procedural_fallback_allowed);
            assert!(!cap.random_scatter_allowed);
        }
        assert!(!reg.allows_procedural_at_xz(0.0, -520.0));
        assert!(!reg.allows_procedural_at_xz(4020.0, 880.0));
        assert!(reg.allows_procedural_at_xz(-1660.0, -590.0));
    }

    #[test]
    fn rejects_procedural_fallback_and_building_overlap_mutations() {
        let mut bad_json = GREYHARBOR_JSON.replace(
            "\"proceduralFallbackAllowed\": false",
            "\"proceduralFallbackAllowed\": true",
        );
        assert!(matches!(
            CapitalMasterplan::from_json_str(&bad_json),
            Err(MasterplanError::ProceduralFallbackForbidden(_))
        ));
        bad_json = GREYHARBOR_JSON.to_string();
        let mut mp = CapitalMasterplan::from_json_str(&bad_json).unwrap();
        mp.buildings[1].pos_m = mp.buildings[0].pos_m;
        let rep = validate_masterplan(&mp, None);
        assert!(!rep.ok);
        assert!(rep.building_overlaps >= 1);
    }
}
