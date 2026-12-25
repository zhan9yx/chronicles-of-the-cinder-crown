//! Zoned street cross-section grammar aligned with Astra §4.4 B and M1-04 `SurfaceZone`.
//!
//! Bridges `relief::street_section::StreetCrossSectionProfile` into explicit architectural street
//! bands (`carriageway`, `gutter`, `curb`, `sidewalk`, `greenbelt`, `tree_pit`, `frontage`,
//! `shoulder`) and deterministic street-furniture socket placement along frontages and curbs.

use serde::{Deserialize, Serialize};

use crate::relief::street_section::{StreetCrossSectionProfile, SurfaceZone};
use crate::relief::PointQ;

use super::district_profile::{profile_for, DistrictArchetype};
use super::plaza_plan::FunctionalSocket;

/// Functional role of an architectural urban socket placed by the plaza or street grammar.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocketRole {
    FocalLandmark,
    MarketStall,
    Seating,
    Lamp,
    TreePit,
    FoundationEdging,
    Signage,
    CargoStaging,
    WorkStation,
}

impl SocketRole {
    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::FocalLandmark => "focal_landmark",
            Self::MarketStall => "market_stall",
            Self::Seating => "seating",
            Self::Lamp => "lamp",
            Self::TreePit => "tree_pit",
            Self::FoundationEdging => "foundation_edging",
            Self::Signage => "signage",
            Self::CargoStaging => "cargo_staging",
            Self::WorkStation => "workstation",
        }
    }

    #[inline]
    pub const fn default_schedule_activity(self) -> &'static str {
        match self {
            Self::FocalLandmark => "gathering",
            Self::MarketStall => "vending",
            Self::Seating => "resting",
            Self::Lamp => "ambient_lighting",
            Self::TreePit => "shade_gathering",
            Self::FoundationEdging => "streetwall_edging",
            Self::Signage => "wayfinding",
            Self::CargoStaging => "freight_handling",
            Self::WorkStation => "crafting",
        }
    }
}

/// One lateral band of a zoned street cross-section (`|d| in [d_inner_m, d_outer_m]`).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StreetBandSpec {
    pub zone: SurfaceZone,
    pub d_inner_m: f64,
    pub d_outer_m: f64,
    pub elevation_offset_mm: i16,
    pub walkable: bool,
    pub allowed_socket_roles: Vec<SocketRole>,
}

/// Complete zoned street cross-section grammar for a district archetype.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct StreetSectionGrammar {
    pub archetype: DistrictArchetype,
    pub profile: StreetCrossSectionProfile,
    pub bands: Vec<StreetBandSpec>,
}

impl StreetSectionGrammar {
    /// Construct the canonical zoned street cross-section for `archetype`, aligned with M1-04
    /// `StreetCrossSectionProfile` and Astra §4.4 B width envelopes.
    pub fn for_archetype(archetype: DistrictArchetype) -> Self {
        let district = profile_for(archetype);
        let mut profile = StreetCrossSectionProfile::for_grade(district.road_grade);
        if district.greenbelt_width_m > 0.0 {
            profile = profile.with_greenbelt(district.greenbelt_width_m);
        }
        if profile.is_urban() {
            profile.frontage_width_m = district.frontage_apron_width_m;
        }
        Self::from_profile(archetype, profile)
    }

