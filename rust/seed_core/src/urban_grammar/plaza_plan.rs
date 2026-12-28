//! Astra §4.4 C `PlazaPlan` & deterministic 9-step plaza composition solver.
//!
//! Replaces random uniform grid scatter with an architectural plaza grammar:
//! 1. Lock entrances, main circulation, fire & carriage corridors.
//! 2. Anchor central focal landmark (fountain / monument / clock tower / assembly dais).
//! 3. Define concentric inlaid plaza paving rings (`polar_plaza` UV center + outer market apron).
//! 4. Define enclosing 3-5 story colonnade / facade frontage arcs around the perimeter.
//! 5. Place market stalls along perimeter frontage arcs facing inward toward shopper corridors.
//! 6. Place benches / seating facing the focal centerpiece and tree shade.
//! 7. Place lamps rhythmically along paths, entrances, and seating rings.
//! 8. Emit building-base foundation edging sockets (planters, bollards, drains, crates).
//! 9. Reserve open central combat/event circulation zone and bind resident schedule activities.

use serde::{Deserialize, Serialize};
use std::f64::consts::{PI, TAU};

use crate::relief::street_section::{surface_kits, SurfaceZone};
use crate::relief::{PointQ, Q};

use super::district_profile::{profile_for, DistrictArchetype, FocalLandmarkKind};
use super::street_grammar::{clears_doors_xz, SocketRole};

/// Quantized 2D polygon in fixed-point `PointQ` coordinates.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct PolygonQ {
    pub vertices: Vec<PointQ>,
}

impl PolygonQ {
    /// Construct a counter-clockwise / axis-aligned rectangle centered on `center`.
    pub fn rectangle_centered(center: PointQ, half_w_m: f64, half_d_m: f64) -> Self {
        let [cx, cz] = center.to_meters();
        let hw = half_w_m.abs().max(1.0);
        let hd = half_d_m.abs().max(1.0);
        let verts = [
            [cx - hw, cz - hd],
            [cx + hw, cz - hd],
            [cx + hw, cz + hd],
            [cx - hw, cz + hd],
        ]
        .into_iter()
        .filter_map(|[x, z]| PointQ::from_meters(x, z).ok())
        .collect();
        Self { vertices: verts }
    }

    /// Construct a regular polygon (e.g., octagon) centered on `center` with `radius_m`.
    pub fn regular_polygon(center: PointQ, radius_m: f64, sides: usize) -> Self {
        let [cx, cz] = center.to_meters();
        let r = radius_m.abs().max(0.5);
        let n = sides.max(3);
        let mut vertices = Vec::with_capacity(n);
        for i in 0..n {
            let theta = (i as f64) * TAU / (n as f64) + PI / (n as f64);
            if let Ok(pt) = PointQ::from_meters(cx + r * theta.cos(), cz + r * theta.sin()) {
                vertices.push(pt);
            }
        }
        Self { vertices }
    }

    /// Geometric centroid of the polygon vertices.
    pub fn centroid(&self) -> PointQ {
        if self.vertices.is_empty() {
            return PointQ::ZERO;
        }
        let mut sx = 0.0;
        let mut sz = 0.0;
        for v in &self.vertices {
            let [x, z] = v.to_meters();
            sx += x;
            sz += z;
        }
        let n = self.vertices.len() as f64;
        PointQ::from_meters(sx / n, sz / n).unwrap_or(PointQ::ZERO)
    }

    /// Unsigned area of the polygon in square meters.
    pub fn area_m2(&self) -> f64 {
        let n = self.vertices.len();
        if n < 3 {
            return 0.0;
        }
        let mut acc = 0.0;
        for i in 0..n {
            let [x0, z0] = self.vertices[i].to_meters();
            let [x1, z1] = self.vertices[(i + 1) % n].to_meters();
            acc += x0 * z1 - x1 * z0;
        }
        0.5 * acc.abs()
    }

    /// Ray-casting point-in-polygon check (inclusive of boundary edges).
    pub fn contains_point(&self, point: PointQ) -> bool {
        let n = self.vertices.len();
        if n < 3 {
            return false;
        }
        let [px, pz] = point.to_meters();
        let mut inside = false;
        let mut j = n - 1;
        for i in 0..n {
            let [xi, zi] = self.vertices[i].to_meters();
            let [xj, zj] = self.vertices[j].to_meters();
            if dist_point_to_segment(px, pz, xi, zi, xj, zj) <= 1e-4 {
                return true;
            }
            let intersects = ((zi > pz) != (zj > pz))
                && (px < (xj - xi) * (pz - zi) / (zj - zi) + xi);
            if intersects {
                inside = !inside;
            }
            j = i;
        }
        inside
    }

    /// Minimum distance from `point` to any boundary edge of the polygon (meters).
    pub fn min_edge_distance_m(&self, point: PointQ) -> f64 {
        let n = self.vertices.len();
        if n < 2 {
            return 0.0;
        }
        let [px, pz] = point.to_meters();
        let mut best = f64::INFINITY;
        for i in 0..n {
            let [x0, z0] = self.vertices[i].to_meters();
            let [x1, z1] = self.vertices[(i + 1) % n].to_meters();
            best = best.min(dist_point_to_segment(px, pz, x0, z0, x1, z1));
        }
        best
    }
}

/// Classification of locked circulation corridors crossing or entering a plaza.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CorridorKind {
    Entrance,
    MainSpine,
    Carriage,
    FireLane,
    ShopperLoop,
}

/// Locked circulation corridor in quantized `PointQ` / `Q` coordinates.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct Corridor {
    pub id: String,
    pub kind: CorridorKind,
    pub centerline: Vec<PointQ>,
    pub half_width_q: Q,
}

/// Blueprint alias matching Astra §4.4 C `CorridorQ`.
pub type CorridorQ = Corridor;

impl Corridor {
    /// Construct a corridor from meter coordinates and half-width in meters.
    pub fn from_meters(
        id: impl Into<String>,
        kind: CorridorKind,
        points_m: &[[f64; 2]],
        half_width_m: f64,
    ) -> Self {
        let centerline = points_m
            .iter()
            .filter_map(|&[x, z]| PointQ::from_meters(x, z).ok())
            .collect();
        let half_width_q = Q::from_meters(half_width_m.abs().max(0.5)).unwrap_or(Q::new(2000));
        Self {
            id: id.into(),
            kind,
            centerline,
            half_width_q,
        }
    }

    /// True if this corridor must remain strictly free of stationary props/stalls.
    #[inline]
    pub const fn blocks_placement(&self) -> bool {
        !matches!(self.kind, CorridorKind::ShopperLoop)
    }

    /// Shortest Euclidean distance from `(px, pz)` to this corridor's centerline polyline (meters).
    pub fn distance_to_xz(&self, px: f64, pz: f64) -> f64 {
        if self.centerline.is_empty() {
            return f64::INFINITY;
        }
        if self.centerline.len() == 1 {
            let [x0, z0] = self.centerline[0].to_meters();
            return (px - x0).hypot(pz - z0);
        }
        let mut best = f64::INFINITY;
        for w in self.centerline.windows(2) {
            let [x0, z0] = w[0].to_meters();
            let [x1, z1] = w[1].to_meters();
            best = best.min(dist_point_to_segment(px, pz, x0, z0, x1, z1));
        }
        best
    }

    /// True if a disk at `(px, pz)` with `radius_m` intrudes into this corridor's width.
    pub fn overlaps_disk(&self, px: f64, pz: f64, radius_m: f64) -> bool {
        self.distance_to_xz(px, pz) < self.half_width_q.to_meters() + radius_m
    }
}

/// Enclosing streetwall / colonnade frontage segment framing one side of a plaza (Step 4).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FrontageArc {
    pub id: String,
    pub start: PointQ,
    pub end: PointQ,
    /// Unit inward normal pointing from the facade into the plaza interior.
    pub inward_normal: [f64; 2],
    pub story_min: u8,
    pub story_max: u8,
    pub has_colonnade: bool,
    pub door_openings: Vec<PointQ>,
}

/// Concentric plaza paving ring kind (Step 3).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PavingRingKind {
    FocalMedallion,
    InnerPromenade,
    SeatingRing,
    MarketApron,
}

/// UV mapping mode for inlaid stone plaza paving rings.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PavingUvMode {
    PolarPlaza,
    RadialMosaic,
    AshlarCoursed,
    CobbleApron,
}

/// Concentric inlaid paving zone radiating from `PlazaPlan::focal_anchor` (Step 3).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PavingRing {
    pub id: String,
    pub kind: PavingRingKind,
    pub inner_radius_m: f64,
    pub outer_radius_m: f64,
    pub uv_mode: PavingUvMode,
    pub surface_zone: SurfaceZone,
}

/// Authoritative functional socket placed by the urban plaza or street grammar.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FunctionalSocket {
    pub id: String,
    pub role: SocketRole,
    pub position: PointQ,
    /// Godot-compatible yaw in radians where `yaw = atan2(forward_x, forward_z)` (`+Z` at `yaw = 0`).
    pub yaw_rad: f64,
    pub clearance_radius_m: f64,
    pub surface_zone: SurfaceZone,
    pub district_zone_tag: String,
    pub preferred_asset_query: String,
    /// Resident schedule activity bound to this socket (Step 9).
    pub schedule_activity: String,
    /// Owning frontage arc or ring ID for traceability.
    pub arc_id: Option<String>,
}

impl FunctionalSocket {
    /// Unit horizontal forward direction `[sin(yaw), cos(yaw)]` in XZ.
    #[inline]
    pub fn forward_xz(&self) -> [f64; 2] {
        [self.yaw_rad.sin(), self.yaw_rad.cos()]
    }
}

/// Input specification to the 9-step deterministic plaza solver.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlazaSolveInput {
    pub id: String,
    pub archetype: DistrictArchetype,
    pub seed: u64,
    pub boundary: PolygonQ,
    pub entrances: Vec<Corridor>,
    pub preferred_focal: Option<PointQ>,
    pub door_openings: Vec<PointQ>,
    pub door_clearance_m: f64,
}

impl PlazaSolveInput {
    /// Convenience constructor for a rectangular district plaza with standard door clearance (`1.6 m`).
    pub fn rectangular(
        id: impl Into<String>,
        archetype: DistrictArchetype,
        seed: u64,
        center: PointQ,
        half_w_m: f64,
        half_d_m: f64,
        entrances: Vec<Corridor>,
    ) -> Self {
        Self {
            id: id.into(),
            archetype,
            seed,
            boundary: PolygonQ::rectangle_centered(center, half_w_m, half_d_m),
            entrances,
            preferred_focal: None,
            door_openings: Vec::new(),
            door_clearance_m: 1.6,
        }
    }
}

/// Complete solved plaza composition contract (Astra Master Blueprint §4.4 C).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlazaPlan {
    pub id: String,
    pub archetype: DistrictArchetype,
    pub seed: u64,
    pub boundary: PolygonQ,
    pub focal_anchor: PointQ,
    pub focal_kind: FocalLandmarkKind,
    pub circulation: Vec<Corridor>,
    pub paving_rings: Vec<PavingRing>,
    pub frontage_arcs: Vec<FrontageArc>,
    pub reserved_events: Vec<PolygonQ>,
    pub sockets: Vec<FunctionalSocket>,
}

/// Diagnostic validation report returned by [`PlazaPlan::validate`].
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlazaValidationReport {
    pub ok: bool,
    pub has_focal_landmark: bool,
    pub stall_count: usize,
    pub seating_count: usize,
    pub lamp_count: usize,
    pub foundation_edging_count: usize,
    pub corridor_overlaps: usize,
    pub door_overlaps: usize,
    pub socket_overlaps: usize,
    pub event_zone_intrusions: usize,
    pub misoriented_stalls: usize,
    pub misoriented_seats: usize,
    pub errors: Vec<String>,
}

