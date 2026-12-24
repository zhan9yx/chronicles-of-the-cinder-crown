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

use crate::relief::street_section::SurfaceZone;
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