    /// Build zoned street bands directly from an explicit M1-04 `StreetCrossSectionProfile`.
    pub fn from_profile(archetype: DistrictArchetype, profile: StreetCrossSectionProfile) -> Self {
        let mut bands = Vec::with_capacity(7);
        let cw_end = profile.carriageway_end_m();
        bands.push(StreetBandSpec {
            zone: SurfaceZone::Carriageway,
            d_inner_m: 0.0,
            d_outer_m: cw_end,
            elevation_offset_mm: (profile.carriageway_half_width_m * profile.crown_slope * 1000.0)
                .round() as i16,
            walkable: true,
            allowed_socket_roles: Vec::new(), // Carriageway is strictly clear of props
        });

        let gutter_end = profile.gutter_end_m();
        if profile.gutter_width_m > 0.0 {
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Gutter,
                d_inner_m: cw_end,
                d_outer_m: gutter_end,
                elevation_offset_mm: profile.gutter_depth_mm,
                walkable: true,
                allowed_socket_roles: Vec::new(),
            });
        }

        let curb_end = profile.curb_end_m();
        if profile.curb_width_m > 0.0 {
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Curb,
                d_inner_m: gutter_end,
                d_outer_m: curb_end,
                elevation_offset_mm: profile.curb_height_mm,
                walkable: true,
                allowed_socket_roles: vec![SocketRole::Lamp],
            });
        }

        let sidewalk_end = profile.sidewalk_end_m();
        if profile.sidewalk_width_m > 0.0 {
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Sidewalk,
                d_inner_m: curb_end,
                d_outer_m: sidewalk_end,
                elevation_offset_mm: profile.curb_height_mm,
                walkable: true,
                allowed_socket_roles: vec![SocketRole::Signage],
            });
        }

        let greenbelt_end = profile.greenbelt_end_m();
        if profile.greenbelt_width_m > 0.0 {
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Greenbelt,
                d_inner_m: sidewalk_end,
                d_outer_m: greenbelt_end,
                elevation_offset_mm: profile.curb_height_mm,
                walkable: true,
                allowed_socket_roles: vec![
                    SocketRole::TreePit,
                    SocketRole::Lamp,
                    SocketRole::Seating,
                ],
            });
        }

        let frontage_end = profile.frontage_end_m();
        if profile.frontage_width_m > 0.0 {
            let mut roles = vec![SocketRole::FoundationEdging, SocketRole::Signage];
            match archetype {
                DistrictArchetype::Market | DistrictArchetype::InnerCity => {
                    roles.push(SocketRole::MarketStall);
                    roles.push(SocketRole::Seating);
                }
                DistrictArchetype::Harbor => {
                    roles.push(SocketRole::CargoStaging);
                }
                DistrictArchetype::Guild => {
                    roles.push(SocketRole::WorkStation);
                }
                _ => {
                    roles.push(SocketRole::Seating);
                }
            }
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Frontage,
                d_inner_m: greenbelt_end,
                d_outer_m: frontage_end,
                elevation_offset_mm: profile.curb_height_mm,
                walkable: true,
                allowed_socket_roles: roles,
            });
        }

        if profile.shoulder_width_m > 0.0 {
            bands.push(StreetBandSpec {
                zone: SurfaceZone::Shoulder,
                d_inner_m: frontage_end,
                d_outer_m: frontage_end + profile.shoulder_width_m,
                elevation_offset_mm: profile.shoulder_rise_mm,
                walkable: true,
                allowed_socket_roles: vec![
                    SocketRole::Signage,
                    SocketRole::Lamp,
                    SocketRole::Seating,
                ],
            });
        }

        Self {
            archetype,
            profile,
            bands,
        }
    }

    /// Classify the semantic `SurfaceZone` at unsigned lateral offset `d_abs_m` from centerline.
    pub fn band_at_offset(&self, d_abs_m: f64) -> SurfaceZone {
        let d = d_abs_m.abs();
        for band in &self.bands {
            if d >= band.d_inner_m && d <= band.d_outer_m {
                return band.zone;
            }
        }
        SurfaceZone::Natural
    }

    /// Return true if this street grammar emits the specified `SurfaceZone` band.
    pub fn has_band(&self, zone: SurfaceZone) -> bool {
        self.bands.iter().any(|b| b.zone == zone)
    }

    /// Total half-width of the active zoned street cross-section.
    pub fn total_half_width_m(&self) -> f64 {
        self.bands.last().map(|b| b.d_outer_m).unwrap_or(0.0)
    }

    /// Emit deterministic street-edge sockets along a straight street segment `[start, end]`,
    /// respecting carriageway clearance, doorway aprons, and district furniture cadence.
    pub fn emit_segment_sockets(
        &self,
        edge_id: &str,
        start: PointQ,
        end: PointQ,
        door_openings: &[PointQ],
        seed: u64,
    ) -> Vec<FunctionalSocket> {
        let [x0, z0] = start.to_meters();
        let [x1, z1] = end.to_meters();
        let dx = x1 - x0;
        let dz = z1 - z0;
        let len = dx.hypot(dz);
        if len < 4.0 {
            return Vec::new();
        }
        let tx = dx / len;
        let tz = dz / len;
        // Right normal in XZ plane
        let rx = -tz;
        let rz = tx;

        let district = profile_for(self.archetype);
        let mut out = Vec::new();

        // Determine lateral placement offsets for lamps/greenbelt and frontage edging.
        let lamp_band = self
            .bands
            .iter()
            .find(|b| b.zone == SurfaceZone::Greenbelt)
            .or_else(|| self.bands.iter().find(|b| b.zone == SurfaceZone::Curb))
            .or_else(|| self.bands.iter().find(|b| b.zone == SurfaceZone::Shoulder));

        let frontage_band = self
            .bands
            .iter()
            .find(|b| b.zone == SurfaceZone::Frontage)
            .or_else(|| self.bands.iter().find(|b| b.zone == SurfaceZone::Shoulder));

        let margin = 2.5_f64.min(len * 0.2);
        let usable_len = (len - 2.0 * margin).max(0.0);

        // 1. Rhythmic street lamps & tree pits along greenbelt / curb band.
        if let Some(band) = lamp_band {
            let d_mid = 0.5 * (band.d_inner_m + band.d_outer_m);
            let step = district.lamp_spacing_m.max(6.0);
            let count = ((usable_len / step).floor() as usize) + 1;
            for idx in 0..count {
                let s = margin + (idx as f64) * step;
                if s > len - margin + 1e-6 {
                    break;
                }
                for (side_idx, side) in [-1.0_f64, 1.0_f64].into_iter().enumerate() {
                    let px = x0 + tx * s + rx * (side * d_mid);
                    let pz = z0 + tz * s + rz * (side * d_mid);
                    let Ok(pt) = PointQ::from_meters(px, pz) else {
                        continue;
                    };
                    if !clears_doors_xz(px, pz, 0.85, door_openings, 1.6) {
                        continue;
                    }
                    // Alternate tree pit and lamp when greenbelt is present
                    let is_tree_pit = band.zone == SurfaceZone::Greenbelt
                        && ((idx + side_idx + (seed as usize)) % 2 == 1);
                    let (role, query, zone) = if is_tree_pit {
                        (
                            SocketRole::TreePit,
                            district.edging_queries[0].to_string(),
                            SurfaceZone::TreePit,
                        )
                    } else {
                        (
                            SocketRole::Lamp,
                            district.lighting_query.to_string(),
                            band.zone,
                        )
                    };
                    // Face inward toward street centerline
                    let in_x = -rx * side;
                    let in_z = -rz * side;
                    let yaw_rad = in_x.atan2(in_z);
                    out.push(FunctionalSocket {
                        id: format!(
                            "{}_{}_{}_{}",
                            edge_id,
                            role.as_str(),
                            if side < 0.0 { "L" } else { "R" },
                            idx
                        ),
                        role,
                        position: pt,
                        yaw_rad,
                        clearance_radius_m: if is_tree_pit { 0.85 } else { 0.55 },
                        surface_zone: zone,
                        district_zone_tag: district.zone_tag.to_string(),
                        preferred_asset_query: query,
                        schedule_activity: role.default_schedule_activity().to_string(),
                        arc_id: Some(format!("{}_side_{}", edge_id, if side < 0.0 { "L" } else { "R" })),
                    });
                }
            }
        }

        // 2. Frontage foundation edging & district bays along outer frontage apron.
        if let Some(band) = frontage_band {
            let d_mid = 0.5 * (band.d_inner_m + band.d_outer_m);
            let step = district.stall_bay_spacing_m.max(4.0);
            let count = ((usable_len / step).floor() as usize) + 1;
            for idx in 0..count {
                let s = margin + (idx as f64 + 0.5) * step;
                if s > len - margin + 1e-6 {
                    break;
                }
                for side in [-1.0_f64, 1.0_f64] {
                    let px = x0 + tx * s + rx * (side * d_mid);
                    let pz = z0 + tz * s + rz * (side * d_mid);
                    let Ok(pt) = PointQ::from_meters(px, pz) else {
                        continue;
                    };
                    if !clears_doors_xz(px, pz, 0.9, door_openings, 1.6) {
                        continue;
                    }
                    let in_x = -rx * side;
                    let in_z = -rz * side;
                    let yaw_rad = in_x.atan2(in_z);
                    let is_edging = idx % 2 == 0;
                    let (role, query) = if is_edging {
                        (
                            SocketRole::FoundationEdging,
                            district.edging_queries[idx % district.edging_queries.len()]
                                .to_string(),
                        )
                    } else {
                        let stall_role = match self.archetype {
                            DistrictArchetype::Harbor => SocketRole::CargoStaging,
                            DistrictArchetype::Guild => SocketRole::WorkStation,
                            _ => SocketRole::MarketStall,
                        };
                        (
                            stall_role,
                            district.stall_queries[idx % district.stall_queries.len()].to_string(),
                        )
                    };
                    out.push(FunctionalSocket {
                        id: format!(
                            "{}_{}_{}_{}",
                            edge_id,
                            role.as_str(),
                            if side < 0.0 { "L" } else { "R" },
                            idx
                        ),
                        role,
                        position: pt,
                        yaw_rad,
                        clearance_radius_m: if is_edging { 0.65 } else { 1.05 },
                        surface_zone: band.zone,
                        district_zone_tag: district.zone_tag.to_string(),
                        preferred_asset_query: query,
                        schedule_activity: role.default_schedule_activity().to_string(),
                        arc_id: Some(format!("{}_frontage_{}", edge_id, if side < 0.0 { "L" } else { "R" })),
                    });
                }
            }
        }

        out
    }
}