/// Run the deterministic 9-step Astra §4.4 C Plaza Composition Solver.
pub fn solve_plaza(input: &PlazaSolveInput) -> PlazaPlan {
    let profile = profile_for(input.archetype);
    let door_clearance_m = input.door_clearance_m.max(1.2);

    // ------------------------------------------------------------------------
    // Step 1: Lock entrances, main circulation, fire & carriage corridors
    // ------------------------------------------------------------------------
    let mut circulation = input.entrances.clone();

    // Collect all surveyed door openings (input explicit doors + auto-generated frontage doors in Step 4)
    let mut all_doors: Vec<PointQ> = input.door_openings.clone();

    // ------------------------------------------------------------------------
    // Step 2: Anchor central focal landmark clear of locked carriage corridors
    // ------------------------------------------------------------------------
    let raw_center = input
        .preferred_focal
        .filter(|pt| input.boundary.contains_point(*pt))
        .unwrap_or_else(|| input.boundary.centroid());
    let focal_radius_m = 1.45_f64;
    let focal_anchor = resolve_clear_focal_anchor(
        raw_center,
        &input.boundary,
        &circulation,
        &all_doors,
        focal_radius_m,
        door_clearance_m,
    );
    let [fx, fz] = focal_anchor.to_meters();
    let max_inscribed_r = input.boundary.min_edge_distance_m(focal_anchor).max(6.0);

    // ------------------------------------------------------------------------
    // Step 3: Define concentric inlaid plaza paving rings (polar_plaza UV + outer apron)
    // ------------------------------------------------------------------------
    let medallion_r = (focal_radius_m + 0.75).min(max_inscribed_r * 0.25);
    let event_r = profile
        .combat_event_radius_m
        .clamp(medallion_r + 1.5, (max_inscribed_r - 4.2).max(medallion_r + 1.5));
    let seating_r = profile
        .seating_ring_radius_m
        .clamp(event_r + 0.85, (max_inscribed_r - 3.0).max(event_r + 0.85));
    let apron_inner_r = (seating_r + 1.8).min((max_inscribed_r - 1.2).max(seating_r + 0.8));

    let paving_rings = vec![
        PavingRing {
            id: format!("{}_ring_focal_medallion", input.id),
            kind: PavingRingKind::FocalMedallion,
            inner_radius_m: 0.0,
            outer_radius_m: medallion_r,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: format!("{}_ring_inner_promenade", input.id),
            kind: PavingRingKind::InnerPromenade,
            inner_radius_m: medallion_r,
            outer_radius_m: event_r,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: format!("{}_ring_seating_shade", input.id),
            kind: PavingRingKind::SeatingRing,
            inner_radius_m: event_r,
            outer_radius_m: apron_inner_r,
            uv_mode: PavingUvMode::RadialMosaic,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: format!("{}_ring_market_apron", input.id),
            kind: PavingRingKind::MarketApron,
            inner_radius_m: apron_inner_r,
            outer_radius_m: max_inscribed_r,
            uv_mode: if matches!(
                input.archetype,
                DistrictArchetype::InnerCity | DistrictArchetype::Citadel
            ) {
                PavingUvMode::AshlarCoursed
            } else {
                PavingUvMode::CobbleApron
            },
            surface_zone: if input.archetype == DistrictArchetype::Harbor {
                SurfaceZone::Quay
            } else {
                SurfaceZone::Frontage
            },
        },
    ];

    // Add non-blocking shopper promenade loop to circulation ledger for navigation/schedule queries.
    let mut loop_pts = Vec::with_capacity(9);
    let shopper_loop_r = 0.5 * (seating_r + apron_inner_r);
    for i in 0..=8 {
        let th = (i as f64) * TAU / 8.0;
        if let Ok(pt) = PointQ::from_meters(fx + shopper_loop_r * th.cos(), fz + shopper_loop_r * th.sin()) {
            loop_pts.push(pt);
        }
    }
    circulation.push(Corridor {
        id: format!("{}_shopper_loop", input.id),
        kind: CorridorKind::ShopperLoop,
        centerline: loop_pts,
        half_width_q: Q::from_meters(1.25).unwrap_or(Q::new(2500)),
    });

    // ------------------------------------------------------------------------
    // Step 4: Define enclosing 3-5 story colonnade / facade frontage arcs
    // ------------------------------------------------------------------------
    let mut frontage_arcs = Vec::new();
    let vcount = input.boundary.vertices.len();
    for i in 0..vcount {
        let start = input.boundary.vertices[i];
        let end = input.boundary.vertices[(i + 1) % vcount];
        let [x0, z0] = start.to_meters();
        let [x1, z1] = end.to_meters();
        let ex = x1 - x0;
        let ez = z1 - z0;
        let elen = ex.hypot(ez);
        if elen < 3.0 {
            continue;
        }
        // Compute candidate normal and orient strictly toward focal_anchor
        let mut nx = -ez / elen;
        let mut nz = ex / elen;
        let mx = 0.5 * (x0 + x1);
        let mz = 0.5 * (z0 + z1);
        if (fx - mx) * nx + (fz - mz) * nz < 0.0 {
            nx = -nx;
            nz = -nz;
        }
        // Derive deterministic doorway openings along enclosing facades (away from locked entrances)
        let mut arc_doors = Vec::new();
        for existing_door in &input.door_openings {
            let [dx, dz] = existing_door.to_meters();
            if dist_point_to_segment(dx, dz, x0, z0, x1, z1) <= 2.2 {
                arc_doors.push(*existing_door);
            }
        }
        if arc_doors.is_empty() && elen >= 10.0 {
            // Place a civic facade portal at the arc midpoint if clear of entrances
            if let Ok(mid_door) = PointQ::from_meters(mx, mz) {
                if !overlaps_blocking_corridor(mx, mz, 0.5, &circulation) {
                    arc_doors.push(mid_door);
                    all_doors.push(mid_door);
                }
            }
        }

        frontage_arcs.push(FrontageArc {
            id: format!("{}_arc_{}", input.id, i),
            start,
            end,
            inward_normal: [nx, nz],
            story_min: profile.facade_story_range[0],
            story_max: profile.facade_story_range[1],
            has_colonnade: profile.colonnade_enclosure,
            door_openings: arc_doors,
        });
    }

    // ------------------------------------------------------------------------
    // Step 9 (Pre-lock): Reserve open central combat/event circulation zone
    // so Steps 5-8 can never clutter the open arena around the focal centerpiece!
    // ------------------------------------------------------------------------
    let reserved_events = vec![PolygonQ::regular_polygon(focal_anchor, event_r, 8)];

    let mut sockets: Vec<FunctionalSocket> = Vec::new();

    // Emit Step 2 focal landmark socket at `focal_anchor`
    sockets.push(FunctionalSocket {
        id: format!("{}_focal_landmark", input.id),
        role: SocketRole::FocalLandmark,
        position: focal_anchor,
        yaw_rad: 0.0,
        clearance_radius_m: focal_radius_m,
        surface_zone: SurfaceZone::Plaza,
        district_zone_tag: profile.zone_tag.to_string(),
        preferred_asset_query: profile.preferred_focal_query.to_string(),
        schedule_activity: SocketRole::FocalLandmark
            .default_schedule_activity()
            .to_string(),
        arc_id: Some("focal_center".to_string()),
    });

    // ------------------------------------------------------------------------
    // Step 5: Place market stalls along perimeter frontage arcs facing inward
    // ------------------------------------------------------------------------
    let stall_clearance_m = 1.15;
    let stall_inward_inset_m = 1.75;
    let mut stall_seq = 0usize;
    for arc in &frontage_arcs {
        let [x0, z0] = arc.start.to_meters();
        let [x1, z1] = arc.end.to_meters();
        let ex = x1 - x0;
        let ez = z1 - z0;
        let elen = ex.hypot(ez);
        let corner_pad = 3.2;
        if elen <= corner_pad * 2.0 {
            continue;
        }
        let tx = ex / elen;
        let tz = ez / elen;
        let [nx, nz] = arc.inward_normal;
        let yaw_inward = nx.atan2(nz);

        let pitch = profile.stall_bay_spacing_m.max(3.6);
        let usable = elen - corner_pad * 2.0;
        let bay_count = ((usable / pitch).floor() as usize) + 1;
        for b in 0..bay_count {
            let s = corner_pad + (b as f64) * pitch;
            if s > elen - corner_pad + 1e-6 {
                break;
            }
            let px = x0 + tx * s + nx * stall_inward_inset_m;
            let pz = z0 + tz * s + nz * stall_inward_inset_m;
            let Ok(pt) = PointQ::from_meters(px, pz) else {
                continue;
            };
            if !can_place_socket(
                pt,
                stall_clearance_m,
                &input.boundary,
                &circulation,
                &all_doors,
                door_clearance_m,
                &reserved_events,
                &sockets,
            ) {
                continue;
            }
            let stall_role = match input.archetype {
                DistrictArchetype::Harbor => SocketRole::CargoStaging,
                DistrictArchetype::Guild => SocketRole::WorkStation,
                _ => SocketRole::MarketStall,
            };
            let q_idx = (stall_seq + (input.seed as usize)) % profile.stall_queries.len();
            sockets.push(FunctionalSocket {
                id: format!("{}_stall_{}", input.id, stall_seq),
                role: stall_role,
                position: pt,
                yaw_rad: yaw_inward,
                clearance_radius_m: stall_clearance_m,
                surface_zone: if input.archetype == DistrictArchetype::Harbor {
                    SurfaceZone::Quay
                } else {
                    SurfaceZone::Frontage
                },
                district_zone_tag: profile.zone_tag.to_string(),
                preferred_asset_query: profile.stall_queries[q_idx].to_string(),
                schedule_activity: stall_role.default_schedule_activity().to_string(),
                arc_id: Some(arc.id.clone()),
            });
            stall_seq += 1;
        }
    }

    // ------------------------------------------------------------------------
    // Step 6: Place benches / seating on concentric ring facing focal centerpiece
    // ------------------------------------------------------------------------
    let seat_clearance_m = 0.85;
    let seat_slots = 8usize;
    let angle_phase = ((input.seed % 16) as f64) * (PI / 32.0);
    let mut seat_seq = 0usize;
    for i in 0..seat_slots {
        let theta = angle_phase + (i as f64) * TAU / (seat_slots as f64);
        let px = fx + seating_r * theta.cos();
        let pz = fz + seating_r * theta.sin();
        let Ok(pt) = PointQ::from_meters(px, pz) else {
            continue;
        };
        if !can_place_socket(
            pt,
            seat_clearance_m,
            &input.boundary,
            &circulation,
            &all_doors,
            door_clearance_m,
            &reserved_events,
            &sockets,
        ) {
            continue;
        }
        // Strictly face focal centerpiece
        let yaw_to_focal = (fx - px).atan2(fz - pz);
        sockets.push(FunctionalSocket {
            id: format!("{}_seat_{}", input.id, seat_seq),
            role: SocketRole::Seating,
            position: pt,
            yaw_rad: yaw_to_focal,
            clearance_radius_m: seat_clearance_m,
            surface_zone: SurfaceZone::Plaza,
            district_zone_tag: profile.zone_tag.to_string(),
            preferred_asset_query: profile.seating_query.to_string(),
            schedule_activity: SocketRole::Seating.default_schedule_activity().to_string(),
            arc_id: Some("seating_ring".to_string()),
        });
        seat_seq += 1;
    }

    // ------------------------------------------------------------------------
    // Step 7: Place lamps rhythmically along seating ring & entrance flanks
    // ------------------------------------------------------------------------
    let lamp_clearance_m = 0.65;
    let lamp_ring_r = (seating_r + 1.35).min(max_inscribed_r - 2.4).max(seating_r + 0.5);
    let lamp_count_target = 6usize;
    let mut lamp_seq = 0usize;
    for i in 0..lamp_count_target {
        // Offset by half-step from seating angles for rhythmic alternation
        let theta = angle_phase + (i as f64 + 0.5) * TAU / (lamp_count_target as f64);
        let px = fx + lamp_ring_r * theta.cos();
        let pz = fz + lamp_ring_r * theta.sin();
        let Ok(pt) = PointQ::from_meters(px, pz) else {
            continue;
        };
        if !can_place_socket(
            pt,
            lamp_clearance_m,
            &input.boundary,
            &circulation,
            &all_doors,
            door_clearance_m,
            &reserved_events,
            &sockets,
        ) {
            continue;
        }
        let yaw_to_focal = (fx - px).atan2(fz - pz);
        sockets.push(FunctionalSocket {
            id: format!("{}_lamp_{}", input.id, lamp_seq),
            role: SocketRole::Lamp,
            position: pt,
            yaw_rad: yaw_to_focal,
            clearance_radius_m: lamp_clearance_m,
            surface_zone: SurfaceZone::Plaza,
            district_zone_tag: profile.zone_tag.to_string(),
            preferred_asset_query: profile.lighting_query.to_string(),
            schedule_activity: SocketRole::Lamp.default_schedule_activity().to_string(),
            arc_id: Some("lamp_ring".to_string()),
        });
        lamp_seq += 1;
    }

    // Also flank locked entrances with guiding lamps right beside entrance thresholds
    for cor in &circulation {
        if !matches!(cor.kind, CorridorKind::Entrance | CorridorKind::MainSpine)
            || cor.centerline.len() < 2
        {
            continue;
        }
        let [a0, b0] = cor.centerline[0].to_meters();
        let [a1, b1] = cor.centerline[1].to_meters();
        let dx = a1 - a0;
        let dz = b1 - b0;
        let dlen = dx.hypot(dz);
        if dlen < 0.5 {
            continue;
        }
        let tx = dx / dlen;
        let tz = dz / dlen;
        let rx = -tz;
        let rz = tx;
        let side_off = cor.half_width_q.to_meters() + lamp_clearance_m + 0.45;
        for side in [-1.0_f64, 1.0_f64] {
            let px = a0 + tx * 2.0 + rx * (side * side_off);
            let pz = b0 + tz * 2.0 + rz * (side * side_off);
            let Ok(pt) = PointQ::from_meters(px, pz) else {
                continue;
            };
            if !can_place_socket(
                pt,
                lamp_clearance_m,
                &input.boundary,
                &circulation,
                &all_doors,
                door_clearance_m,
                &reserved_events,
                &sockets,
            ) {
                continue;
            }
            let yaw_in = (-rx * side).atan2(-rz * side);
            sockets.push(FunctionalSocket {
                id: format!("{}_entrance_lamp_{}", input.id, lamp_seq),
                role: SocketRole::Lamp,
                position: pt,
                yaw_rad: yaw_in,
                clearance_radius_m: lamp_clearance_m,
                surface_zone: SurfaceZone::Sidewalk,
                district_zone_tag: profile.zone_tag.to_string(),
                preferred_asset_query: profile.lighting_query.to_string(),
                schedule_activity: SocketRole::Lamp.default_schedule_activity().to_string(),
                arc_id: Some(format!("entrance_{}", cor.id)),
            });
            lamp_seq += 1;
        }
    }

    // ------------------------------------------------------------------------
    // Step 8: Emit building-base foundation edging sockets (planters, bollards, drains, crates)
    // ------------------------------------------------------------------------
    let edge_clearance_m = 0.60;
    let edge_inset_m = 0.72;
    let mut edge_seq = 0usize;
    for arc in &frontage_arcs {
        let [x0, z0] = arc.start.to_meters();
        let [x1, z1] = arc.end.to_meters();
        let ex = x1 - x0;
        let ez = z1 - z0;
        let elen = ex.hypot(ez);
        if elen < 5.0 {
            continue;
        }
        let tx = ex / elen;
        let tz = ez / elen;
        let [nx, nz] = arc.inward_normal;
        let yaw_inward = nx.atan2(nz);

        // Anchor foundation edging near corners and between stall bays so walls never sit raw on slabs
        let stations = [1.4, elen * 0.35, elen * 0.65, elen - 1.4];
        for &s in &stations {
            if s <= 0.8 || s >= elen - 0.8 {
                continue;
            }
            let px = x0 + tx * s + nx * edge_inset_m;
            let pz = z0 + tz * s + nz * edge_inset_m;
            let Ok(pt) = PointQ::from_meters(px, pz) else {
                continue;
            };
            if !can_place_socket(
                pt,
                edge_clearance_m,
                &input.boundary,
                &circulation,
                &all_doors,
                door_clearance_m,
                &reserved_events,
                &sockets,
            ) {
                continue;
            }
            let q_idx = (edge_seq + (input.seed as usize)) % profile.edging_queries.len();
            sockets.push(FunctionalSocket {
                id: format!("{}_edge_{}", input.id, edge_seq),
                role: SocketRole::FoundationEdging,
                position: pt,
                yaw_rad: yaw_inward,
                clearance_radius_m: edge_clearance_m,
                surface_zone: SurfaceZone::Frontage,
                district_zone_tag: profile.zone_tag.to_string(),
                preferred_asset_query: profile.edging_queries[q_idx].to_string(),
                schedule_activity: SocketRole::FoundationEdging
                    .default_schedule_activity()
                    .to_string(),
                arc_id: Some(arc.id.clone()),
            });
            edge_seq += 1;
        }
    }

    // ------------------------------------------------------------------------
    // Step 8b (Wave 2): Mid-apron life islands for wide plazas (`max_inscribed_r >= 13.0m`)
    // Eliminates >16m empty paved aprons while strictly preserving reserved_events,
    // corridors, doorways, and socket clearances.
    // ------------------------------------------------------------------------
    if max_inscribed_r >= 13.0 {
        let island_r = (0.5 * (lamp_ring_r + (max_inscribed_r - 2.6)))
            .clamp(lamp_ring_r + 2.2, (max_inscribed_r - 3.0).max(lamp_ring_r + 2.2));
        let island_slots = if max_inscribed_r >= 18.0 { 6usize } else { 4usize };
        let mut island_seq = 0usize;
        for i in 0..island_slots {
            let theta = angle_phase + (i as f64 + 0.25) * TAU / (island_slots as f64);
            let px = fx + island_r * theta.cos();
            let pz = fz + island_r * theta.sin();
            let Ok(pt) = PointQ::from_meters(px, pz) else {
                continue;
            };
            let yaw_to_focal = (fx - px).atan2(fz - pz);
            let is_stall = (i % 2) == 0;
            let clearance = if is_stall { 1.05 } else { 0.80 };
            if !can_place_socket(
                pt,
                clearance,
                &input.boundary,
                &circulation,
                &all_doors,
                door_clearance_m,
                &reserved_events,
                &sockets,
            ) {
                continue;
            }
            let (role, query) = if is_stall {
                let r = match input.archetype {
                    DistrictArchetype::Harbor => SocketRole::CargoStaging,
                    DistrictArchetype::Guild => SocketRole::WorkStation,
                    _ => SocketRole::MarketStall,
                };
                let q = profile.stall_queries[(island_seq + input.seed as usize) % profile.stall_queries.len()];
                (r, q)
            } else {
                let q = profile.edging_queries[(island_seq + input.seed as usize) % profile.edging_queries.len()];
                (SocketRole::FoundationEdging, q)
            };
            sockets.push(FunctionalSocket {
                id: format!("{}_mid_island_{}", input.id, island_seq),
                role,
                position: pt,
                yaw_rad: yaw_to_focal,
                clearance_radius_m: clearance,
                surface_zone: if input.archetype == DistrictArchetype::Harbor {
                    SurfaceZone::Quay
                } else {
                    SurfaceZone::Plaza
                },
                district_zone_tag: profile.zone_tag.to_string(),
                preferred_asset_query: query.to_string(),
                schedule_activity: role.default_schedule_activity().to_string(),
                arc_id: Some("mid_apron_island".to_string()),
            });
            island_seq += 1;
        }
    }

    PlazaPlan {
        id: input.id.clone(),
        archetype: input.archetype,
        seed: input.seed,
        boundary: input.boundary.clone(),
        focal_anchor,
        focal_kind: profile.focal_kind,
        circulation,
        paving_rings,
        frontage_arcs,
        reserved_events,
        sockets,
    }
}

