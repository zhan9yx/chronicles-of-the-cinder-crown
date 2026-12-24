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