pub(crate) fn clears_doors_xz(
    x: f64,
    z: f64,
    radius_m: f64,
    door_openings: &[PointQ],
    door_clearance_m: f64,
) -> bool {
    let min_dist = radius_m + door_clearance_m;
    let min_dist_sq = min_dist * min_dist;
    for door in door_openings {
        let [dx, dz] = door.to_meters();
        let ox = x - dx;
        let oz = z - dz;
        if ox * ox + oz * oz < min_dist_sq {
            return false;
        }
    }
    true
}

// ---------------------------------------------------------------------------
// V5-07 Buildable Street-Edge Extraction & Exclusion Carving
// ---------------------------------------------------------------------------

/// Default minimum usable buildable span length in meters (accommodates narrowest real modular
/// connector bay ~3.875 m without resorting to flat stretched box slabs).
pub const V5_DEFAULT_MIN_BUILDABLE_SPAN_M: f64 = 3.75;

/// Corner chamfer / sightline fillet clearance added around street intersections (m).
pub const V5_INTERSECTION_CORNER_FILLET_M: f64 = 1.25;

/// Heading change threshold (degrees) at which a curved/dogleg polyline splits into clean
/// straight buildable frontage spans.
const POLYLINE_BEND_SPLIT_DEG: f64 = 12.0;

/// Semantic reason why a portion of a street edge is excluded from building frontage packing.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FrontageExclusionKind {
    /// Cross-street intersection, T-junction, or road turning throat.
    Intersection,
    /// Existing building doorway, city gatehouse portal, or courtyard threshold.
    DoorwayOrGate,
    /// Protected ceremonial civic axis, plaza opening, or landmark vista throat.
    CivicAxis,
    /// Harbor quay slip, canal mouth, shoreline embankment, or waterfront opening.
    WaterfrontOpening,
    /// Planned mid-block pedestrian stair-alley or service passage.
    PlannedAlley,
    /// Protected hydro/spawn/heritage volume.
    ProtectedVolume,
}

impl FrontageExclusionKind {
    #[inline]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Intersection => "intersection",
            Self::DoorwayOrGate => "doorway_or_gate",
            Self::CivicAxis => "civic_axis",
            Self::WaterfrontOpening => "waterfront_opening",
            Self::PlannedAlley => "planned_alley",
            Self::ProtectedVolume => "protected_volume",
        }
    }
}

/// Authoritative spatial exclusion zone carved out of raw road edges during buildable span
/// extraction (intersections, doorways/gates, civic axes, waterfront openings, protected volumes).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FrontageExclusionZone {
    pub id: String,
    pub kind: FrontageExclusionKind,
    /// Primary anchor position `[x, z]` in Godot world meters.
    pub position_xz: [f64; 2],
    /// Optional segment endpoint `[x, z]` for linear exclusions (civic axes, waterfront openings).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub end_xz: Option<[f64; 2]>,
    /// Half-width / radius carved along the street tangent in meters.
    pub half_extent_m: f64,
    /// Lateral reach from the street build line in meters (`<= 0.0` auto-uses road envelope + 4.0 m).
    #[serde(default)]
    pub lateral_reach_m: f64,
    /// Optional side filter (`Some(-1)` left side, `Some(1)` right side, `None` both sides).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub side_filter: Option<i8>,
}

impl FrontageExclusionZone {
    /// Point-anchored exclusion zone (e.g., doorway apron, city gate, corner portal).
    pub fn point(
        id: impl Into<String>,
        kind: FrontageExclusionKind,
        position_xz: [f64; 2],
        half_extent_m: f64,
        lateral_reach_m: f64,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            position_xz,
            end_xz: None,
            half_extent_m: half_extent_m.abs(),
            lateral_reach_m: lateral_reach_m.max(0.0),
            side_filter: None,
        }
    }

    /// Segment-anchored exclusion zone (e.g., civic axis vista opening or waterfront quay front).
    pub fn segment(
        id: impl Into<String>,
        kind: FrontageExclusionKind,
        start_xz: [f64; 2],
        end_xz: [f64; 2],
        half_extent_m: f64,
        lateral_reach_m: f64,
    ) -> Self {
        Self {
            id: id.into(),
            kind,
            position_xz: start_xz,
            end_xz: Some(end_xz),
            half_extent_m: half_extent_m.abs(),
            lateral_reach_m: lateral_reach_m.max(0.0),
            side_filter: None,
        }
    }

    /// Restrict this exclusion to one street side (`-1` or `+1`).
    pub fn with_side(mut self, side: i8) -> Self {
        self.side_filter = Some(if side < 0 { -1 } else { 1 });
        self
    }
}