impl PlazaPlan {
    /// Validate all 9 architectural invariants of a solved `PlazaPlan`.
    pub fn validate(&self, door_clearance_m: f64) -> PlazaValidationReport {
        let mut errors = Vec::new();
        let mut has_focal_landmark = false;
        let mut stall_count = 0usize;
        let mut seating_count = 0usize;
        let mut lamp_count = 0usize;
        let mut foundation_edging_count = 0usize;
        let mut corridor_overlaps = 0usize;
        let mut door_overlaps = 0usize;
        let mut socket_overlaps = 0usize;
        let mut event_zone_intrusions = 0usize;
        let mut misoriented_stalls = 0usize;
        let mut misoriented_seats = 0usize;

        let [fx, fz] = self.focal_anchor.to_meters();
        let all_doors: Vec<PointQ> = self
            .frontage_arcs
            .iter()
            .flat_map(|a| a.door_openings.iter().copied())
            .collect();

        for (i, sock) in self.sockets.iter().enumerate() {
            let [sx, sz] = sock.position.to_meters();
            match sock.role {
                SocketRole::FocalLandmark => has_focal_landmark = true,
                SocketRole::MarketStall | SocketRole::CargoStaging | SocketRole::WorkStation => {
                    stall_count += 1;
                    // Verify stall faces inward along its frontage arc normal (or toward focal center)
                    let fwd = sock.forward_xz();
                    let expected = if let Some(arc) = sock
                        .arc_id
                        .as_deref()
                        .and_then(|aid| self.frontage_arcs.iter().find(|a| a.id == aid))
                    {
                        arc.inward_normal
                    } else {
                        normalize_xz(fx - sx, fz - sz)
                    };
                    let dot = fwd[0] * expected[0] + fwd[1] * expected[1];
                    if dot < 0.70 {
                        misoriented_stalls += 1;
                        errors.push(format!(
                            "stall '{}' does not face inward (dot={:.3})",
                            sock.id, dot
                        ));
                    }
                }
                SocketRole::Seating => {
                    seating_count += 1;
                    let fwd = sock.forward_xz();
                    let to_focal = normalize_xz(fx - sx, fz - sz);
                    let dot = fwd[0] * to_focal[0] + fwd[1] * to_focal[1];
                    if dot < 0.70 {
                        misoriented_seats += 1;
                        errors.push(format!(
                            "seat '{}' does not face focal anchor (dot={:.3})",
                            sock.id, dot
                        ));
                    }
                }
                SocketRole::Lamp => lamp_count += 1,
                SocketRole::FoundationEdging => foundation_edging_count += 1,
                _ => {}
            }

            if overlaps_blocking_corridor(sx, sz, sock.clearance_radius_m, &self.circulation) {
                corridor_overlaps += 1;
                errors.push(format!("socket '{}' overlaps locked corridor", sock.id));
            }
            if !clears_doors_xz(sx, sz, sock.clearance_radius_m, &all_doors, door_clearance_m) {
                door_overlaps += 1;
                errors.push(format!("socket '{}' intrudes into doorway apron", sock.id));
            }
            if sock.role != SocketRole::FocalLandmark
                && self
                    .reserved_events
                    .iter()
                    .any(|poly| poly.contains_point(sock.position))
            {
                event_zone_intrusions += 1;
                errors.push(format!(
                    "socket '{}' intrudes into reserved central combat/event zone",
                    sock.id
                ));
            }

            for other in self.sockets.iter().skip(i + 1) {
                let [ox, oz] = other.position.to_meters();
                let dist = (sx - ox).hypot(sz - oz);
                let min_d = sock.clearance_radius_m + other.clearance_radius_m;
                if dist + 1e-4 < min_d {
                    socket_overlaps += 1;
                    errors.push(format!(
                        "sockets '{}' and '{}' overlap ({:.2}m < {:.2}m)",
                        sock.id, other.id, dist, min_d
                    ));
                }
            }
        }

        if !has_focal_landmark {
            errors.push("plaza missing central focal landmark socket".to_string());
        }
        if self.reserved_events.is_empty() || self.reserved_events[0].area_m2() < 12.0 {
            errors.push("plaza missing adequate open combat/event reservation".to_string());
        }
        if self.paving_rings.is_empty()
            || self.paving_rings[0].uv_mode != PavingUvMode::PolarPlaza
        {
            errors.push("plaza missing polar_plaza UV medallion paving ring".to_string());
        }

        PlazaValidationReport {
            ok: errors.is_empty(),
            has_focal_landmark,
            stall_count,
            seating_count,
            lamp_count,
            foundation_edging_count,
            corridor_overlaps,
            door_overlaps,
            socket_overlaps,
            event_zone_intrusions,
            misoriented_stalls,
            misoriented_seats,
            errors,
        }
    }
}