/// Input street corridor geometry and cross-section envelope for V5-07 buildable edge extraction.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetFrontageEdgeInput {
    pub street_id: String,
    pub district_id: String,
    pub archetype: DistrictArchetype,
    pub is_commercial_main_street: bool,
    pub polyline_xz: Vec<[f64; 2]>,
    pub elevation_band_m: [f64; 2],
    /// Half-width of drivable carriageway + gutter (strictly no-encroachment).
    pub carriageway_half_width_m: f64,
    /// Outer lateral offset of sidewalk / greenbelt from street centerline (strictly no-encroachment).
    pub sidewalk_outer_offset_m: f64,
    /// Additional architectural setback outward from sidewalk outer edge to the building facade line.
    pub frontage_setback_m: f64,
    /// Available buildable lot depth behind the facade line for `[-1 side, +1 side]` in meters.
    pub buildable_depth_m: [f64; 2],
    /// Whether `[-1 side, +1 side]` are eligible for building frontage (`false` e.g. seaward quay edge).
    pub active_sides: [bool; 2],
}

impl StreetFrontageEdgeInput {
    /// Construct a street edge input using the authoritative `StreetSectionGrammar` widths for
    /// `archetype`, ensuring strict alignment with M1-04 carriageway, curb, and sidewalk bands.
    pub fn from_street_grammar(
        street_id: impl Into<String>,
        district_id: impl Into<String>,
        archetype: DistrictArchetype,
        is_commercial_main_street: bool,
        polyline_xz: Vec<[f64; 2]>,
        elevation_band_m: [f64; 2],
    ) -> Self {
        let grammar = StreetSectionGrammar::for_archetype(archetype);
        let carriageway_half = grammar.profile.gutter_end_m().max(grammar.profile.carriageway_end_m());
        let sidewalk_outer = grammar
            .profile
            .greenbelt_end_m()
            .max(grammar.profile.sidewalk_end_m())
            .max(carriageway_half);
        let frontage_setback = (grammar.profile.frontage_width_m * 0.25).clamp(0.25, 0.75);
        Self {
            street_id: street_id.into(),
            district_id: district_id.into(),
            archetype,
            is_commercial_main_street,
            polyline_xz,
            elevation_band_m,
            carriageway_half_width_m: carriageway_half,
            sidewalk_outer_offset_m: sidewalk_outer,
            frontage_setback_m: frontage_setback,
            buildable_depth_m: [22.0, 22.0],
            active_sides: [true, true],
        }
    }

    /// Distance from street centerline to the front facade build line (strictly `>= sidewalk_outer_offset_m`).
    #[inline]
    pub fn build_line_offset_m(&self) -> f64 {
        self.sidewalk_outer_offset_m.max(self.carriageway_half_width_m)
            + self.frontage_setback_m.max(0.0)
    }
}

/// Dual-frontage corner articulation contract attached to either end of a [`BuildableFrontageSpan`]
/// that terminates at an intersecting street.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CornerTurnSpec {
    pub intersecting_street_id: String,
    /// Unit outward normal facing the intersecting cross-street (`secondary streetNormal`).
    pub secondary_normal_xz: [f64; 2],
    /// Interior turn angle in degrees (typically ~90 deg for urban grids).
    pub turn_angle_deg: f64,
    /// Fillet clearance preserved around the corner vertex (m).
    pub corner_fillet_m: f64,
}

/// Recorded excluded interval along one side of a street for transparent audit and diagnostics.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExcludedFrontageInterval {
    pub street_id: String,
    pub side: i8,
    pub s_start_m: f64,
    pub s_end_m: f64,
    pub kind: FrontageExclusionKind,
    pub source_id: String,
}

/// Clean continuous buildable frontage span extracted from one side of a road boundary,
/// strictly clear of intersections, doorways/gates, civic axes, and waterfront openings.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildableFrontageSpan {
    pub span_id: String,
    pub street_id: String,
    pub district_id: String,
    pub archetype: DistrictArchetype,
    pub is_commercial_main_street: bool,
    pub side: i8,
    pub segment_index: usize,
    pub s_start_m: f64,
    pub s_end_m: f64,
    pub length_m: f64,
    pub build_line_start_xz: [f64; 2],
    pub build_line_end_xz: [f64; 2],
    /// Unit tangent pointing from `build_line_start_xz` toward `build_line_end_xz`.
    pub tangent_xz: [f64; 2],
    /// Unit outward normal pointing from building facade into the street (`streetNormal`).
    pub street_outward_normal_xz: [f64; 2],
    /// Unit inward normal pointing from the facade into the buildable lot depth.
    pub inward_lot_normal_xz: [f64; 2],
    pub carriageway_half_width_m: f64,
    pub sidewalk_outer_offset_m: f64,
    pub build_line_offset_m: f64,
    pub available_depth_m: f64,
    pub floor_y_start_m: f64,
    pub floor_y_end_m: f64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub corner_start: Option<CornerTurnSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub corner_end: Option<CornerTurnSpec>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bounded_start_by: Option<FrontageExclusionKind>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bounded_end_by: Option<FrontageExclusionKind>,
}

/// Complete deterministic output of [`extract_buildable_frontage_spans`].
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StreetEdgeExtractionResult {
    pub spans: Vec<BuildableFrontageSpan>,
    pub excluded_intervals: Vec<ExcludedFrontageInterval>,
    pub detected_intersections: usize,
    pub raw_active_edge_length_m: f64,
    pub excluded_length_m: f64,
    pub buildable_length_m: f64,
    pub discarded_sliver_length_m: f64,
}

#[derive(Clone, Debug)]
struct PolySegment {
    seg_idx: usize,
    a: [f64; 2],
    b: [f64; 2],
    s0: f64,
    s1: f64,
    len: f64,
    tan: [f64; 2],
    right_normal: [f64; 2], // side = +1 points along right_normal
}

#[derive(Clone, Debug)]
struct InternalStreetGeom {
    input_idx: usize,
    segments: Vec<PolySegment>,
    total_len: f64,
    build_offset: f64,
}