fn resolve_clear_focal_anchor(
    preferred: PointQ,
    boundary: &PolygonQ,
    corridors: &[Corridor],
    doors: &[PointQ],
    focal_radius_m: f64,
    door_clearance_m: f64,
) -> PointQ {
    let [px, pz] = preferred.to_meters();
    if boundary.contains_point(preferred)
        && !overlaps_blocking_corridor(px, pz, focal_radius_m, corridors)
        && clears_doors_xz(px, pz, focal_radius_m, doors, door_clearance_m)
    {
        return preferred;
    }
    // Deterministic expanding spiral search for the closest unobstructed focal anchor inside boundary
    for ring in 1..=8 {
        let r = (ring as f64) * 1.5;
        for step in 0..16 {
            let theta = (step as f64) * TAU / 16.0;
            let cx = px + r * theta.cos();
            let cz = pz + r * theta.sin();
            if let Ok(cand) = PointQ::from_meters(cx, cz) {
                if boundary.contains_point(cand)
                    && boundary.min_edge_distance_m(cand) >= focal_radius_m + 3.0
                    && !overlaps_blocking_corridor(cx, cz, focal_radius_m, corridors)
                    && clears_doors_xz(cx, cz, focal_radius_m, doors, door_clearance_m)
                {
                    return cand;
                }
            }
        }
    }
    preferred
}

#[allow(clippy::too_many_arguments)]
fn can_place_socket(
    pt: PointQ,
    radius_m: f64,
    boundary: &PolygonQ,
    corridors: &[Corridor],
    doors: &[PointQ],
    door_clearance_m: f64,
    reserved_events: &[PolygonQ],
    existing: &[FunctionalSocket],
) -> bool {
    if !boundary.contains_point(pt) {
        return false;
    }
    let [px, pz] = pt.to_meters();
    if overlaps_blocking_corridor(px, pz, radius_m, corridors) {
        return false;
    }
    if !clears_doors_xz(px, pz, radius_m, doors, door_clearance_m) {
        return false;
    }
    if reserved_events.iter().any(|poly| poly.contains_point(pt)) {
        return false;
    }
    for other in existing {
        let [ox, oz] = other.position.to_meters();
        let min_d = radius_m + other.clearance_radius_m + 0.15;
        if (px - ox).hypot(pz - oz) < min_d {
            return false;
        }
    }
    true
}

fn overlaps_blocking_corridor(px: f64, pz: f64, radius_m: f64, corridors: &[Corridor]) -> bool {
    corridors
        .iter()
        .filter(|c| c.blocks_placement())
        .any(|c| c.overlaps_disk(px, pz, radius_m))
}

fn normalize_xz(x: f64, z: f64) -> [f64; 2] {
    let len = x.hypot(z);
    if len > 1e-9 {
        [x / len, z / len]
    } else {
        [0.0, 1.0]
    }
}

fn dist_point_to_segment(px: f64, pz: f64, ax: f64, az: f64, bx: f64, bz: f64) -> f64 {
    let abx = bx - ax;
    let abz = bz - az;
    let len_sq = abx * abx + abz * abz;
    if len_sq < 1e-12 {
        return (px - ax).hypot(pz - az);
    }
    let t = (((px - ax) * abx + (pz - az) * abz) / len_sq).clamp(0.0, 1.0);
    let qx = ax + abx * t;
    let qz = az + abz * t;
    (px - qx).hypot(pz - qz)
}

// ============================================================================
// V5-08: End-to-End Plaza Materialization & Functional Life Cluster Contracts
// ============================================================================

/// Canonical `surface_binding.v2.json` binding for a concentric plaza paving ring.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SurfaceRingBinding {
    pub ring_id: String,
    pub kind: PavingRingKind,
    pub inner_radius_m: f64,
    pub outer_radius_m: f64,
    pub area_m2: f64,
    pub uv_mode: PavingUvMode,
    pub surface_zone: SurfaceZone,
    pub surface_zone_id: u8,
    pub kit_primary: u16,
    pub kit_secondary: u16,
    pub orientation: String,
    pub blend_weight: f32,
    pub inlay_elevation_m: f32,
}

impl PavingRing {
    /// Annular area of this paving ring in square meters.
    #[inline]
    pub fn area_m2(&self) -> f64 {
        let r0 = self.inner_radius_m.max(0.0);
        let r1 = self.outer_radius_m.max(r0);
        PI * (r1 * r1 - r0 * r0)
    }

    /// Resolve the canonical `surface_binding.v2.json` layer and zone binding for this ring.
    pub fn surface_binding(&self) -> SurfaceRingBinding {
        let (kit_primary, kit_secondary, orientation, blend_weight, inlay_elevation_m) =
            match self.kind {
                PavingRingKind::FocalMedallion => (
                    surface_kits::KIT_PLAZA_MOSAIC_ASHLAR,
                    surface_kits::KIT_ASHLAR_CEREMONIAL,
                    "polar_plaza",
                    0.18_f32,
                    0.009_f32,
                ),
                PavingRingKind::InnerPromenade => (
                    surface_kits::KIT_ASHLAR_CEREMONIAL,
                    surface_kits::KIT_PLAZA_MOSAIC_ASHLAR,
                    "polar_plaza",
                    0.22_f32,
                    0.008_f32,
                ),
                PavingRingKind::SeatingRing => (
                    surface_kits::KIT_PLAZA_MOSAIC_ASHLAR,
                    surface_kits::KIT_SIDEWALK_FLAGSTONE,
                    "polar_plaza",
                    0.30_f32,
                    0.008_f32,
                ),
                PavingRingKind::MarketApron => {
                    if self.surface_zone == SurfaceZone::Quay {
                        (
                            surface_kits::KIT_QUAY_HARBOR_SLAB,
                            surface_kits::KIT_COBBLE_COMMERCIAL,
                            "road_sd",
                            0.25_f32,
                            0.007_f32,
                        )
                    } else {
                        (
                            surface_kits::KIT_FRONTAGE_APRON_TILE,
                            surface_kits::KIT_COBBLE_COMMERCIAL,
                            "road_sd",
                            0.35_f32,
                            0.007_f32,
                        )
                    }
                }
            };

        SurfaceRingBinding {
            ring_id: self.id.clone(),
            kind: self.kind,
            inner_radius_m: self.inner_radius_m,
            outer_radius_m: self.outer_radius_m,
            area_m2: self.area_m2(),
            uv_mode: self.uv_mode,
            surface_zone: self.surface_zone,
            surface_zone_id: self.surface_zone as u8,
            kit_primary,
            kit_secondary,
            orientation: orientation.to_string(),
            blend_weight,
            inlay_elevation_m,
        }
    }
}

/// Reserved open annular event/combat circulation ring around a plaza focal landmark.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct ReservedEventRingSpec {
    pub center: PointQ,
    pub inner_radius_m: f64,
    pub outer_radius_m: f64,
}

impl ReservedEventRingSpec {
    /// True if a horizontal disk at `(px, pz)` with `radius_m` intrudes into `(inner_r, outer_r)`.
    pub fn intrudes_disk(&self, px: f64, pz: f64, radius_m: f64) -> bool {
        let [cx, cz] = self.center.to_meters();
        let dist = (px - cx).hypot(pz - cz);
        let r = radius_m.max(0.0);
        (dist - r) < self.outer_radius_m - 1e-4 && (dist + r) > self.inner_radius_m + 1e-4
    }

    /// True if an axis-aligned XZ rectangle `[x0, x1] x [z0, z1]` intrudes into `(inner_r, outer_r)`.
    pub fn intrudes_rect(&self, x0: f64, x1: f64, z0: f64, z1: f64) -> bool {
        let [cx, cz] = self.center.to_meters();
        let near_x = cx.clamp(x0, x1);
        let near_z = cz.clamp(z0, z1);
        let min_d = (cx - near_x).hypot(cz - near_z);
        let far_x = if (cx - x0).abs() > (cx - x1).abs() { x0 } else { x1 };
        let far_z = if (cz - z0).abs() > (cz - z1).abs() { z0 } else { z1 };
        let max_d = (cx - far_x).hypot(cz - far_z);
        min_d < self.outer_radius_m - 1e-4 && max_d > self.inner_radius_m + 1e-4
    }
}

/// Materialized architectural building bay realizing a segment of a planned `FrontageArc`.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FrontageArcBay {
    pub bay_id: String,
    pub arc_id: String,
    pub catalog_entry_id: String,
    pub center: PointQ,
    pub yaw_rad: f64,
    pub width_m: f64,
    pub depth_m: f64,
    pub height_m: f64,
    pub stories: u8,
    pub has_colonnade: bool,
    pub grounding_gap_m: f64,
}

impl FrontageArcBay {
    /// Conservative rotated XZ bounding rectangle `[x0, x1, z0, z1]` in meters.
    pub fn footprint_rect_m(&self) -> [f64; 4] {
        let [cx, cz] = self.center.to_meters();
        let c = self.yaw_rad.cos().abs();
        let s = self.yaw_rad.sin().abs();
        let hx = self.width_m * 0.5 * c + self.depth_m * 0.5 * s;
        let hz = self.width_m * 0.5 * s + self.depth_m * 0.5 * c;
        [cx - hx, cx + hx, cz - hz, cz + hz]
    }
}

/// Functional life cluster archetype upgrading isolated props into coherent civic scenes.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LifeClusterKind {
    MerchantStall,
    TreeShadeGrove,
    ShopfrontThreshold,
    CentralCivic,
}