#[derive(Clone, Debug)]
struct CutInterval {
    s0: f64,
    s1: f64,
    kind: FrontageExclusionKind,
    source_id: String,
    corner_on_low_end: Option<CornerTurnSpec>,
    corner_on_high_end: Option<CornerTurnSpec>,
}

/// Extract deterministic, continuous [`BuildableFrontageSpan`]s from road boundaries while
/// automatically carving street intersections (with dual-frontage corner turn specs) and explicit
/// doorways/gates, civic axes, waterfront openings, and protected volumes.
pub fn extract_buildable_frontage_spans(
    streets: &[StreetFrontageEdgeInput],
    exclusions: &[FrontageExclusionZone],
    min_buildable_span_m: f64,
) -> StreetEdgeExtractionResult {
    let min_span = min_buildable_span_m.max(1.0);
    // Sort streets canonically by street_id for order-invariant extraction.
    let mut order: Vec<usize> = (0..streets.len()).collect();
    order.sort_by(|&a, &b| streets[a].street_id.cmp(&streets[b].street_id));

    let mut geoms: Vec<InternalStreetGeom> = Vec::with_capacity(order.len());
    for &idx in &order {
        let st = &streets[idx];
        if st.polyline_xz.len() < 2 {
            continue;
        }
        let mut segments = Vec::new();
        let mut s_acc = 0.0_f64;
        for (seg_idx, w) in st.polyline_xz.windows(2).enumerate() {
            let dx = w[1][0] - w[0][0];
            let dz = w[1][1] - w[0][1];
            let len = dx.hypot(dz);
            if len <= 1e-4 {
                continue;
            }
            let tx = dx / len;
            let tz = dz / len;
            segments.push(PolySegment {
                seg_idx,
                a: w[0],
                b: w[1],
                s0: s_acc,
                s1: s_acc + len,
                len,
                tan: [tx, tz],
                right_normal: [-tz, tx],
            });
            s_acc += len;
        }
        if s_acc > 1e-4 {
            geoms.push(InternalStreetGeom {
                input_idx: idx,
                segments,
                total_len: s_acc,
                build_offset: st.build_line_offset_m(),
            });
        }
    }

    // Per (geom_idx, side_slot 0=-1 / 1=+1) accumulated cut intervals.
    let mut cuts_per_side: Vec<[Vec<CutInterval>; 2]> =
        vec![[Vec::new(), Vec::new()]; geoms.len()];
    let mut detected_intersections = 0usize;

    // 1. Automatically detect street-to-street intersections (crossings, T-junctions, L-corners).
    for i in 0..geoms.len() {
        for j in (i + 1)..geoms.len() {
            let st_a = &streets[geoms[i].input_idx];
            let st_b = &streets[geoms[j].input_idx];
            let tol = geoms[i].build_offset.max(geoms[j].build_offset) + 2.25;

            for seg_a in &geoms[i].segments {
                for seg_b in &geoms[j].segments {
                    let Some((s_a, s_b, pt_a, pt_b)) =
                        detect_segment_junction(seg_a, seg_b, tol)
                    else {
                        continue;
                    };
                    let dot_tan =
                        (seg_a.tan[0] * seg_b.tan[0] + seg_a.tan[1] * seg_b.tan[1]).clamp(-1.0, 1.0);
                    let sin_ang = (1.0 - dot_tan * dot_tan).max(0.0).sqrt();
                    if sin_ang < 0.25 {
                        // Nearly parallel streets do not form a cross-intersection.
                        continue;
                    }
                    let turn_deg = dot_tan.abs().acos().to_degrees().clamp(15.0, 90.0);
                    detected_intersections += 1;

                    let cut_half_a = (geoms[j].build_offset / sin_ang.max(0.45)
                        + V5_INTERSECTION_CORNER_FILLET_M)
                        .min(geoms[i].total_len * 0.45);
                    let cut_half_b = (geoms[i].build_offset / sin_ang.max(0.45)
                        + V5_INTERSECTION_CORNER_FILLET_M)
                        .min(geoms[j].total_len * 0.45);

                    // Determine which sides of A street B enters (handles 4-way, centerline T-junctions,
                    // and curb-terminated T-junctions where a side street starts at a wide boulevard's edge).
                    let b_sides_on_a = classify_cross_street_sides(
                        pt_a,
                        seg_a.right_normal,
                        seg_b,
                        s_b,
                        geoms[i].build_offset,
                    );
                    let a_sides_on_b = classify_cross_street_sides(
                        pt_b,
                        seg_b.right_normal,
                        seg_a,
                        s_a,
                        geoms[j].build_offset,
                    );

                    // A's cut intervals on sides entered by B.
                    for (side_slot, side_sign) in [(-1.0_f64), (1.0_f64)].into_iter().enumerate() {
                        if !b_sides_on_a[side_slot] {
                            continue;
                        }
                        let s0 = (s_a - cut_half_a).clamp(0.0, geoms[i].total_len);
                        let s1 = (s_a + cut_half_a).clamp(0.0, geoms[i].total_len);
                        if s1 <= s0 + 1e-4 {
                            continue;
                        }
                        // Normal facing B from the low-s corner points roughly along +seg_a.tan;
                        // normal facing B from the high-s corner points roughly along -seg_a.tan.
                        let _ = side_sign;
                        let n_low = project_perpendicular_normal(seg_b.tan, seg_a.tan);
                        let n_high = [-n_low[0], -n_low[1]];
                        cuts_per_side[i][side_slot].push(CutInterval {
                            s0,
                            s1,
                            kind: FrontageExclusionKind::Intersection,
                            source_id: format!("ix_{}_{}", st_a.street_id, st_b.street_id),
                            corner_on_low_end: Some(CornerTurnSpec {
                                intersecting_street_id: st_b.street_id.clone(),
                                secondary_normal_xz: n_low,
                                turn_angle_deg: turn_deg,
                                corner_fillet_m: V5_INTERSECTION_CORNER_FILLET_M,
                            }),
                            corner_on_high_end: Some(CornerTurnSpec {
                                intersecting_street_id: st_b.street_id.clone(),
                                secondary_normal_xz: n_high,
                                turn_angle_deg: turn_deg,
                                corner_fillet_m: V5_INTERSECTION_CORNER_FILLET_M,
                            }),
                        });
                    }

                    // B's cut intervals on sides entered by A.
                    for (side_slot, _side_sign) in [(-1.0_f64), (1.0_f64)].into_iter().enumerate() {
                        if !a_sides_on_b[side_slot] {
                            continue;
                        }
                        let s0 = (s_b - cut_half_b).clamp(0.0, geoms[j].total_len);
                        let s1 = (s_b + cut_half_b).clamp(0.0, geoms[j].total_len);
                        if s1 <= s0 + 1e-4 {
                            continue;
                        }
                        let n_low = project_perpendicular_normal(seg_a.tan, seg_b.tan);
                        let n_high = [-n_low[0], -n_low[1]];
                        cuts_per_side[j][side_slot].push(CutInterval {
                            s0,
                            s1,
                            kind: FrontageExclusionKind::Intersection,
                            source_id: format!("ix_{}_{}", st_b.street_id, st_a.street_id),
                            corner_on_low_end: Some(CornerTurnSpec {
                                intersecting_street_id: st_a.street_id.clone(),
                                secondary_normal_xz: n_low,
                                turn_angle_deg: turn_deg,
                                corner_fillet_m: V5_INTERSECTION_CORNER_FILLET_M,
                            }),
                            corner_on_high_end: Some(CornerTurnSpec {
                                intersecting_street_id: st_a.street_id.clone(),
                                secondary_normal_xz: n_high,
                                turn_angle_deg: turn_deg,
                                corner_fillet_m: V5_INTERSECTION_CORNER_FILLET_M,
                            }),
                        });
                    }
                }
            }
        }
    }

    // 2. Project explicit exclusions (doorways/gates, civic axes, waterfront openings, etc.).
    let mut sorted_excl: Vec<&FrontageExclusionZone> = exclusions.iter().collect();
    sorted_excl.sort_by(|a, b| a.id.cmp(&b.id));

    for (g_idx, geom) in geoms.iter().enumerate() {
        let st = &streets[geom.input_idx];
        for (side_slot, side_sign) in [(-1_i8), (1_i8)].into_iter().enumerate() {
            if !st.active_sides[side_slot] {
                continue;
            }
            let side_f = f64::from(side_sign);
            for excl in &sorted_excl {
                if let Some(sf) = excl.side_filter {
                    if (sf < 0 && side_sign > 0) || (sf > 0 && side_sign < 0) {
                        continue;
                    }
                }
                let reach = if excl.lateral_reach_m > 0.0 {
                    excl.lateral_reach_m
                } else {
                    match excl.kind {
                        FrontageExclusionKind::DoorwayOrGate => 3.5,
                        FrontageExclusionKind::WaterfrontOpening => geom.build_offset + 6.0,
                        FrontageExclusionKind::CivicAxis => geom.build_offset + 6.0,
                        _ => geom.build_offset + 4.0,
                    }
                };
                for seg in &geom.segments {
                    let b_start = [
                        seg.a[0] + seg.right_normal[0] * side_f * geom.build_offset,
                        seg.a[1] + seg.right_normal[1] * side_f * geom.build_offset,
                    ];
                    let b_end = [
                        seg.b[0] + seg.right_normal[0] * side_f * geom.build_offset,
                        seg.b[1] + seg.right_normal[1] * side_f * geom.build_offset,
                    ];
                    if let Some((local_s0, local_s1)) = project_exclusion_onto_build_segment(
                        excl, b_start, b_end, seg.tan, seg.len, reach,
                    ) {
                        let s0 = (seg.s0 + local_s0).clamp(0.0, geom.total_len);
                        let s1 = (seg.s0 + local_s1).clamp(0.0, geom.total_len);
                        if s1 > s0 + 1e-4 {
                            cuts_per_side[g_idx][side_slot].push(CutInterval {
                                s0,
                                s1,
                                kind: excl.kind,
                                source_id: excl.id.clone(),
                                corner_on_low_end: None,
                                corner_on_high_end: None,
                            });
                        }
                    }
                }
            }
        }
    }

    // 3. Subtract merged exclusions from each active street side & split cleanly at sharp bends.
    let mut spans: Vec<BuildableFrontageSpan> = Vec::new();
    let mut excluded_intervals: Vec<ExcludedFrontageInterval> = Vec::new();
    let mut raw_active_edge_length_m = 0.0_f64;
    let mut excluded_length_m = 0.0_f64;
    let mut buildable_length_m = 0.0_f64;
    let mut discarded_sliver_length_m = 0.0_f64;

    for (g_idx, geom) in geoms.iter().enumerate() {
        let st = &streets[geom.input_idx];
        // Collect sharp bend break stations along polyline.
        let mut bend_breaks: Vec<f64> = Vec::new();
        for w in geom.segments.windows(2) {
            let dot = (w[0].tan[0] * w[1].tan[0] + w[0].tan[1] * w[1].tan[1]).clamp(-1.0, 1.0);
            let ang_deg = dot.acos().to_degrees();
            if ang_deg > POLYLINE_BEND_SPLIT_DEG {
                bend_breaks.push(w[0].s1);
            }
        }

        for (side_slot, side_sign) in [(-1_i8), (1_i8)].into_iter().enumerate() {
            if !st.active_sides[side_slot] {
                continue;
            }
            raw_active_edge_length_m += geom.total_len;

            // Merge overlapping cut intervals deterministically while keeping boundary semantics.
            let mut cuts = cuts_per_side[g_idx][side_slot].clone();
            cuts.sort_by(|a, b| {
                a.s0.total_cmp(&b.s0)
                    .then_with(|| a.s1.total_cmp(&b.s1))
                    .then_with(|| a.source_id.cmp(&b.source_id))
            });
            let mut merged: Vec<CutInterval> = Vec::new();
            for c in cuts {
                if let Some(last) = merged.last_mut() {
                    if c.s0 <= last.s1 + 1e-4 {
                        if c.s1 > last.s1 {
                            last.s1 = c.s1;
                            last.corner_on_high_end = c.corner_on_high_end.or(last.corner_on_high_end.take());
                        }
                        if last.corner_on_low_end.is_none() {
                            last.corner_on_low_end = c.corner_on_low_end;
                        }
                        continue;
                    }
                }
                merged.push(c);
            }

            for m in &merged {
                excluded_length_m += (m.s1 - m.s0).max(0.0);
                excluded_intervals.push(ExcludedFrontageInterval {
                    street_id: st.street_id.clone(),
                    side: side_sign,
                    s_start_m: m.s0,
                    s_end_m: m.s1,
                    kind: m.kind,
                    source_id: m.source_id.clone(),
                });
            }

            // Build complement free intervals with start/end boundary tags and corner turn specs.
            struct FreeRun {
                s0: f64,
                s1: f64,
                corner_start: Option<CornerTurnSpec>,
                corner_end: Option<CornerTurnSpec>,
                bounded_start: Option<FrontageExclusionKind>,
                bounded_end: Option<FrontageExclusionKind>,
            }
            let mut free_runs: Vec<FreeRun> = Vec::new();
            let mut cursor = 0.0_f64;
            let mut prev_corner_start: Option<CornerTurnSpec> = None;
            let mut prev_bound_start: Option<FrontageExclusionKind> = None;

            for m in &merged {
                if m.s0 > cursor + 1e-4 {
                    free_runs.push(FreeRun {
                        s0: cursor,
                        s1: m.s0,
                        corner_start: prev_corner_start.take(),
                        corner_end: m.corner_on_low_end.clone(),
                        bounded_start: prev_bound_start,
                        bounded_end: Some(m.kind),
                    });
                }
                if m.s1 > cursor {
                    cursor = m.s1;
                    prev_corner_start = m.corner_on_high_end.clone();
                    prev_bound_start = Some(m.kind);
                }
            }
            if geom.total_len > cursor + 1e-4 {
                free_runs.push(FreeRun {
                    s0: cursor,
                    s1: geom.total_len,
                    corner_start: prev_corner_start.take(),
                    corner_end: None,
                    bounded_start: prev_bound_start,
                    bounded_end: None,
                });
            }

            // Split each free run at sharp polyline bends and emit straight BuildableFrontageSpans.
            let mut span_seq = 0usize;
            let side_f = f64::from(side_sign);
            let avail_depth = st.buildable_depth_m[side_slot].max(6.0);

            for run in free_runs {
                let mut splits: Vec<f64> = vec![run.s0];
                for &brk in &bend_breaks {
                    if brk > run.s0 + 0.25 && brk < run.s1 - 0.25 {
                        splits.push(brk);
                    }
                }
                splits.push(run.s1);

                for piece_idx in 0..(splits.len() - 1) {
                    let ps0 = splits[piece_idx];
                    let ps1 = splits[piece_idx + 1];
                    let plen = ps1 - ps0;
                    if plen < min_span {
                        discarded_sliver_length_m += plen.max(0.0);
                        continue;
                    }
                    let smid = 0.5 * (ps0 + ps1);
                    let seg = find_segment_at_s(&geom.segments, smid);
                    let p_start = sample_build_line_point(&geom.segments, ps0, side_f, geom.build_offset);
                    let p_end = sample_build_line_point(&geom.segments, ps1, side_f, geom.build_offset);
                    let dx = p_end[0] - p_start[0];
                    let dz = p_end[1] - p_start[1];
                    let chord_len = dx.hypot(dz);
                    if chord_len < min_span {
                        discarded_sliver_length_m += plen.max(0.0);
                        continue;
                    }
                    let tan = [dx / chord_len, dz / chord_len];
                    // Inward lot normal points into side `side_f * right_normal`; outward faces street!
                    let inward = [
                        seg.right_normal[0] * side_f,
                        seg.right_normal[1] * side_f,
                    ];
                    let outward = [-inward[0], -inward[1]];
                    let f0 = (ps0 / geom.total_len).clamp(0.0, 1.0);
                    let f1 = (ps1 / geom.total_len).clamp(0.0, 1.0);
                    let y0 = st.elevation_band_m[0] + f0 * (st.elevation_band_m[1] - st.elevation_band_m[0]);
                    let y1 = st.elevation_band_m[0] + f1 * (st.elevation_band_m[1] - st.elevation_band_m[0]);

                    let is_first_piece = piece_idx == 0;
                    let is_last_piece = piece_idx + 2 == splits.len();
                    let span_id = format!(
                        "{}_s{}_{:02}",
                        st.street_id,
                        if side_sign < 0 { "L" } else { "R" },
                        span_seq
                    );
                    span_seq += 1;
                    buildable_length_m += chord_len;

                    spans.push(BuildableFrontageSpan {
                        span_id,
                        street_id: st.street_id.clone(),
                        district_id: st.district_id.clone(),
                        archetype: st.archetype,
                        is_commercial_main_street: st.is_commercial_main_street,
                        side: side_sign,
                        segment_index: seg.seg_idx,
                        s_start_m: ps0,
                        s_end_m: ps1,
                        length_m: chord_len,
                        build_line_start_xz: p_start,
                        build_line_end_xz: p_end,
                        tangent_xz: tan,
                        street_outward_normal_xz: outward,
                        inward_lot_normal_xz: inward,
                        carriageway_half_width_m: st.carriageway_half_width_m,
                        sidewalk_outer_offset_m: st.sidewalk_outer_offset_m,
                        build_line_offset_m: geom.build_offset,
                        available_depth_m: avail_depth,
                        floor_y_start_m: y0,
                        floor_y_end_m: y1,
                        corner_start: if is_first_piece { run.corner_start.clone() } else { None },
                        corner_end: if is_last_piece { run.corner_end.clone() } else { None },
                        bounded_start_by: if is_first_piece { run.bounded_start } else { None },
                        bounded_end_by: if is_last_piece { run.bounded_end } else { None },
                    });
                }
            }
        }
    }

    StreetEdgeExtractionResult {
        spans,
        excluded_intervals,
        detected_intersections,
        raw_active_edge_length_m,
        excluded_length_m,
        buildable_length_m,
        discarded_sliver_length_m,
    }
}

fn detect_segment_junction(
    seg_a: &PolySegment,
    seg_b: &PolySegment,
    tol_m: f64,
) -> Option<(f64, f64, [f64; 2], [f64; 2])> {
    let ax = seg_a.b[0] - seg_a.a[0];
    let az = seg_a.b[1] - seg_a.a[1];
    let bx = seg_b.b[0] - seg_b.a[0];
    let bz = seg_b.b[1] - seg_b.a[1];
    let denom = ax * bz - az * bx;
    if denom.abs() > 1e-8 {
        let rx = seg_b.a[0] - seg_a.a[0];
        let rz = seg_b.a[1] - seg_a.a[1];
        let t = (rx * bz - rz * bx) / denom;
        let u = (rx * az - rz * ax) / denom;
        let pad_t = tol_m / seg_a.len.max(1e-4);
        let pad_u = tol_m / seg_b.len.max(1e-4);
        if t >= -pad_t && t <= 1.0 + pad_t && u >= -pad_u && u <= 1.0 + pad_u {
            let tc = t.clamp(0.0, 1.0);
            let uc = u.clamp(0.0, 1.0);
            let pa = [seg_a.a[0] + tc * ax, seg_a.a[1] + tc * az];
            let pb = [seg_b.a[0] + uc * bx, seg_b.a[1] + uc * bz];
            if (pa[0] - pb[0]).hypot(pa[1] - pb[1]) <= tol_m {
                // Return true unclamped line-intersection stations so curb-terminated side streets
                // only carve the exact portion of the boulevard fillet that actually overlaps them.
                return Some((seg_a.s0 + t * seg_a.len, seg_b.s0 + u * seg_b.len, pa, pb));
            }
        }
    }
    None
}