/// Individual complementary asset member belonging to a [`FunctionalLifeCluster`].
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct LifeClusterMember {
    pub id: String,
    pub role: String,
    pub catalog_entry_id: String,
    pub position: PointQ,
    pub yaw_rad: f64,
    pub footprint_radius_m: f64,
    pub grounding_gap_m: f64,
    /// True when intentionally co-seated on the cluster's tree-pit center (e.g., trunk inside collar).
    pub co_seated_with_anchor: bool,
}

/// Multi-role functional life cluster placed around a plaza (`>= 3` complementary asset roles).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct FunctionalLifeCluster {
    pub id: String,
    pub kind: LifeClusterKind,
    pub arc_id: String,
    pub anchor: PointQ,
    pub members: Vec<LifeClusterMember>,
}

impl FunctionalLifeCluster {
    /// Count distinct complementary roles present in this cluster.
    pub fn distinct_role_count(&self) -> usize {
        let mut roles: Vec<&str> = self.members.iter().map(|m| m.role.as_str()).collect();
        roles.sort_unstable();
        roles.dedup();
        roles.len()
    }
}

/// Complete materialized plaza output feeding runtime geometry, buildings, and life clusters.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlazaMaterializationPlan {
    pub plaza_id: String,
    pub reserved_event_ring: ReservedEventRingSpec,
    pub paving_surfaces: Vec<SurfaceRingBinding>,
    pub frontage_bays: Vec<FrontageArcBay>,
    pub life_clusters: Vec<FunctionalLifeCluster>,
}

/// Quantitative acceptance report for V5-08 plaza materialization.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlazaMaterializationReport {
    pub ok: bool,
    pub frontage_arcs_planned: usize,
    pub frontage_arcs_realized: usize,
    pub frontage_bays_realized: usize,
    pub paving_rings_realized: usize,
    pub clusters_realized: usize,
    pub min_roles_per_cluster: usize,
    pub total_cluster_members: usize,
    pub event_ring_intrusions: usize,
    pub building_overlaps: usize,
    pub prop_overlaps: usize,
    pub max_grounding_gap_m: f64,
    pub has_eco_canopy_cluster: bool,
    pub errors: Vec<String>,
}

impl PlazaMaterializationPlan {
    /// Validate every V5-08 hard acceptance criterion on this materialized plaza plan.
    pub fn validate(&self, planned_arc_ids: &[String]) -> PlazaMaterializationReport {
        let mut errors = Vec::new();
        let mut event_ring_intrusions = 0usize;
        let mut building_overlaps = 0usize;
        let mut prop_overlaps = 0usize;
        let mut max_grounding_gap_m = 0.0_f64;
        let mut has_eco_canopy_cluster = false;

        // 1. Verify all planned frontage arcs are realized by non-overlapping mature catalog buildings
        let mut realized_arcs: Vec<&str> = self
            .frontage_bays
            .iter()
            .map(|b| b.arc_id.as_str())
            .collect();
        realized_arcs.sort_unstable();
        realized_arcs.dedup();
        let frontage_arcs_realized = planned_arc_ids
            .iter()
            .filter(|aid| realized_arcs.contains(&aid.as_str()))
            .count();
        if frontage_arcs_realized < planned_arc_ids.len() {
            errors.push(format!(
                "only {}/{} planned frontage arcs realized",
                frontage_arcs_realized,
                planned_arc_ids.len()
            ));
        }

        let bay_rects: Vec<([f64; 4], &FrontageArcBay)> = self
            .frontage_bays
            .iter()
            .map(|b| (b.footprint_rect_m(), b))
            .collect();

        for (i, (rect_a, bay_a)) in bay_rects.iter().enumerate() {
            max_grounding_gap_m = max_grounding_gap_m.max(bay_a.grounding_gap_m.abs());
            if bay_a.grounding_gap_m.abs() > 0.01 + 1e-6 {
                errors.push(format!(
                    "frontage bay '{}' grounding gap {:.4}m > 0.01m",
                    bay_a.bay_id, bay_a.grounding_gap_m
                ));
            }
            if bay_a.catalog_entry_id.is_empty() {
                errors.push(format!("frontage bay '{}' missing catalog_entry_id", bay_a.bay_id));
            }
            if self
                .reserved_event_ring
                .intrudes_rect(rect_a[0], rect_a[1], rect_a[2], rect_a[3])
            {
                event_ring_intrusions += 1;
                errors.push(format!(
                    "frontage bay '{}' intrudes into reserved event ring",
                    bay_a.bay_id
                ));
            }
            for (rect_b, bay_b) in bay_rects.iter().skip(i + 1) {
                if rects_overlap_xz(*rect_a, *rect_b, 0.0) {
                    building_overlaps += 1;
                    errors.push(format!(
                        "frontage bays '{}' and '{}' overlap",
                        bay_a.bay_id, bay_b.bay_id
                    ));
                }
            }
        }

        // 2. Verify all 4 concentric paving rings produce valid surface regions
        let paving_rings_realized = self
            .paving_surfaces
            .iter()
            .filter(|r| r.area_m2 > 0.0 && r.outer_radius_m > r.inner_radius_m && r.kit_primary < 24)
            .count();
        if paving_rings_realized < 4 {
            errors.push(format!(
                "expected 4 concentric paving rings, realized {}",
                paving_rings_realized
            ));
        }

        // 3. Verify functional life clusters (>= 6 clusters, >= 3 distinct complementary roles each)
        let clusters_realized = self.life_clusters.len();
        let mut min_roles_per_cluster = usize::MAX;
        let mut flat_members: Vec<(&str, &LifeClusterMember)> = Vec::new();
        for cluster in &self.life_clusters {
            let role_cnt = cluster.distinct_role_count();
            min_roles_per_cluster = min_roles_per_cluster.min(role_cnt);
            if role_cnt < 3 {
                errors.push(format!(
                    "life cluster '{}' has only {} complementary roles (< 3)",
                    cluster.id, role_cnt
                ));
            }
            for m in &cluster.members {
                if m.catalog_entry_id.starts_with("eco_can_") {
                    has_eco_canopy_cluster = true;
                }
                max_grounding_gap_m = max_grounding_gap_m.max(m.grounding_gap_m.abs());
                if m.grounding_gap_m.abs() > 0.01 + 1e-6 {
                    errors.push(format!(
                        "cluster member '{}' grounding gap {:.4}m > 0.01m",
                        m.id, m.grounding_gap_m
                    ));
                }
                let [mx, mz] = m.position.to_meters();
                if self
                    .reserved_event_ring
                    .intrudes_disk(mx, mz, m.footprint_radius_m)
                {
                    event_ring_intrusions += 1;
                    errors.push(format!(
                        "cluster member '{}' intrudes into reserved event ring [{:.1}, {:.1}]m",
                        m.id,
                        self.reserved_event_ring.inner_radius_m,
                        self.reserved_event_ring.outer_radius_m
                    ));
                }
                for (brect, bay) in &bay_rects {
                    if dist_point_to_rect_xz(mx, mz, *brect) + 1e-4 < m.footprint_radius_m {
                        building_overlaps += 1;
                        errors.push(format!(
                            "cluster member '{}' overlaps frontage bay '{}'",
                            m.id, bay.bay_id
                        ));
                    }
                }
                flat_members.push((cluster.id.as_str(), m));
            }
        }
        if clusters_realized == 0 {
            min_roles_per_cluster = 0;
        }
        if clusters_realized < 6 {
            errors.push(format!(
                "expected >= 6 multi-role life clusters, realized {}",
                clusters_realized
            ));
        }

        // 4. Pairwise prop-to-prop anti-overlap across all cluster members
        for (i, (cid_a, ma)) in flat_members.iter().enumerate() {
            let [ax, az] = ma.position.to_meters();
            for (cid_b, mb) in flat_members.iter().skip(i + 1) {
                if cid_a == cid_b && (ma.co_seated_with_anchor || mb.co_seated_with_anchor) {
                    continue;
                }
                let [bx, bz] = mb.position.to_meters();
                let dist = (ax - bx).hypot(az - bz);
                let min_d = ma.footprint_radius_m + mb.footprint_radius_m;
                if dist + 1e-4 < min_d {
                    prop_overlaps += 1;
                    errors.push(format!(
                        "cluster members '{}' and '{}' overlap ({:.2}m < {:.2}m)",
                        ma.id, mb.id, dist, min_d
                    ));
                }
            }
        }

        PlazaMaterializationReport {
            ok: errors.is_empty(),
            frontage_arcs_planned: planned_arc_ids.len(),
            frontage_arcs_realized,
            frontage_bays_realized: self.frontage_bays.len(),
            paving_rings_realized,
            clusters_realized,
            min_roles_per_cluster,
            total_cluster_members: flat_members.len(),
            event_ring_intrusions,
            building_overlaps,
            prop_overlaps,
            max_grounding_gap_m,
            has_eco_canopy_cluster,
            errors,
        }
    }
}

/// Authoritative Greyharbor Market Plaza plan + full V5-08 materialization solver.
///
/// Mirrors the exact Capital world geometry (`anchor = (68.0, -440.0)`,
/// `plaza_center = (48.5, -452.2)`, `reserved_event_ring = 2.0..4.4 m`), materializing:
/// - All 3 enclosing frontage arcs (`north_arcade_arc`, `west_colonnade_arc`, `east_promenade_arc`)
/// - All 4 concentric paving rings (`focal_medallion`, `inner_promenade`, `seating_ring`, `market_apron`)
/// - 8 multi-role functional life clusters (`>= 4` complementary roles per cluster, including
///   `eco_canopy_clusters` full multi-voxel canopies seated in granite/iron tree pits)
pub fn greyharbor_market_plaza_materialization(seed: u64) -> PlazaMaterializationPlan {
    let center = PointQ::from_meters(48.5, -452.2).unwrap_or(PointQ::ZERO);
    let reserved_event_ring = ReservedEventRingSpec {
        center,
        inner_radius_m: 2.0,
        outer_radius_m: 4.4,
    };

    let rings = [
        PavingRing {
            id: "focal_medallion".to_string(),
            kind: PavingRingKind::FocalMedallion,
            inner_radius_m: 0.0,
            outer_radius_m: 2.0,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "inner_promenade".to_string(),
            kind: PavingRingKind::InnerPromenade,
            inner_radius_m: 2.0,
            outer_radius_m: 4.4,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "seating_ring".to_string(),
            kind: PavingRingKind::SeatingRing,
            inner_radius_m: 4.4,
            outer_radius_m: 6.8,
            uv_mode: PavingUvMode::RadialMosaic,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "market_apron".to_string(),
            kind: PavingRingKind::MarketApron,
            inner_radius_m: 6.8,
            outer_radius_m: 14.5,
            uv_mode: PavingUvMode::CobbleApron,
            surface_zone: SurfaceZone::Frontage,
        },
    ];
    let paving_surfaces = rings.iter().map(PavingRing::surface_binding).collect();

    let north_variant = if seed % 2 == 0 {
        "c9_blp_corner_horology_branch"
    } else {
        "c1_prem_emeraldbough_silk_florist_pavilion"
    };

    let frontage_bays = vec![
        FrontageArcBay {
            bay_id: "v5_arc_north_w".to_string(),
            arc_id: "north_arcade_arc".to_string(),
            catalog_entry_id: "mc11_lower_town_arcaded_shophouse".to_string(),
            center: PointQ::from_meters(29.3, -473.5).unwrap_or(PointQ::ZERO),
            yaw_rad: 0.0,
            width_m: 12.0,
            depth_m: 10.0,
            height_m: 12.0,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: "v5_arc_north_e".to_string(),
            arc_id: "north_arcade_arc".to_string(),
            catalog_entry_id: north_variant.to_string(),
            center: PointQ::from_meters(69.5, -472.5).unwrap_or(PointQ::ZERO),
            yaw_rad: 0.0,
            width_m: 12.88,
            depth_m: 9.12,
            height_m: 12.62,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: "v5_arc_west_n".to_string(),
            arc_id: "west_colonnade_arc".to_string(),
            catalog_entry_id: "c9_cap_dc_vaulted_grain_arcade".to_string(),
            center: PointQ::from_meters(18.2, -468.0).unwrap_or(PointQ::ZERO),
            yaw_rad: PI * 0.5,
            width_m: 10.69,
            depth_m: 8.25,
            height_m: 9.19,
            stories: 3,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: "v5_arc_west_s".to_string(),
            arc_id: "west_colonnade_arc".to_string(),
            catalog_entry_id: "c9_blp_brickoven_bakery_branch".to_string(),
            center: PointQ::from_meters(25.4, -440.0).unwrap_or(PointQ::ZERO),
            yaw_rad: PI * 0.5,
            width_m: 11.12,
            depth_m: 8.75,
            height_m: 11.0,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: "v5_arc_east_n".to_string(),
            arc_id: "east_promenade_arc".to_string(),
            catalog_entry_id: "c9_cap_iv_stone_vault_alehall".to_string(),
            center: PointQ::from_meters(98.2, -468.5).unwrap_or(PointQ::ZERO),
            yaw_rad: -PI * 0.5,
            width_m: 10.81,
            depth_m: 8.44,
            height_m: 9.75,
            stories: 3,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: "v5_arc_east_s".to_string(),
            arc_id: "east_promenade_arc".to_string(),
            catalog_entry_id: "c1_prem_bridgehead_stone_general_shop".to_string(),
            center: PointQ::from_meters(96.5, -434.5).unwrap_or(PointQ::ZERO),
            yaw_rad: -PI * 0.5,
            width_m: 13.25,
            depth_m: 9.56,
            height_m: 10.38,
            stories: 3,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
    ];

    let mk_member = |id: &str,
                     role: &str,
                     entry: &str,
                     x: f64,
                     z: f64,
                     yaw: f64,
                     r: f64,
                     co_seated: bool| LifeClusterMember {
        id: id.to_string(),
        role: role.to_string(),
        catalog_entry_id: entry.to_string(),
        position: PointQ::from_meters(x, z).unwrap_or(PointQ::ZERO),
        yaw_rad: yaw,
        footprint_radius_m: r,
        grounding_gap_m: 0.0,
        co_seated_with_anchor: co_seated,
    };

    let yaw_to = |fx: f64, fz: f64, tx: f64, tz: f64| (tx - fx).atan2(tz - fz);

    let life_clusters = vec![
        FunctionalLifeCluster {
            id: "v5_cluster_central_civic".to_string(),
            kind: LifeClusterKind::CentralCivic,
            arc_id: "focal_center".to_string(),
            anchor: center,
            members: vec![
                mk_member("v5_cc_landmark", "central_landmark", "c8_str_sundial_shadow_altar", 48.5, -452.2, 0.0, 0.63, false),
                mk_member("v5_cc_bench_w", "social_seating", "c9_exh_wrought_seaview_bench", 42.6, -450.2, yaw_to(42.6, -450.2, 48.5, -452.2), 0.96, false),
                mk_member("v5_cc_bench_se", "social_seating", "c10_urb_stoneslab_alley_bench", 52.8, -448.0, yaw_to(52.8, -448.0, 48.5, -452.2), 0.85, false),
                mk_member("v5_cc_lantern_s", "street_lantern", "c9_exh_castiron_promenade_lamp", 48.5, -443.4, yaw_to(48.5, -443.4, 48.5, -452.2), 0.79, false),
                mk_member("v5_cc_planter_n", "planter", "c10_urb_claypot_geranium_box", 45.8, -458.6, yaw_to(45.8, -458.6, 48.5, -452.2), 0.50, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_west_produce_stall".to_string(),
            kind: LifeClusterKind::MerchantStall,
            arc_id: "west_colonnade_arc".to_string(),
            anchor: PointQ::from_meters(43.2, -443.2).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_wp_stall", "merchant_stall", "c10_urb_slanted_veggie_stall", 43.2, -443.2, PI, 0.88, false),
                mk_member("v5_wp_awning", "striped_awning", "c10_urb_striped_market_awning", 45.8, -443.2, PI, 1.08, false),
                mk_member("v5_wp_shelving", "shelving", "fnd_edge_greengrocer_slanted_produce_bins", 43.6, -440.4, PI, 1.35, false),
                mk_member("v5_wp_crates", "crates", "c10_urb_roped_cargo_crate_pile", 46.4, -440.4, PI, 0.92, false),
                mk_member("v5_wp_signage", "signage", "c9_exh_wrought_shop_signpost", 48.6, -440.4, PI, 0.71, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_west_curio_stall".to_string(),
            kind: LifeClusterKind::MerchantStall,
            arc_id: "west_colonnade_arc".to_string(),
            anchor: PointQ::from_meters(38.2, -442.8).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_wc_stall", "merchant_stall", "c8_str_pottery_wicker_stall", 38.2, -442.8, PI * 0.5, 1.03, false),
                mk_member("v5_wc_awning", "striped_awning", "c10_urb_striped_market_awning", 35.7, -442.8, PI * 0.5, 1.08, false),
                mk_member("v5_wc_shelving", "shelving", "c10_urb_cloth_bolt_upright_rack", 36.2, -440.4, PI * 0.5, 0.83, false),
                mk_member("v5_wc_crates", "crates", "c10_urb_burlap_grain_pallet", 40.8, -443.6, PI * 0.5, 0.97, false),
                mk_member("v5_wc_signage", "signage", "fnd_edge_bakery_chalkboard_bread_basket", 40.6, -440.8, PI * 0.5, 0.89, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_east_bazaar_stall".to_string(),
            kind: LifeClusterKind::MerchantStall,
            arc_id: "east_promenade_arc".to_string(),
            anchor: PointQ::from_meters(87.2, -442.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_eb_stall", "merchant_stall", "c10_urb_bamboo_redfruit_stand", 87.2, -442.5, -PI * 0.5, 0.98, false),
                mk_member("v5_eb_awning", "striped_awning", "c10_urb_striped_market_awning", 90.0, -442.5, -PI * 0.5, 1.08, false),
                mk_member("v5_eb_shelving", "shelving", "c1_furn_tiered_curio_display_shelf", 89.8, -440.2, -PI * 0.5, 0.75, false),
                mk_member("v5_eb_crates", "crates", "fnd_edge_rope_bound_crates_pallet", 86.8, -445.2, -PI * 0.5, 0.93, false),
                mk_member("v5_eb_signage", "signage", "u_sec_street_notice_plinth_stone", 85.2, -440.6, -PI * 0.5, 0.78, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_nw_tree_grove".to_string(),
            kind: LifeClusterKind::TreeShadeGrove,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(33.8, -464.8).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_nw_treepit", "tree_pit", "u_sec_treepit_raised_granite_collar", 33.8, -464.8, 0.0, 1.41, false),
                mk_member("v5_nw_canopy", "canopy_tree", "eco_can_broadleaf_edge_sapling_trio", 33.8, -464.8, 0.4, 0.45, true),
                mk_member("v5_nw_bench", "bench", "c10_urb_stoneslab_alley_bench", 31.0, -464.8, PI * 0.5, 0.85, false),
                mk_member("v5_nw_lantern", "street_lantern", "c10_urb_twinarm_iron_lamppost", 31.0, -467.0, 0.0, 0.77, false),
                mk_member("v5_nw_planter", "planter", "c10_urb_stone_step_planter_pair", 36.4, -465.4, 0.0, 0.60, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_ne_tree_grove".to_string(),
            kind: LifeClusterKind::TreeShadeGrove,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(64.5, -461.4).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_ne_treepit", "tree_pit", "u_sec_treepit_iron_grille_square", 64.5, -461.4, 0.0, 1.27, false),
                mk_member("v5_ne_canopy", "canopy_tree", "eco_can_birch_grove_slender_clump", 64.5, -461.4, 1.1, 0.45, true),
                mk_member("v5_ne_bench", "bench", "c9_exh_wrought_seaview_bench", 67.4, -461.4, -PI * 0.5, 0.96, false),
                mk_member("v5_ne_lantern", "street_lantern", "mc_lit_single_arm_iron_streetlamp", 64.5, -459.0, 0.0, 0.48, false),
                mk_member("v5_ne_planter", "planter", "u_sec_planter_low_ashlar_hedgebox", 67.6, -458.5, 0.0, 1.50, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_north_shopfront".to_string(),
            kind: LifeClusterKind::ShopfrontThreshold,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(69.5, -465.0).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_ns_stoop", "stoop", "u_sec_curb_step_double_civic", 69.5, -465.0, 0.0, 1.39, false),
                mk_member("v5_ns_display", "display_stand", "fnd_edge_bookshop_outdoor_folio_cart", 72.4, -465.0, 0.0, 0.92, false),
                mk_member("v5_ns_alcove", "waiting_alcove", "fnd_edge_cafe_bistro_table_two_chairs", 66.4, -465.0, 0.0, 1.07, false),
                mk_member("v5_ns_planter", "planter", "fnd_edge_guild_banner_planter_pair", 75.2, -465.0, 0.0, 1.11, false),
            ],
        },
        FunctionalLifeCluster {
            id: "v5_cluster_east_shopfront".to_string(),
            kind: LifeClusterKind::ShopfrontThreshold,
            arc_id: "east_promenade_arc".to_string(),
            anchor: PointQ::from_meters(88.6, -434.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk_member("v5_es_stoop", "stoop", "c8_str_wallbase_planter_steps", 88.6, -434.5, -PI * 0.5, 0.71, false),
                mk_member("v5_es_display", "display_stand", "fnd_edge_potter_terracotta_amphora_group", 88.4, -431.6, -PI * 0.5, 1.01, false),
                mk_member("v5_es_alcove", "waiting_alcove", "c9_exh_parasol_cafe_table_set", 88.2, -437.8, -PI * 0.5, 1.14, false),
                mk_member("v5_es_lantern", "street_lantern", "mc_lit_single_arm_iron_streetlamp", 85.8, -431.8, -PI * 0.5, 0.48, false),
            ],
        },
    ];

    PlazaMaterializationPlan {
        plaza_id: "greyharbor_market_plaza".to_string(),
        reserved_event_ring,
        paving_surfaces,
        frontage_bays,
        life_clusters,
    }
}

/// Derive a generic [`PlazaMaterializationPlan`] from any solved [`PlazaPlan`], ensuring
/// every planned frontage arc and concentric paving ring enters runtime generation.
pub fn materialize_plaza_plan(plan: &PlazaPlan) -> PlazaMaterializationPlan {
    let [fx, fz] = plan.focal_anchor.to_meters();
    let inner_r = plan
        .paving_rings
        .first()
        .map(|r| r.outer_radius_m)
        .unwrap_or(2.0);
    let outer_r = plan
        .paving_rings
        .get(1)
        .map(|r| r.outer_radius_m)
        .unwrap_or(4.4);
    let reserved_event_ring = ReservedEventRingSpec {
        center: plan.focal_anchor,
        inner_radius_m: inner_r,
        outer_radius_m: outer_r,
    };

    let paving_surfaces = plan
        .paving_rings
        .iter()
        .map(PavingRing::surface_binding)
        .collect();

    let catalog_cycle = [
        ("mc11_lower_town_arcaded_shophouse", 12.0, 10.0, 12.0, 4u8),
        ("c9_cap_dc_vaulted_grain_arcade", 10.69, 8.25, 9.19, 3u8),
        ("c9_blp_brickoven_bakery_branch", 11.12, 8.75, 11.0, 4u8),
        ("c9_blp_corner_horology_branch", 12.88, 9.12, 12.62, 4u8),
    ];

    let mut frontage_bays = Vec::new();
    for (idx, arc) in plan.frontage_arcs.iter().enumerate() {
        let [x0, z0] = arc.start.to_meters();
        let [x1, z1] = arc.end.to_meters();
        let mx = 0.5 * (x0 + x1);
        let mz = 0.5 * (z0 + z1);
        let [nx, nz] = arc.inward_normal;
        let (eid, w, d, h, stories) = catalog_cycle[(idx + (plan.seed as usize)) % catalog_cycle.len()];
        // Place building cleanly behind the frontage boundary line facing inward (+normal)
        let bx = mx - nx * (d * 0.5 + 0.5);
        let bz = mz - nz * (d * 0.5 + 0.5);
        let yaw = nx.atan2(nz);
        frontage_bays.push(FrontageArcBay {
            bay_id: format!("{}_bay_{}", arc.id, idx),
            arc_id: arc.id.clone(),
            catalog_entry_id: eid.to_string(),
            center: PointQ::from_meters(bx, bz).unwrap_or(PointQ::ZERO),
            yaw_rad: yaw,
            width_m: w,
            depth_m: d,
            height_m: h,
            stories: stories.clamp(arc.story_min, arc.story_max.max(arc.story_min)),
            has_colonnade: arc.has_colonnade,
            grounding_gap_m: 0.0,
        });
    }

    // Group solved sockets into multi-role functional life clusters by owning arc/ring
    let mut life_clusters: Vec<FunctionalLifeCluster> = Vec::new();
    let focal_members: Vec<LifeClusterMember> = plan
        .sockets
        .iter()
        .filter(|s| {
            matches!(
                s.role,
                SocketRole::FocalLandmark | SocketRole::Seating | SocketRole::Lamp
            )
        })
        .take(5)
        .map(|s| LifeClusterMember {
            id: s.id.clone(),
            role: match s.role {
                SocketRole::FocalLandmark => "central_landmark".to_string(),
                SocketRole::Seating => "social_seating".to_string(),
                _ => "street_lantern".to_string(),
            },
            catalog_entry_id: s.preferred_asset_query.clone(),
            position: s.position,
            yaw_rad: s.yaw_rad,
            footprint_radius_m: s.clearance_radius_m,
            grounding_gap_m: 0.0,
            co_seated_with_anchor: false,
        })
        .collect();

    if !focal_members.is_empty() {
        life_clusters.push(FunctionalLifeCluster {
            id: format!("{}_cluster_central", plan.id),
            kind: LifeClusterKind::CentralCivic,
            arc_id: "focal_center".to_string(),
            anchor: PointQ::from_meters(fx, fz).unwrap_or(PointQ::ZERO),
            members: focal_members,
        });
    }

    PlazaMaterializationPlan {
        plaza_id: plan.id.clone(),
        reserved_event_ring,
        paving_surfaces,
        frontage_bays,
        life_clusters,
    }
}

fn rects_overlap_xz(a: [f64; 4], b: [f64; 4], pad: f64) -> bool {
    !(a[1] + pad <= b[0] || a[0] - pad >= b[1] || a[3] + pad <= b[2] || a[2] - pad >= b[3])
}

fn dist_point_to_rect_xz(px: f64, pz: f64, r: [f64; 4]) -> f64 {
    let cx = px.clamp(r[0], r[1]);
    let cz = pz.clamp(r[2], r[3]);
    (px - cx).hypot(pz - cz)
}

// ============================================================================
// Wave 2 (W2-06): Overhead Festoon Lantern/Banner Spans & 5-Capital Plazas
// ============================================================================

/// Style of overhead street rhythm crossing a commercial lane or plaza frontage.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum OverheadFestoonKind {
    LanternCable,
    HeraldicBannerLine,
    CombinedFestoon,
}

/// Deterministic catenary overhead span anchored between opposite facade walls or lampposts.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct OverheadFestoonSpan {
    pub id: String,
    pub kind: OverheadFestoonKind,
    pub start_xz: PointQ,
    pub end_xz: PointQ,
    pub anchor_y_m: f64,
    pub sag_m: f64,
    pub lantern_count: u8,
    pub banner_count: u8,
    pub palette_id: String,
}

impl OverheadFestoonSpan {
    /// Horizontal span length in meters.
    pub fn span_length_m(&self) -> f64 {
        let [x0, z0] = self.start_xz.to_meters();
        let [x1, z1] = self.end_xz.to_meters();
        (x1 - x0).hypot(z1 - z0)
    }

    /// Lowest point along the catenary arc in world meters.
    pub fn min_clearance_y_m(&self) -> f64 {
        self.anchor_y_m - self.sag_m
    }
}

/// Derive deterministic overhead lantern cable & heraldic banner spans across a solved [`PlazaPlan`].
pub fn solve_overhead_festoon_spans(
    plan: &PlazaPlan,
    ground_y_m: f64,
    palette_id: &str,
) -> Vec<OverheadFestoonSpan> {
    let mut spans = Vec::new();
    let [fx, fz] = plan.focal_anchor.to_meters();
    let arc_count = plan.frontage_arcs.len();
    if arc_count < 2 {
        return spans;
    }

    let anchor_y_m = ground_y_m + 5.2;
    for i in 0..arc_count {
        let a = &plan.frontage_arcs[i];
        let b = &plan.frontage_arcs[(i + 1) % arc_count];
        let [ax0, az0] = a.start.to_meters();
        let [ax1, az1] = a.end.to_meters();
        let [bx0, bz0] = b.start.to_meters();
        let [bx1, bz1] = b.end.to_meters();
        let amx = 0.5 * (ax0 + ax1);
        let amz = 0.5 * (az0 + az1);
        let bmx = 0.5 * (bx0 + bx1);
        let bmz = 0.5 * (bz0 + bz1);
        let len = (bmx - amx).hypot(bmz - amz);
        if !(5.0..=36.0).contains(&len) {
            continue;
        }
        // Keep central sightline open by pulling midpoint slightly outside focal medallion
        let mid_dist = (0.5 * (amx + bmx) - fx).hypot(0.5 * (amz + bmz) - fz);
        if mid_dist < 1.0 {
            continue;
        }
        let sag_m = (0.45 + len * 0.025).clamp(0.45, 0.95);
        let lanterns = ((len / 3.2).floor() as u8).clamp(2, 7);
        let banners = ((len / 4.0).floor() as u8).clamp(2, 6);
        let kind = match (i + (plan.seed as usize)) % 3 {
            0 => OverheadFestoonKind::CombinedFestoon,
            1 => OverheadFestoonKind::LanternCable,
            _ => OverheadFestoonKind::HeraldicBannerLine,
        };
        if let (Ok(p0), Ok(p1)) = (PointQ::from_meters(amx, amz), PointQ::from_meters(bmx, bmz)) {
            spans.push(OverheadFestoonSpan {
                id: format!("{}_festoon_{}", plan.id, i),
                kind,
                start_xz: p0,
                end_xz: p1,
                anchor_y_m,
                sag_m,
                lantern_count: lanterns,
                banner_count: banners,
                palette_id: palette_id.to_string(),
            });
        }
    }
    spans
}

/// Authoritative 5-Capital primary plaza materialization registry (Wave 2 W2-06).
///
/// Guarantees ALL 5 capitals (`Greyharbor`, `Dawncrest`, `Whitebirch`, `Ironvein`, `Frostgate`)
/// materialize 4 concentric paving rings, 3 enclosing frontage arcs, `>= 6` multi-role life
/// clusters (`>= 3` complementary roles each, including `eco_can_` tree-pit canopy groves),
/// zero event-ring intrusions (`2.0..4.4 m`), zero overlaps, and `<= 10 mm` grounding gap.
pub fn capital_plaza_materialization(city_id: &str, seed: u64) -> PlazaMaterializationPlan {
    match city_id {
        "pilot_port_hydro_megacity" | "greyharbor" => greyharbor_market_plaza_materialization(seed),
        "capital_morningstar_dawncrest" | "morningstar" | "dawncrest" => {
            build_regional_capital_plaza(
                "dawncrest_sunmeadow_market_plaza",
                [3915.0, 940.0],
                "c9_cap_dc_vaulted_grain_arcade",
                "c9_exh_carved_compass_fountain",
                "eco_can_broadleaf_edge_sapling_trio",
                "eco_can_birch_grove_slender_clump",
                seed,
            )
        }
        "capital_emeraldbough_whitebirch" | "emeraldbough" | "whitebirch" => {
            build_regional_capital_plaza(
                "whitebirch_herbarium_market_plaza",
                [4285.0, -2024.0],
                "c1_prem_emeraldbough_silk_florist_pavilion",
                "c9_exh_stone_dove_water_basin",
                "eco_can_birch_grove_slender_clump",
                "eco_can_broadleaf_edge_sapling_trio",
                seed,
            )
        }
        "capital_copperanvil_ironvein" | "copperanvil" | "ironvein" => {
            build_regional_capital_plaza(
                "ironvein_assay_foundry_plaza",
                [-4510.0, -1730.0],
                "c9_cap_iv_stone_vault_alehall",
                "c8_str_sundial_shadow_altar",
                "eco_can_alpine_krummholz_dwarf_pine",
                "eco_can_broadleaf_edge_sapling_trio",
                seed,
            )
        }
        "capital_ironthorn_frostgate" | "ironthorn" | "frostgate" => {
            build_regional_capital_plaza(
                "frostgate_basalt_muster_plaza",
                [-950.0, -5444.0],
                "c1_prem_bridgehead_stone_general_shop",
                "c8_str_guild_crest_pillar",
                "eco_can_alpine_krummholz_dwarf_pine",
                "eco_can_birch_grove_slender_clump",
                seed,
            )
        }
        _ => greyharbor_market_plaza_materialization(seed),
    }
}

fn build_regional_capital_plaza(
    plaza_id: &str,
    center_xz: [f64; 2],
    hero_building: &str,
    focal_entry: &str,
    canopy_west: &str,
    canopy_east: &str,
    seed: u64,
) -> PlazaMaterializationPlan {
    let [cx, cz] = center_xz;
    let center = PointQ::from_meters(cx, cz).unwrap_or(PointQ::ZERO);
    let reserved_event_ring = ReservedEventRingSpec {
        center,
        inner_radius_m: 2.0,
        outer_radius_m: 4.4,
    };

    let rings = [
        PavingRing {
            id: "focal_medallion".to_string(),
            kind: PavingRingKind::FocalMedallion,
            inner_radius_m: 0.0,
            outer_radius_m: 2.0,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "inner_promenade".to_string(),
            kind: PavingRingKind::InnerPromenade,
            inner_radius_m: 2.0,
            outer_radius_m: 4.4,
            uv_mode: PavingUvMode::PolarPlaza,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "seating_ring".to_string(),
            kind: PavingRingKind::SeatingRing,
            inner_radius_m: 4.4,
            outer_radius_m: 7.2,
            uv_mode: PavingUvMode::RadialMosaic,
            surface_zone: SurfaceZone::Plaza,
        },
        PavingRing {
            id: "market_apron".to_string(),
            kind: PavingRingKind::MarketApron,
            inner_radius_m: 7.2,
            outer_radius_m: 15.0,
            uv_mode: PavingUvMode::CobbleApron,
            surface_zone: SurfaceZone::Frontage,
        },
    ];
    let paving_surfaces = rings.iter().map(PavingRing::surface_binding).collect();

    let alt_bld = if seed % 2 == 0 {
        "c9_blp_corner_horology_branch"
    } else {
        "c9_blp_brickoven_bakery_branch"
    };

    let frontage_bays = vec![
        FrontageArcBay {
            bay_id: format!("{}_arc_north_w", plaza_id),
            arc_id: "north_arcade_arc".to_string(),
            catalog_entry_id: hero_building.to_string(),
            center: PointQ::from_meters(cx - 10.0, cz - 24.0).unwrap_or(PointQ::ZERO),
            yaw_rad: 0.0,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 11.0,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: format!("{}_arc_north_e", plaza_id),
            arc_id: "north_arcade_arc".to_string(),
            catalog_entry_id: alt_bld.to_string(),
            center: PointQ::from_meters(cx + 10.0, cz - 24.0).unwrap_or(PointQ::ZERO),
            yaw_rad: 0.0,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 11.0,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: format!("{}_arc_west_n", plaza_id),
            arc_id: "west_colonnade_arc".to_string(),
            catalog_entry_id: "mc11_lower_town_arcaded_shophouse".to_string(),
            center: PointQ::from_meters(cx - 24.0, cz - 7.0).unwrap_or(PointQ::ZERO),
            yaw_rad: PI * 0.5,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 11.5,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: format!("{}_arc_west_s", plaza_id),
            arc_id: "west_colonnade_arc".to_string(),
            catalog_entry_id: hero_building.to_string(),
            center: PointQ::from_meters(cx - 24.0, cz + 8.0).unwrap_or(PointQ::ZERO),
            yaw_rad: PI * 0.5,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 10.5,
            stories: 3,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: format!("{}_arc_east_n", plaza_id),
            arc_id: "east_promenade_arc".to_string(),
            catalog_entry_id: alt_bld.to_string(),
            center: PointQ::from_meters(cx + 24.0, cz - 7.0).unwrap_or(PointQ::ZERO),
            yaw_rad: -PI * 0.5,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 11.0,
            stories: 4,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
        FrontageArcBay {
            bay_id: format!("{}_arc_east_s", plaza_id),
            arc_id: "east_promenade_arc".to_string(),
            catalog_entry_id: "c1_prem_bridgehead_stone_general_shop".to_string(),
            center: PointQ::from_meters(cx + 24.0, cz + 8.0).unwrap_or(PointQ::ZERO),
            yaw_rad: -PI * 0.5,
            width_m: 11.0,
            depth_m: 9.0,
            height_m: 10.2,
            stories: 3,
            has_colonnade: true,
            grounding_gap_m: 0.0,
        },
    ];

    let mk = |suffix: &str, role: &str, entry: &str, dx: f64, dz: f64, yaw: f64, r: f64, co: bool| {
        LifeClusterMember {
            id: format!("{}_{}", plaza_id, suffix),
            role: role.to_string(),
            catalog_entry_id: entry.to_string(),
            position: PointQ::from_meters(cx + dx, cz + dz).unwrap_or(PointQ::ZERO),
            yaw_rad: yaw,
            footprint_radius_m: r,
            grounding_gap_m: 0.0,
            co_seated_with_anchor: co,
        }
    };
    let yaw_to = |dx: f64, dz: f64| (-dx).atan2(-dz);

    let life_clusters = vec![
        FunctionalLifeCluster {
            id: format!("{}_cluster_central_civic", plaza_id),
            kind: LifeClusterKind::CentralCivic,
            arc_id: "focal_center".to_string(),
            anchor: center,
            members: vec![
                mk("cc_focal", "central_landmark", focal_entry, 0.0, 0.0, 0.0, 0.85, false),
                mk("cc_bench_w", "social_seating", "c9_exh_wrought_seaview_bench", -6.0, 0.0, yaw_to(-6.0, 0.0), 0.90, false),
                mk("cc_bench_e", "social_seating", "c10_urb_stoneslab_alley_bench", 6.0, 0.0, yaw_to(6.0, 0.0), 0.85, false),
                mk("cc_lamp_s", "street_lantern", "c9_exh_castiron_promenade_lamp", 0.0, 6.4, yaw_to(0.0, 6.4), 0.65, false),
                mk("cc_planter_n", "planter", "c10_urb_claypot_geranium_box", 0.0, -6.4, yaw_to(0.0, -6.4), 0.55, false),
            ],
        },
        FunctionalLifeCluster {
            id: format!("{}_cluster_sw_market_island", plaza_id),
            kind: LifeClusterKind::MerchantStall,
            arc_id: "west_colonnade_arc".to_string(),
            anchor: PointQ::from_meters(cx - 10.5, cz + 8.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk("sw_stall", "merchant_stall", "c10_urb_slanted_veggie_stall", -10.5, 8.5, PI * 0.5, 0.90, false),
                mk("sw_awning", "striped_awning", "c10_urb_striped_market_awning", -10.5, 11.2, PI * 0.5, 1.05, false),
                mk("sw_crates", "crates", "c10_urb_roped_cargo_crate_pile", -7.8, 10.2, PI * 0.5, 0.88, false),
                mk("sw_sign", "signage", "c9_exh_wrought_shop_signpost", -8.0, 7.6, PI * 0.5, 0.65, false),
            ],
        },
        FunctionalLifeCluster {
            id: format!("{}_cluster_se_market_island", plaza_id),
            kind: LifeClusterKind::MerchantStall,
            arc_id: "east_promenade_arc".to_string(),
            anchor: PointQ::from_meters(cx + 10.5, cz + 8.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk("se_stall", "merchant_stall", "c8_str_pottery_wicker_stall", 10.5, 8.5, -PI * 0.5, 0.95, false),
                mk("se_awning", "striped_awning", "c10_urb_bamboo_shade_canopy", 10.5, 11.2, -PI * 0.5, 1.05, false),
                mk("se_crates", "crates", "c10_urb_oak_ale_cask_stack", 7.8, 10.2, -PI * 0.5, 0.82, false),
                mk("se_notice", "signage", "c10_urb_stepped_cap_notice_pillar", 8.0, 7.6, -PI * 0.5, 0.65, false),
            ],
        },
        FunctionalLifeCluster {
            id: format!("{}_cluster_nw_tree_grove", plaza_id),
            kind: LifeClusterKind::TreeShadeGrove,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(cx - 10.5, cz - 10.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk("nw_pit", "tree_pit", "u_sec_treepit_raised_granite_collar", -10.5, -10.5, 0.0, 1.35, false),
                mk("nw_canopy", "canopy_tree", canopy_west, -10.5, -10.5, 0.35, 0.45, true),
                mk("nw_bench", "bench", "c10_urb_stoneslab_alley_bench", -13.2, -10.5, PI * 0.5, 0.85, false),
                mk("nw_lamp", "street_lantern", "c10_urb_twinarm_iron_lamppost", -10.5, -13.2, 0.0, 0.68, false),
            ],
        },
        FunctionalLifeCluster {
            id: format!("{}_cluster_ne_tree_grove", plaza_id),
            kind: LifeClusterKind::TreeShadeGrove,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(cx + 10.5, cz - 10.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk("ne_pit", "tree_pit", "u_sec_treepit_iron_grille_square", 10.5, -10.5, 0.0, 1.25, false),
                mk("ne_canopy", "canopy_tree", canopy_east, 10.5, -10.5, 1.05, 0.45, true),
                mk("ne_bench", "bench", "c9_exh_wrought_seaview_bench", 13.2, -10.5, -PI * 0.5, 0.90, false),
                mk("ne_planter", "planter", "c10_urb_stone_step_planter_pair", 10.5, -13.2, 0.0, 0.65, false),
            ],
        },
        FunctionalLifeCluster {
            id: format!("{}_cluster_north_shopfront", plaza_id),
            kind: LifeClusterKind::ShopfrontThreshold,
            arc_id: "north_arcade_arc".to_string(),
            anchor: PointQ::from_meters(cx, cz - 14.5).unwrap_or(PointQ::ZERO),
            members: vec![
                mk("ns_stoop", "stoop", "u_sec_curb_step_double_civic", 0.0, -14.5, 0.0, 1.20, false),
                mk("ns_display", "display_stand", "c9_exh_parasol_cafe_table_set", -3.4, -14.5, 0.0, 1.05, false),
                mk("ns_alcove", "waiting_alcove", "c10_urb_twowheel_plank_handcart", 3.4, -14.5, 0.0, 0.95, false),
                mk("ns_lamp", "street_lantern", "mc_lit_single_arm_iron_streetlamp", 0.0, -11.6, 0.0, 0.55, false),
            ],
        },
    ];

    PlazaMaterializationPlan {
        plaza_id: plaza_id.to_string(),
        reserved_event_ring,
        paving_surfaces,
        frontage_bays,
        life_clusters,
    }
}

#[cfg(test)]
mod w2_plaza_tests {
    use super::*;

    #[test]
    fn all_five_capitals_materialize_rich_zero_overlap_plazas() {
        let capitals = [
            "pilot_port_hydro_megacity",
            "capital_morningstar_dawncrest",
            "capital_emeraldbough_whitebirch",
            "capital_copperanvil_ironvein",
            "capital_ironthorn_frostgate",
        ];
        let arcs = vec![
            "north_arcade_arc".to_string(),
            "west_colonnade_arc".to_string(),
            "east_promenade_arc".to_string(),
        ];
        for (idx, cid) in capitals.iter().enumerate() {
            let plan = capital_plaza_materialization(cid, 20261228 + idx as u64);
            let rep = plan.validate(&arcs);
            assert!(
                rep.ok,
                "capital {} failed plaza materialization: {:?}",
                cid, rep.errors
            );
            assert_eq!(rep.frontage_arcs_realized, 3);
            assert_eq!(rep.paving_rings_realized, 4);
            assert!(rep.clusters_realized >= 6);
            assert!(rep.min_roles_per_cluster >= 3);
            assert_eq!(rep.event_ring_intrusions, 0);
            assert_eq!(rep.building_overlaps, 0);
            assert_eq!(rep.prop_overlaps, 0);
            assert!(rep.max_grounding_gap_m <= 0.01);
            assert!(rep.has_eco_canopy_cluster);
        }
    }

    #[test]
    fn wide_plaza_emits_mid_apron_islands_and_overhead_festoons() {
        let center = PointQ::from_meters(100.0, -200.0).unwrap();
        let entrance = Corridor::from_meters(
            "south_entry",
            CorridorKind::Entrance,
            &[[100.0, -180.0], [100.0, -193.0]],
            2.2,
        );
        let input = PlazaSolveInput::rectangular(
            "wide_market",
            DistrictArchetype::Market,
            42,
            center,
            18.0,
            18.0,
            vec![entrance],
        );
        let plan = solve_plaza(&input);
        let report = plan.validate(1.6);
        assert!(report.ok, "wide plaza validation errors: {:?}", report.errors);
        let mid_count = plan
            .sockets
            .iter()
            .filter(|s| s.arc_id.as_deref() == Some("mid_apron_island"))
            .count();
        assert!(mid_count >= 2, "expected >= 2 mid-apron life islands, got {}", mid_count);

        let festoons = solve_overhead_festoon_spans(&plan, 12.0, "greyharbor_maritime");
        assert!(festoons.len() >= 2, "expected >= 2 overhead festoon spans");
        for f in &festoons {
            assert!(f.span_length_m() >= 5.0);
            assert!(f.min_clearance_y_m() >= 16.0);
            assert!(f.lantern_count >= 2);
            assert!(f.banner_count >= 2);
        }
    }
}