fn classify_cross_street_sides(
    inter_pt: [f64; 2],
    host_right_normal: [f64; 2],
    cross_seg: &PolySegment,
    cross_s: f64,
    host_build_offset: f64,
) -> [bool; 2] {
    let mut neg_entered = false;
    let mut pos_entered = false;
    let probe_dist = (host_build_offset * 0.5).max(1.5);
    let local_s = (cross_s - cross_seg.s0).clamp(0.0, cross_seg.len);
    for pt in [
        cross_seg.a,
        cross_seg.b,
        [
            cross_seg.a[0] + cross_seg.tan[0] * (local_s - probe_dist).clamp(0.0, cross_seg.len),
            cross_seg.a[1] + cross_seg.tan[1] * (local_s - probe_dist).clamp(0.0, cross_seg.len),
        ],
        [
            cross_seg.a[0] + cross_seg.tan[0] * (local_s + probe_dist).clamp(0.0, cross_seg.len),
            cross_seg.a[1] + cross_seg.tan[1] * (local_s + probe_dist).clamp(0.0, cross_seg.len),
        ],
    ] {
        let proj = (pt[0] - inter_pt[0]) * host_right_normal[0]
            + (pt[1] - inter_pt[1]) * host_right_normal[1];
        if proj < -0.75 {
            neg_entered = true;
        }
        if proj > 0.75 {
            pos_entered = true;
        }
    }
    if !neg_entered && !pos_entered {
        [true, true]
    } else {
        [neg_entered, pos_entered]
    }
}

fn project_perpendicular_normal(cross_tan: [f64; 2], preferred_dir: [f64; 2]) -> [f64; 2] {
    let n0 = [-cross_tan[1], cross_tan[0]];
    if n0[0] * preferred_dir[0] + n0[1] * preferred_dir[1] >= 0.0 {
        n0
    } else {
        [-n0[0], -n0[1]]
    }
}

fn project_exclusion_onto_build_segment(
    excl: &FrontageExclusionZone,
    b_start: [f64; 2],
    b_end: [f64; 2],
    tan: [f64; 2],
    seg_len: f64,
    lateral_reach_m: f64,
) -> Option<(f64, f64)> {
    let normal = [-tan[1], tan[0]];
    let mut s_min = f64::INFINITY;
    let mut s_max = f64::NEG_INFINITY;
    let mut min_lat = f64::INFINITY;

    let sample_pts: Vec<[f64; 2]> = if let Some(end_pt) = excl.end_xz {
        let mut pts = Vec::with_capacity(9);
        for k in 0..=8 {
            let t = (k as f64) / 8.0;
            pts.push([
                excl.position_xz[0] + t * (end_pt[0] - excl.position_xz[0]),
                excl.position_xz[1] + t * (end_pt[1] - excl.position_xz[1]),
            ]);
        }
        pts
    } else {
        vec![excl.position_xz]
    };

    for pt in sample_pts {
        let rx = pt[0] - b_start[0];
        let rz = pt[1] - b_start[1];
        let s = rx * tan[0] + rz * tan[1];
        let lat = (rx * normal[0] + rz * normal[1]).abs();
        let clamped_s = s.clamp(0.0, seg_len);
        let dx_seg = s - clamped_s;
        let dist_to_seg = dx_seg.hypot(lat);
        min_lat = min_lat.min(dist_to_seg);
        if lat <= lateral_reach_m + excl.half_extent_m {
            s_min = s_min.min(s - excl.half_extent_m);
            s_max = s_max.max(s + excl.half_extent_m);
        }
    }

    let _ = b_end;
    if min_lat > lateral_reach_m + excl.half_extent_m || s_max <= 0.0 || s_min >= seg_len {
        return None;
    }
    let lo = s_min.clamp(0.0, seg_len);
    let hi = s_max.clamp(0.0, seg_len);
    if hi > lo + 1e-4 {
        Some((lo, hi))
    } else {
        None
    }
}

fn find_segment_at_s<'a>(segments: &'a [PolySegment], s: f64) -> &'a PolySegment {
    for seg in segments {
        if s <= seg.s1 + 1e-6 {
            return seg;
        }
    }
    segments.last().expect("non-empty street segments")
}

fn sample_build_line_point(
    segments: &[PolySegment],
    s: f64,
    side_f: f64,
    build_offset: f64,
) -> [f64; 2] {
    let seg = find_segment_at_s(segments, s);
    let local_s = (s - seg.s0).clamp(0.0, seg.len);
    [
        seg.a[0] + seg.tan[0] * local_s + seg.right_normal[0] * side_f * build_offset,
        seg.a[1] + seg.tan[1] * local_s + seg.right_normal[1] * side_f * build_offset,
    ]
}
