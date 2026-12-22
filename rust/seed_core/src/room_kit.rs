//! Session 0 M3 Wave W311 Seat 311A: RoomKit Survey, Legacy 393-Building Census & Aperture Guards.
//!
//! Implements `survey(part_graph) -> Result<RoomKit, RoomKitError>` returning
//! `RoomKit { floors, openings, clearance, support, slots, approaches, revision }`
//! alongside legacy 393-building ID freezing, stratification (`Enterable`, `Shell`,
//! `Ruin`, `Replaced`, `Missing`), and strict non-enterable interior-signing refusal.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use thiserror::Error;

pub const MIN_DOOR_CLEAR_WIDTH_M: f64 = 0.8;
pub const MIN_DOOR_CLEAR_HEIGHT_M: f64 = 1.9;
pub const MIN_DOOR_SWING_RADIUS_M: f64 = 1.25;
pub const DEFAULT_ESCAPE_CORRIDOR_WIDTH_M: f64 = 0.9;
pub const DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M: f64 = 1.50;
pub const DEFAULT_WINDOW_SILL_Y_M: f64 = 0.95;
pub const DOOR_TRIM_MARGIN_M: f64 = 0.15;
pub const WINDOW_CASING_MARGIN_M: f64 = 0.10;
pub const MIN_CORNER_SPAN_M: f64 = 0.75;
pub const EXPECTED_LEGACY_BUILDING_COUNT: usize = 393;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum RoomKitError {
    #[error("numeric floor count ({count}) cannot masquerade as measured floor elevations")]
    NumericFloorCountMasquerade { count: u32 },
    #[error("missing floor schedule")]
    MissingFloorSchedule,
    #[error("duplicate floor id {floor_id}")]
    DuplicateFloorId { floor_id: i32 },
    #[error("non-finite elevation on floor {floor_id}")]
    NonFiniteFloorElevation { floor_id: i32 },
    #[error("invalid ceiling height on floor {floor_id}")]
    InvalidCeilingHeight { floor_id: i32 },
    #[error("part graph contains no rooms")]
    MissingRooms,
    #[error("duplicate room id {room_id}")]
    DuplicateRoomId { room_id: String },
    #[error("room {room_id} references unknown floor {floor_id}")]
    UnknownRoomFloor { room_id: String, floor_id: i32 },
    #[error("room {room_id} polygon is degenerate or has fewer than 3 vertices")]
    DegenerateRoomPolygon { room_id: String },
    #[error("building has zero entrance doors")]
    ZeroDoors,
    #[error("opening {opening_id} references unknown floor {floor_id}")]
    UnknownOpeningFloor { opening_id: String, floor_id: i32 },
    #[error("opening {opening_id} references unknown room {room_id}")]
    UnknownOpeningRoom { opening_id: String, room_id: String },
    #[error("glass pane intersects passage at door {opening_id}")]
    GlassInPassage { opening_id: String },
    #[error("door {opening_id} passage not cut ({clear_samples}/{total_samples})")]
    DoorNotCut {
        opening_id: String,
        clear_samples: u32,
        total_samples: u32,
    },
    #[error("door {opening_id} aperture below minimum clearance")]
    DoorClearanceTooSmall { opening_id: String },
    #[error("window {opening_id} is sealed without declared infill")]
    WindowSealed { opening_id: String },
    #[error("stair {stair_id} connects invalid floor or same floor")]
    InvalidStair { stair_id: String },
    #[error("unreachable rooms from entrance doors: {rooms}")]
    DisconnectedRooms { rooms: String },
    #[error("non-enterable building {legacy_id} ({stratum}) cannot be signed as interior")]
    NonEnterableInteriorSignRejected { legacy_id: String, stratum: String },
    #[error("duplicate legacy building id {legacy_id}")]
    DuplicateLegacyId { legacy_id: String },
    #[error("legacy census count mismatch: expected {expected}, got {actual}")]
    LegacyCountMismatch { expected: usize, actual: usize },
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Vec2 {
    pub x: f64,
    pub z: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FloorSlab {
    pub floor_id: i32,
    pub elevation_m: f64,
    pub ceiling_m: f64,
    pub thickness_m: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum FloorSpec {
    Measured(Vec<FloorSlab>),
    /// Explicitly represents a bare numeric floor count (e.g. `floors: 2`)
    /// which carries no measured elevation and MUST be rejected.
    NumericCountOnly(u32),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub enum OpeningKind {
    Door,
    Window,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub enum WindowInfill {
    Open,
    Glass,
    Shutter,
    Louver,
    Bars,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Opening {
    pub id: String,
    pub kind: OpeningKind,
    pub floor_id: i32,
    pub room_a: String,
    pub room_b: Option<String>,
    pub is_entrance: bool,
    pub center: Vec2,
    pub width_m: f64,
    pub height_m: f64,
    pub clear_samples: u32,
    pub total_samples: u32,
    pub infill: Option<WindowInfill>,
    pub has_glass_pane: bool,
    pub swing_inward: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StairLink {
    pub id: String,
    pub from_floor_id: i32,
    pub to_floor_id: i32,
    pub from_room_id: String,
    pub to_room_id: String,
    pub landing_from: Vec2,
    pub landing_to: Vec2,
    pub width_m: f64,
    pub rise_m: f64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub enum ClearanceKind {
    EscapeCorridor,
    DoorSwingSweep,
    WorkSurface,
    Obstacle,
    WindowLightCone,
    HearthApron,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ClearanceBox {
    pub id: String,
    pub floor_id: i32,
    pub room_id: String,
    pub kind: ClearanceKind,
    pub min_x: f64,
    pub max_x: f64,
    pub min_z: f64,
    pub max_z: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoomPolygon {
    pub room_id: String,
    pub floor_id: i32,
    pub kind: String,
    pub vertices: Vec<Vec2>,
    pub work_surfaces: Vec<ClearanceBox>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PartGraph {
    pub floors: FloorSpec,
    pub rooms: Vec<RoomPolygon>,
    pub openings: Vec<Opening>,
    pub stairs: Vec<StairLink>,
    pub obstacles: Vec<ClearanceBox>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SupportSurface {
    pub room_id: String,
    pub floor_id: i32,
    pub elevation_m: f64,
    pub area_m2: f64,
    pub min_x: f64,
    pub max_x: f64,
    pub min_z: f64,
    pub max_z: f64,
    pub vertex_count: usize,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ModuleSlot {
    pub slot_id: String,
    pub kind: String,
    pub floor_id: i32,
    pub room_id: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ApproachVector {
    pub opening_id: String,
    pub floor_id: i32,
    pub room_id: String,
    pub entry_point: Vec2,
    pub clear_width_m: f64,
    pub clear_height_m: f64,
}

/// Uninterrupted wall sub-span extracted from a room polygon edge for flush wall-hugging placement.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WallSpan {
    pub span_id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub edge_index: usize,
    pub edge_start: Vec2,
    pub edge_end: Vec2,
    pub tangent: Vec2,
    pub inward_normal: Vec2,
    pub s_start_m: f64,
    pub s_end_m: f64,
    pub length_m: f64,
    pub is_exterior: bool,
    pub has_window_overlap: bool,
    pub window_sill_y_m: Option<f64>,
}

impl WallSpan {
    /// World XZ point at distance `s` along the host edge and `inward_offset` along `inward_normal`.
    pub fn point_at(&self, s: f64, inward_offset: f64) -> Vec2 {
        Vec2 {
            x: self.edge_start.x + self.tangent.x * s + self.inward_normal.x * inward_offset,
            z: self.edge_start.z + self.tangent.z * s + self.inward_normal.z * inward_offset,
        }
    }

    /// Canonical yaw (radians) aligning local `+Z` (furniture front) with `inward_normal`.
    pub fn inward_yaw_rad(&self) -> f64 {
        self.inward_normal.x.atan2(self.inward_normal.z)
    }
}

/// Convex room corner candidate for priority hearth, bed headboard, or micro-clutter placement.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CornerSlot {
    pub corner_id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub vertex_index: usize,
    pub vertex: Vec2,
    pub prev_edge_index: usize,
    pub next_edge_index: usize,
    pub prev_inward_normal: Vec2,
    pub next_inward_normal: Vec2,
    pub inward_bisector: Vec2,
    pub interior_angle_deg: f64,
    pub prev_clear_span_m: f64,
    pub next_clear_span_m: f64,
    pub dist_from_entrance_m: f64,
    pub is_exterior_corner: bool,
    pub is_deep_corner: bool,
    pub is_entry_corner: bool,
}

/// Height-gated window daylight cone extending inward from a window opening.
/// Assets taller than `sill_y_m` are rejected; low assets (`<= sill_y_m`) are permitted.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WindowLightCone {
    pub id: String,
    pub opening_id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub center: Vec2,
    pub inward_normal: Vec2,
    pub tangent: Vec2,
    pub width_m: f64,
    pub depth_m: f64,
    pub sill_y_m: f64,
    pub min_x: f64,
    pub max_x: f64,
    pub min_z: f64,
    pub max_z: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoomKit {
    pub floors: Vec<FloorSlab>,
    pub openings: Vec<Opening>,
    pub clearance: Vec<ClearanceBox>,
    pub support: Vec<SupportSurface>,
    pub slots: Vec<ModuleSlot>,
    pub approaches: Vec<ApproachVector>,
    pub revision: u64,
    pub room_connectivity: BTreeMap<String, Vec<String>>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub enum BuildingStratum {
    Enterable,
    Shell,
    Ruin,
    Replaced,
    Missing,
}

impl BuildingStratum {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Enterable => "enterable",
            Self::Shell => "shell",
            Self::Ruin => "ruin",
            Self::Replaced => "replaced",
            Self::Missing => "missing",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyBuildingConclusion {
    pub legacy_id: String,
    pub canonical_id: String,
    pub pack_id: String,
    pub stratum: BuildingStratum,
    pub signed_interior: bool,
    pub reason: String,
}

pub fn polygon_area(vertices: &[Vec2]) -> f64 {
    if vertices.len() < 3 {
        return 0.0;
    }
    let mut sum = 0.0;
    for i in 0..vertices.len() {
        let a = vertices[i];
        let b = vertices[(i + 1) % vertices.len()];
        sum += a.x * b.z - b.x * a.z;
    }
    sum.abs() * 0.5
}

pub fn point_in_polygon(px: f64, pz: f64, vertices: &[Vec2]) -> bool {
    if vertices.len() < 3 {
        return false;
    }
    let mut inside = false;
    let mut j = vertices.len() - 1;
    for i in 0..vertices.len() {
        let xi = vertices[i].x;
        let zi = vertices[i].z;
        let xj = vertices[j].x;
        let zj = vertices[j].z;

        let dx = xj - xi;
        let dz = zj - zi;
        let cross = ((px - xi) * dz - (pz - zi) * dx).abs();
        if cross <= 1e-6 {
            let min_x = xi.min(xj) - 1e-6;
            let max_x = xi.max(xj) + 1e-6;
            let min_z = zi.min(zj) - 1e-6;
            let max_z = zi.max(zj) + 1e-6;
            if px >= min_x && px <= max_x && pz >= min_z && pz <= max_z {
                return true;
            }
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

pub fn polygon_bounds(vertices: &[Vec2]) -> Option<(f64, f64, f64, f64)> {
    let first = vertices.first()?;
    let mut min_x = first.x;
    let mut max_x = first.x;
    let mut min_z = first.z;
    let mut max_z = first.z;
    for v in vertices.iter().skip(1) {
        if v.x < min_x {
            min_x = v.x;
        }
        if v.x > max_x {
            max_x = v.x;
        }
        if v.z < min_z {
            min_z = v.z;
        }
        if v.z > max_z {
            max_z = v.z;
        }
    }
    Some((min_x, max_x, min_z, max_z))
}

fn fnv1a_step(mut hash: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        hash ^= u64::from(b);
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

fn compute_revision(
    floors: &[FloorSlab],
    openings: &[Opening],
    clearance: &[ClearanceBox],
    support: &[SupportSurface],
    slots: &[ModuleSlot],
) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for f in floors {
        h = fnv1a_step(h, &f.floor_id.to_le_bytes());
        h = fnv1a_step(h, &((f.elevation_m * 1000.0).round() as i64).to_le_bytes());
    }
    for o in openings {
        h = fnv1a_step(h, o.id.as_bytes());
        h = fnv1a_step(h, &o.floor_id.to_le_bytes());
    }
    for c in clearance {
        h = fnv1a_step(h, c.id.as_bytes());
    }
    for s in support {
        h = fnv1a_step(h, s.room_id.as_bytes());
    }
    for sl in slots {
        h = fnv1a_step(h, sl.slot_id.as_bytes());
    }
    h
}

/// Core 311A survey entry point:
/// `survey(part_graph) -> Result<RoomKit, RoomKitError>`
pub fn survey(part_graph: &PartGraph) -> Result<RoomKit, RoomKitError> {
    let raw_floors = match &part_graph.floors {
        FloorSpec::NumericCountOnly(count) => {
            return Err(RoomKitError::NumericFloorCountMasquerade { count: *count });
        }
        FloorSpec::Measured(list) => list,
    };
    if raw_floors.is_empty() {
        return Err(RoomKitError::MissingFloorSchedule);
    }

    let mut floor_map: BTreeMap<i32, FloorSlab> = BTreeMap::new();
    for f in raw_floors {
        if !f.elevation_m.is_finite() {
            return Err(RoomKitError::NonFiniteFloorElevation {
                floor_id: f.floor_id,
            });
        }
        if !f.ceiling_m.is_finite() || f.ceiling_m <= 0.0 {
            return Err(RoomKitError::InvalidCeilingHeight {
                floor_id: f.floor_id,
            });
        }
        if floor_map.contains_key(&f.floor_id) {
            return Err(RoomKitError::DuplicateFloorId {
                floor_id: f.floor_id,
            });
        }
        floor_map.insert(f.floor_id, f.clone());
    }
    let floors: Vec<FloorSlab> = floor_map.values().cloned().collect();

    if part_graph.rooms.is_empty() {
        return Err(RoomKitError::MissingRooms);
    }
    let mut room_map: BTreeMap<String, RoomPolygon> = BTreeMap::new();
    let mut support: Vec<SupportSurface> = Vec::new();
    for room in &part_graph.rooms {
        if room_map.contains_key(&room.room_id) {
            return Err(RoomKitError::DuplicateRoomId {
                room_id: room.room_id.clone(),
            });
        }
        let floor = floor_map
            .get(&room.floor_id)
            .ok_or_else(|| RoomKitError::UnknownRoomFloor {
                room_id: room.room_id.clone(),
                floor_id: room.floor_id,
            })?;
        let area = polygon_area(&room.vertices);
        let bounds = polygon_bounds(&room.vertices).ok_or_else(|| {
            RoomKitError::DegenerateRoomPolygon {
                room_id: room.room_id.clone(),
            }
        })?;
        if room.vertices.len() < 3 || area <= 1e-4 {
            return Err(RoomKitError::DegenerateRoomPolygon {
                room_id: room.room_id.clone(),
            });
        }
        room_map.insert(room.room_id.clone(), room.clone());
        support.push(SupportSurface {
            room_id: room.room_id.clone(),
            floor_id: room.floor_id,
            elevation_m: floor.elevation_m,
            area_m2: (area * 10000.0).round() / 10000.0,
            min_x: bounds.0,
            max_x: bounds.1,
            min_z: bounds.2,
            max_z: bounds.3,
            vertex_count: room.vertices.len(),
        });
    }
    support.sort_by(|a, b| a.floor_id.cmp(&b.floor_id).then_with(|| a.room_id.cmp(&b.room_id)));

    // Validate openings and aperture rules
    let mut openings = part_graph.openings.clone();
    openings.sort_by(|a, b| a.floor_id.cmp(&b.floor_id).then_with(|| a.id.cmp(&b.id)));
    let mut entrance_doors: Vec<Opening> = Vec::new();

    for o in &openings {
        if !floor_map.contains_key(&o.floor_id) {
            return Err(RoomKitError::UnknownOpeningFloor {
                opening_id: o.id.clone(),
                floor_id: o.floor_id,
            });
        }
        if !room_map.contains_key(&o.room_a) {
            return Err(RoomKitError::UnknownOpeningRoom {
                opening_id: o.id.clone(),
                room_id: o.room_a.clone(),
            });
        }
        if let Some(ref rb) = o.room_b {
            if !room_map.contains_key(rb) {
                return Err(RoomKitError::UnknownOpeningRoom {
                    opening_id: o.id.clone(),
                    room_id: rb.clone(),
                });
            }
        }
        match o.kind {
            OpeningKind::Door => {
                if o.has_glass_pane {
                    return Err(RoomKitError::GlassInPassage {
                        opening_id: o.id.clone(),
                    });
                }
                if o.total_samples > 0 && o.clear_samples < o.total_samples {
                    return Err(RoomKitError::DoorNotCut {
                        opening_id: o.id.clone(),
                        clear_samples: o.clear_samples,
                        total_samples: o.total_samples,
                    });
                }
                if o.width_m < MIN_DOOR_CLEAR_WIDTH_M || o.height_m < MIN_DOOR_CLEAR_HEIGHT_M {
                    return Err(RoomKitError::DoorClearanceTooSmall {
                        opening_id: o.id.clone(),
                    });
                }
                if o.is_entrance || o.room_b.is_none() {
                    entrance_doors.push(o.clone());
                }
            }
            OpeningKind::Window => {
                if o.total_samples > 0 && o.clear_samples == 0 && o.infill.is_none() {
                    return Err(RoomKitError::WindowSealed {
                        opening_id: o.id.clone(),
                    });
                }
            }
        }
    }

    if entrance_doors.is_empty() {
        return Err(RoomKitError::ZeroDoors);
    }

    // Check door vs glass-window overlap on same floor
    for d in openings.iter().filter(|o| o.kind == OpeningKind::Door) {
        for w in openings.iter().filter(|o| o.kind == OpeningKind::Window) {
            if d.floor_id != w.floor_id {
                continue;
            }
            let dist = ((d.center.x - w.center.x).powi(2) + (d.center.z - w.center.z).powi(2)).sqrt();
            let glass_like = matches!(w.infill, None | Some(WindowInfill::Glass));
            if glass_like && dist < (d.width_m + w.width_m) * 0.45 {
                return Err(RoomKitError::GlassInPassage {
                    opening_id: d.id.clone(),
                });
            }
        }
    }

    // Build room connectivity graph (doors + stairs)
    let mut adj: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    for rid in room_map.keys() {
        adj.insert(rid.clone(), BTreeSet::new());
    }
    for o in &openings {
        if o.kind == OpeningKind::Door {
            if let Some(ref rb) = o.room_b {
                if let Some(set_a) = adj.get_mut(&o.room_a) {
                    set_a.insert(rb.clone());
                }
                if let Some(set_b) = adj.get_mut(rb) {
                    set_b.insert(o.room_a.clone());
                }
            }
        }
    }
    for st in &part_graph.stairs {
        if st.from_floor_id == st.to_floor_id
            || !floor_map.contains_key(&st.from_floor_id)
            || !floor_map.contains_key(&st.to_floor_id)
            || !room_map.contains_key(&st.from_room_id)
            || !room_map.contains_key(&st.to_room_id)
        {
            return Err(RoomKitError::InvalidStair {
                stair_id: st.id.clone(),
            });
        }
        if let Some(set_a) = adj.get_mut(&st.from_room_id) {
            set_a.insert(st.to_room_id.clone());
        }
        if let Some(set_b) = adj.get_mut(&st.to_room_id) {
            set_b.insert(st.from_room_id.clone());
        }
    }

    // BFS reachability from entrance doors
    let mut visited: BTreeSet<String> = BTreeSet::new();
    let mut queue: VecDeque<String> = VecDeque::new();
    for d in &entrance_doors {
        if visited.insert(d.room_a.clone()) {
            queue.push_back(d.room_a.clone());
        }
    }
    while let Some(cur) = queue.pop_front() {
        if let Some(neighbors) = adj.get(&cur) {
            for next in neighbors {
                if visited.insert(next.clone()) {
                    queue.push_back(next.clone());
                }
            }
        }
    }
    let unreachable: Vec<String> = room_map
        .keys()
        .filter(|rid| !visited.contains(*rid))
        .cloned()
        .collect();
    if !unreachable.is_empty() {
        return Err(RoomKitError::DisconnectedRooms {
            rooms: unreachable.join(","),
        });
    }

    // Build clearance zones: door swing sweeps (>= 1.25m), window light cones, escape corridors, work surfaces, obstacles
    let mut clearance: Vec<ClearanceBox> = Vec::new();
    for o in &openings {
        if o.kind == OpeningKind::Door {
            let r = MIN_DOOR_SWING_RADIUS_M.max(o.width_m * 0.95);
            clearance.push(ClearanceBox {
                id: format!("swing:{}", o.id),
                floor_id: o.floor_id,
                room_id: o.room_a.clone(),
                kind: ClearanceKind::DoorSwingSweep,
                min_x: o.center.x - r,
                max_x: o.center.x + r,
                min_z: o.center.z - r,
                max_z: o.center.z + r,
            });
            if let Some(ref rb) = o.room_b {
                clearance.push(ClearanceBox {
                    id: format!("swing:{}:b", o.id),
                    floor_id: o.floor_id,
                    room_id: rb.clone(),
                    kind: ClearanceKind::DoorSwingSweep,
                    min_x: o.center.x - r,
                    max_x: o.center.x + r,
                    min_z: o.center.z - r,
                    max_z: o.center.z + r,
                });
            }
        }
    }
    for room in room_map.values() {
        for cone in extract_window_light_cones(
            room,
            &openings,
            DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
            DEFAULT_WINDOW_SILL_Y_M,
        ) {
            clearance.push(ClearanceBox {
                id: cone.id,
                floor_id: cone.floor_id,
                room_id: cone.room_id,
                kind: ClearanceKind::WindowLightCone,
                min_x: cone.min_x,
                max_x: cone.max_x,
                min_z: cone.min_z,
                max_z: cone.max_z,
            });
        }
    }
    let half_escape = DEFAULT_ESCAPE_CORRIDOR_WIDTH_M * 0.5;
    for sup in &support {
        let cx = (sup.min_x + sup.max_x) * 0.5;
        let cz = (sup.min_z + sup.max_z) * 0.5;
        let mut portal_idx = 0usize;
        for o in &openings {
            if o.kind == OpeningKind::Door
                && (o.room_a == sup.room_id || o.room_b.as_deref() == Some(sup.room_id.as_str()))
            {
                clearance.push(ClearanceBox {
                    id: format!("escape:{}:{}", sup.room_id, portal_idx),
                    floor_id: sup.floor_id,
                    room_id: sup.room_id.clone(),
                    kind: ClearanceKind::EscapeCorridor,
                    min_x: o.center.x.min(cx) - half_escape,
                    max_x: o.center.x.max(cx) + half_escape,
                    min_z: o.center.z.min(cz) - half_escape,
                    max_z: o.center.z.max(cz) + half_escape,
                });
                portal_idx += 1;
            }
        }
        for st in &part_graph.stairs {
            if st.from_room_id == sup.room_id {
                clearance.push(ClearanceBox {
                    id: format!("escape:{}:{}", sup.room_id, portal_idx),
                    floor_id: sup.floor_id,
                    room_id: sup.room_id.clone(),
                    kind: ClearanceKind::EscapeCorridor,
                    min_x: st.landing_from.x.min(cx) - half_escape,
                    max_x: st.landing_from.x.max(cx) + half_escape,
                    min_z: st.landing_from.z.min(cz) - half_escape,
                    max_z: st.landing_from.z.max(cz) + half_escape,
                });
                portal_idx += 1;
            }
            if st.to_room_id == sup.room_id {
                clearance.push(ClearanceBox {
                    id: format!("escape:{}:{}", sup.room_id, portal_idx),
                    floor_id: sup.floor_id,
                    room_id: sup.room_id.clone(),
                    kind: ClearanceKind::EscapeCorridor,
                    min_x: st.landing_to.x.min(cx) - half_escape,
                    max_x: st.landing_to.x.max(cx) + half_escape,
                    min_z: st.landing_to.z.min(cz) - half_escape,
                    max_z: st.landing_to.z.max(cz) + half_escape,
                });
                portal_idx += 1;
            }
        }
        if let Some(room) = room_map.get(&sup.room_id) {
            for ws in &room.work_surfaces {
                clearance.push(ClearanceBox {
                    id: format!("work:{}:{}", sup.room_id, ws.id),
                    floor_id: sup.floor_id,
                    room_id: sup.room_id.clone(),
                    kind: ClearanceKind::WorkSurface,
                    min_x: ws.min_x,
                    max_x: ws.max_x,
                    min_z: ws.min_z,
                    max_z: ws.max_z,
                });
            }
        }
    }
    for obs in &part_graph.obstacles {
        clearance.push(ClearanceBox {
            id: format!("obstacle:{}", obs.id),
            floor_id: obs.floor_id,
            room_id: obs.room_id.clone(),
            kind: ClearanceKind::Obstacle,
            min_x: obs.min_x,
            max_x: obs.max_x,
            min_z: obs.min_z,
            max_z: obs.max_z,
        });
    }
    clearance.sort_by(|a, b| a.floor_id.cmp(&b.floor_id).then_with(|| a.id.cmp(&b.id)));

    let mut slots: Vec<ModuleSlot> = Vec::new();
    for o in &openings {
        slots.push(ModuleSlot {
            slot_id: format!("slot:{}", o.id),
            kind: match o.kind {
                OpeningKind::Door => "door".to_string(),
                OpeningKind::Window => "window".to_string(),
            },
            floor_id: o.floor_id,
            room_id: o.room_a.clone(),
        });
    }
    for st in &part_graph.stairs {
        slots.push(ModuleSlot {
            slot_id: format!("slot:{}", st.id),
            kind: "stair".to_string(),
            floor_id: st.from_floor_id,
            room_id: st.from_room_id.clone(),
        });
    }
    slots.sort_by(|a, b| a.slot_id.cmp(&b.slot_id));

    let approaches: Vec<ApproachVector> = entrance_doors
        .iter()
        .map(|d| ApproachVector {
            opening_id: d.id.clone(),
            floor_id: d.floor_id,
            room_id: d.room_a.clone(),
            entry_point: d.center,
            clear_width_m: d.width_m,
            clear_height_m: d.height_m,
        })
        .collect();

    let revision = compute_revision(&floors, &openings, &clearance, &support, &slots);
    let room_connectivity: BTreeMap<String, Vec<String>> = adj
        .into_iter()
        .map(|(k, v)| (k, v.into_iter().collect()))
        .collect();

    Ok(RoomKit {
        floors,
        openings,
        clearance,
        support,
        slots,
        approaches,
        revision,
        room_connectivity,
    })
}

/// Hard invariant: only `BuildingStratum::Enterable` buildings may be signed as interiors.
pub fn sign_interior_if_enterable(
    conclusion: &LegacyBuildingConclusion,
) -> Result<bool, RoomKitError> {
    if conclusion.stratum != BuildingStratum::Enterable {
        return Err(RoomKitError::NonEnterableInteriorSignRejected {
            legacy_id: conclusion.legacy_id.clone(),
            stratum: conclusion.stratum.as_str().to_string(),
        });
    }
    Ok(true)
}

/// Validates a full legacy building census (e.g. 393 buildings):
/// - Exact count match
/// - Unique legacy IDs
/// - Zero non-enterable buildings signed as interiors
pub fn validate_legacy_census(
    conclusions: &[LegacyBuildingConclusion],
    expected_count: usize,
) -> Result<BTreeMap<BuildingStratum, usize>, RoomKitError> {
    if conclusions.len() != expected_count {
        return Err(RoomKitError::LegacyCountMismatch {
            expected: expected_count,
            actual: conclusions.len(),
        });
    }
    let mut seen: BTreeSet<String> = BTreeSet::new();
    let mut counts: BTreeMap<BuildingStratum, usize> = BTreeMap::new();
    for stratum in [
        BuildingStratum::Enterable,
        BuildingStratum::Shell,
        BuildingStratum::Ruin,
        BuildingStratum::Replaced,
        BuildingStratum::Missing,
    ] {
        counts.insert(stratum, 0);
    }

    for rec in conclusions {
        if !seen.insert(rec.legacy_id.clone()) {
            return Err(RoomKitError::DuplicateLegacyId {
                legacy_id: rec.legacy_id.clone(),
            });
        }
        if rec.signed_interior && rec.stratum != BuildingStratum::Enterable {
            return Err(RoomKitError::NonEnterableInteriorSignRejected {
                legacy_id: rec.legacy_id.clone(),
                stratum: rec.stratum.as_str().to_string(),
            });
        }
        if let Some(entry) = counts.get_mut(&rec.stratum) {
            *entry += 1;
        }
    }
    Ok(counts)
}

/// Signed shoelace area of a 2D XZ polygon.
/// Viewed from `+Y` looking down (`+X` right, `+Z` down), CCW polygons have negative signed area.
pub fn polygon_signed_area(vertices: &[Vec2]) -> f64 {
    if vertices.len() < 3 {
        return 0.0;
    }
    let mut sum = 0.0;
    for i in 0..vertices.len() {
        let a = vertices[i];
        let b = vertices[(i + 1) % vertices.len()];
        sum += a.x * b.z - b.x * a.z;
    }
    sum * 0.5
}

/// Returns vertices ordered CCW when viewed from `+Y` (so `n_in = (t.z, -t.x)` points inward).
pub fn ensure_ccw_vertices(vertices: &[Vec2]) -> Vec<Vec2> {
    let mut out = vertices.to_vec();
    if polygon_signed_area(&out) > 0.0 {
        out.reverse();
    }
    out
}

fn edge_tangent_and_inward_normal(a: Vec2, b: Vec2, poly: &[Vec2]) -> Option<(Vec2, Vec2, f64)> {
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    let len = (dx * dx + dz * dz).sqrt();
    if len <= 1e-6 || !len.is_finite() {
        return None;
    }
    let t = Vec2 {
        x: dx / len,
        z: dz / len,
    };
    let mut n = Vec2 { x: t.z, z: -t.x };
    let mid = Vec2 {
        x: (a.x + b.x) * 0.5,
        z: (a.z + b.z) * 0.5,
    };
    let probe_in = point_in_polygon(mid.x + n.x * 0.05, mid.z + n.z * 0.05, poly);
    if !probe_in {
        let flipped = Vec2 { x: -n.x, z: -n.z };
        if point_in_polygon(mid.x + flipped.x * 0.05, mid.z + flipped.z * 0.05, poly) {
            n = flipped;
        }
    }
    Some((t, n, len))
}

fn edge_is_exterior(
    room_id: &str,
    floor_id: i32,
    a: Vec2,
    b: Vec2,
    n_in: Vec2,
    all_rooms: &[RoomPolygon],
) -> bool {
    let mid = Vec2 {
        x: (a.x + b.x) * 0.5,
        z: (a.z + b.z) * 0.5,
    };
    let probe_out = Vec2 {
        x: mid.x - n_in.x * 0.25,
        z: mid.z - n_in.z * 0.25,
    };
    !all_rooms.iter().any(|other| {
        other.floor_id == floor_id
            && other.room_id != room_id
            && point_in_polygon(probe_out.x, probe_out.z, &other.vertices)
    })
}

fn project_point_to_edge(p: Vec2, a: Vec2, t: Vec2, len: f64) -> (f64, f64) {
    let rx = p.x - a.x;
    let rz = p.z - a.z;
    let s = rx * t.x + rz * t.z;
    let s_clamped = s.clamp(0.0, len);
    let px = a.x + t.x * s_clamped;
    let pz = a.z + t.z * s_clamped;
    let dist = ((p.x - px).powi(2) + (p.z - pz).powi(2)).sqrt();
    (s, dist)
}

fn merge_intervals(mut intervals: Vec<(f64, f64)>, max_len: f64) -> Vec<(f64, f64)> {
    intervals.retain(|(a, b)| b > a);
    for (a, b) in &mut intervals {
        *a = a.clamp(0.0, max_len);
        *b = b.clamp(0.0, max_len);
    }
    intervals.retain(|(a, b)| *b - *a > 1e-6);
    intervals.sort_by(|x, y| x.0.total_cmp(&y.0).then_with(|| x.1.total_cmp(&y.1)));
    let mut merged: Vec<(f64, f64)> = Vec::new();
    for (a, b) in intervals {
        if let Some(last) = merged.last_mut() {
            if a <= last.1 + 1e-6 {
                last.1 = last.1.max(b);
                continue;
            }
        }
        merged.push((a, b));
    }
    merged
}

fn subtract_intervals(len: f64, cuts: &[(f64, f64)]) -> Vec<(f64, f64)> {
    let mut out = Vec::new();
    let mut cursor = 0.0;
    for &(c0, c1) in cuts {
        if c0 > cursor + 1e-5 {
            out.push((cursor, c0));
        }
        if c1 > cursor {
            cursor = c1;
        }
    }
    if len > cursor + 1e-5 {
        out.push((cursor, len));
    }
    out
}

fn opening_touches_room(o: &Opening, room: &RoomPolygon) -> bool {
    o.floor_id == room.floor_id
        && (o.room_a == room.room_id || o.room_b.as_deref() == Some(room.room_id.as_str()))
}

/// Extract uninterrupted solid wall sub-spans (split around doors + windows) and
/// tagged under-window sub-spans for a room polygon.
pub fn extract_wall_spans(
    room: &RoomPolygon,
    all_rooms: &[RoomPolygon],
    openings: &[Opening],
) -> Vec<WallSpan> {
    let verts = ensure_ccw_vertices(&room.vertices);
    if verts.len() < 3 {
        return Vec::new();
    }
    let room_openings: Vec<&Opening> = openings
        .iter()
        .filter(|o| opening_touches_room(o, room))
        .collect();

    let mut spans = Vec::new();
    for i in 0..verts.len() {
        let a = verts[i];
        let b = verts[(i + 1) % verts.len()];
        let Some((t, n_in, len)) = edge_tangent_and_inward_normal(a, b, &verts) else {
            continue;
        };
        let is_ext = edge_is_exterior(&room.room_id, room.floor_id, a, b, n_in, all_rooms);

        let mut door_cuts = Vec::new();
        let mut window_cuts = Vec::new();
        for o in &room_openings {
            let (s, dist) = project_point_to_edge(o.center, a, t, len);
            if dist <= 0.45 && s >= -0.25 && s <= len + 0.25 {
                let half = o.width_m * 0.5;
                match o.kind {
                    OpeningKind::Door => {
                        door_cuts.push((s - half - DOOR_TRIM_MARGIN_M, s + half + DOOR_TRIM_MARGIN_M));
                    }
                    OpeningKind::Window => {
                        window_cuts.push((
                            s - half - WINDOW_CASING_MARGIN_M,
                            s + half + WINDOW_CASING_MARGIN_M,
                        ));
                    }
                }
            }
        }

        let mut all_cuts = door_cuts.clone();
        all_cuts.extend(window_cuts.iter().copied());
        let merged_all = merge_intervals(all_cuts, len);
        let solid_segs = subtract_intervals(len, &merged_all);

        let mut sub_idx = 0usize;
        for (s0, s1) in solid_segs {
            let seg_len = s1 - s0;
            if seg_len < 0.20 {
                continue;
            }
            spans.push(WallSpan {
                span_id: format!("{}:e{}:s{}", room.room_id, i, sub_idx),
                room_id: room.room_id.clone(),
                floor_id: room.floor_id,
                edge_index: i,
                edge_start: a,
                edge_end: b,
                tangent: t,
                inward_normal: n_in,
                s_start_m: s0,
                s_end_m: s1,
                length_m: seg_len,
                is_exterior: is_ext,
                has_window_overlap: false,
                window_sill_y_m: None,
            });
            sub_idx += 1;
        }

        let merged_doors = merge_intervals(door_cuts, len);
        let merged_windows = merge_intervals(window_cuts, len);
        for (w0, w1) in merged_windows {
            // Clip window segment against any overlapping door cut
            let mut clipped = vec![(w0, w1)];
            for &(d0, d1) in &merged_doors {
                let mut next = Vec::new();
                for (c0, c1) in clipped {
                    if d1 <= c0 || d0 >= c1 {
                        next.push((c0, c1));
                    } else {
                        if d0 > c0 + 1e-5 {
                            next.push((c0, d0));
                        }
                        if d1 < c1 - 1e-5 {
                            next.push((d1, c1));
                        }
                    }
                }
                clipped = next;
            }
            for (c0, c1) in clipped {
                let seg_len = c1 - c0;
                if seg_len < 0.25 {
                    continue;
                }
                spans.push(WallSpan {
                    span_id: format!("{}:e{}:w{}", room.room_id, i, sub_idx),
                    room_id: room.room_id.clone(),
                    floor_id: room.floor_id,
                    edge_index: i,
                    edge_start: a,
                    edge_end: b,
                    tangent: t,
                    inward_normal: n_in,
                    s_start_m: c0,
                    s_end_m: c1,
                    length_m: seg_len,
                    is_exterior: is_ext,
                    has_window_overlap: true,
                    window_sill_y_m: Some(DEFAULT_WINDOW_SILL_Y_M),
                });
                sub_idx += 1;
            }
        }
    }
    spans
}

/// Extract wall sub-spans split ONLY around doors (allowing low furniture `<= sill_y_m`
/// to span continuously across and beneath windows).
pub fn extract_door_free_wall_spans(
    room: &RoomPolygon,
    all_rooms: &[RoomPolygon],
    openings: &[Opening],
) -> Vec<WallSpan> {
    let verts = ensure_ccw_vertices(&room.vertices);
    if verts.len() < 3 {
        return Vec::new();
    }
    let room_openings: Vec<&Opening> = openings
        .iter()
        .filter(|o| opening_touches_room(o, room))
        .collect();

    let mut spans = Vec::new();
    for i in 0..verts.len() {
        let a = verts[i];
        let b = verts[(i + 1) % verts.len()];
        let Some((t, n_in, len)) = edge_tangent_and_inward_normal(a, b, &verts) else {
            continue;
        };
        let is_ext = edge_is_exterior(&room.room_id, room.floor_id, a, b, n_in, all_rooms);

        let mut door_cuts = Vec::new();
        let mut window_ranges = Vec::new();
        for o in &room_openings {
            let (s, dist) = project_point_to_edge(o.center, a, t, len);
            if dist <= 0.45 && s >= -0.25 && s <= len + 0.25 {
                let half = o.width_m * 0.5;
                match o.kind {
                    OpeningKind::Door => {
                        door_cuts.push((s - half - DOOR_TRIM_MARGIN_M, s + half + DOOR_TRIM_MARGIN_M));
                    }
                    OpeningKind::Window => {
                        window_ranges.push((
                            (s - half - WINDOW_CASING_MARGIN_M).clamp(0.0, len),
                            (s + half + WINDOW_CASING_MARGIN_M).clamp(0.0, len),
                        ));
                    }
                }
            }
        }

        let merged_doors = merge_intervals(door_cuts, len);
        let segs = subtract_intervals(len, &merged_doors);
        for (sub_idx, (s0, s1)) in segs.into_iter().enumerate() {
            let seg_len = s1 - s0;
            if seg_len < 0.25 {
                continue;
            }
            let overlaps_win = window_ranges.iter().any(|&(w0, w1)| w0 < s1 && w1 > s0);
            spans.push(WallSpan {
                span_id: format!("{}:e{}:df{}", room.room_id, i, sub_idx),
                room_id: room.room_id.clone(),
                floor_id: room.floor_id,
                edge_index: i,
                edge_start: a,
                edge_end: b,
                tangent: t,
                inward_normal: n_in,
                s_start_m: s0,
                s_end_m: s1,
                length_m: seg_len,
                is_exterior: is_ext,
                has_window_overlap: overlaps_win,
                window_sill_y_m: if overlaps_win {
                    Some(DEFAULT_WINDOW_SILL_Y_M)
                } else {
                    None
                },
            });
        }
    }
    spans
}

/// Extract height-gated `WindowLightCone` regions extending inward from every window
/// opening belonging to `room`.
pub fn extract_window_light_cones(
    room: &RoomPolygon,
    openings: &[Opening],
    cone_depth_m: f64,
    default_sill_y_m: f64,
) -> Vec<WindowLightCone> {
    let verts = ensure_ccw_vertices(&room.vertices);
    if verts.len() < 3 {
        return Vec::new();
    }
    let depth = cone_depth_m.max(0.5);
    let mut cones = Vec::new();

    for o in openings {
        if o.kind != OpeningKind::Window || !opening_touches_room(o, room) {
            continue;
        }
        // Find host edge closest to opening center
        let mut best_edge: Option<(Vec2, Vec2, Vec2, f64)> = None;
        let mut best_dist = f64::INFINITY;
        for i in 0..verts.len() {
            let a = verts[i];
            let b = verts[(i + 1) % verts.len()];
            let Some((t, n_in, len)) = edge_tangent_and_inward_normal(a, b, &verts) else {
                continue;
            };
            let (s, dist) = project_point_to_edge(o.center, a, t, len);
            if dist < best_dist {
                best_dist = dist;
                let s_clamped = s.clamp(0.0, len);
                let host_pt = Vec2 {
                    x: a.x + t.x * s_clamped,
                    z: a.z + t.z * s_clamped,
                };
                best_edge = Some((host_pt, t, n_in, len));
            }
        }
        let Some((host_pt, t, n_in, _)) = best_edge else {
            continue;
        };
        let width = o.width_m + 0.20;
        let half_w = width * 0.5;
        let corners = [
            Vec2 {
                x: host_pt.x - t.x * half_w,
                z: host_pt.z - t.z * half_w,
            },
            Vec2 {
                x: host_pt.x + t.x * half_w,
                z: host_pt.z + t.z * half_w,
            },
            Vec2 {
                x: host_pt.x + t.x * half_w + n_in.x * depth,
                z: host_pt.z + t.z * half_w + n_in.z * depth,
            },
            Vec2 {
                x: host_pt.x - t.x * half_w + n_in.x * depth,
                z: host_pt.z - t.z * half_w + n_in.z * depth,
            },
        ];
        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for c in &corners {
            min_x = min_x.min(c.x);
            max_x = max_x.max(c.x);
            min_z = min_z.min(c.z);
            max_z = max_z.max(c.z);
        }
        let center = Vec2 {
            x: host_pt.x + n_in.x * (depth * 0.5),
            z: host_pt.z + n_in.z * (depth * 0.5),
        };
        cones.push(WindowLightCone {
            id: format!("window_cone:{}:{}", room.room_id, o.id),
            opening_id: o.id.clone(),
            room_id: room.room_id.clone(),
            floor_id: room.floor_id,
            center,
            inward_normal: n_in,
            tangent: t,
            width_m: width,
            depth_m: depth,
            sill_y_m: default_sill_y_m,
            min_x,
            max_x,
            min_z,
            max_z,
        });
    }
    cones.sort_by(|a, b| a.id.cmp(&b.id));
    cones
}

/// Extract convex corner slots (`interior_angle in [70, 115] deg`, adjacent clear spans `>= 0.75m`)
/// ranked by distance from primary room entrance (`is_deep_corner` / `is_entry_corner`).
pub fn extract_corner_slots(
    room: &RoomPolygon,
    all_rooms: &[RoomPolygon],
    openings: &[Opening],
) -> Vec<CornerSlot> {
    let verts = ensure_ccw_vertices(&room.vertices);
    let n = verts.len();
    if n < 3 {
        return Vec::new();
    }

    let room_openings: Vec<&Opening> = openings
        .iter()
        .filter(|o| opening_touches_room(o, room))
        .collect();

    // Primary entrance reference point for deep/entry corner ranking
    let entrance_ref = room_openings
        .iter()
        .find(|o| o.kind == OpeningKind::Door && (o.is_entrance || o.room_b.is_none()))
        .or_else(|| room_openings.iter().find(|o| o.kind == OpeningKind::Door))
        .map(|o| o.center)
        .unwrap_or_else(|| {
            let mut sx = 0.0;
            let mut sz = 0.0;
            for v in &verts {
                sx += v.x;
                sz += v.z;
            }
            Vec2 {
                x: sx / (n as f64),
                z: sz / (n as f64),
            }
        });

    // Precompute edge geometry & unobstructed span distances from edge endpoints
    struct EdgeInfo {
        n_in: Vec2,
        len: f64,
        is_ext: bool,
        clear_from_start: f64,
        clear_from_end: f64,
    }
    let mut edges: Vec<Option<EdgeInfo>> = Vec::with_capacity(n);
    for i in 0..n {
        let a = verts[i];
        let b = verts[(i + 1) % n];
        let Some((t, n_in, len)) = edge_tangent_and_inward_normal(a, b, &verts) else {
            edges.push(None);
            continue;
        };
        let is_ext = edge_is_exterior(&room.room_id, room.floor_id, a, b, n_in, all_rooms);
        let mut clear_from_start = len;
        let mut clear_from_end = len;
        for o in &room_openings {
            let (s, dist) = project_point_to_edge(o.center, a, t, len);
            if dist <= 0.45 && s >= -0.25 && s <= len + 0.25 {
                let margin = match o.kind {
                    OpeningKind::Door => DOOR_TRIM_MARGIN_M,
                    OpeningKind::Window => WINDOW_CASING_MARGIN_M,
                };
                let o0 = (s - o.width_m * 0.5 - margin).clamp(0.0, len);
                let o1 = (s + o.width_m * 0.5 + margin).clamp(0.0, len);
                clear_from_start = clear_from_start.min(o0);
                clear_from_end = clear_from_end.min(len - o1);
            }
        }
        edges.push(Some(EdgeInfo {
            n_in,
            len,
            is_ext,
            clear_from_start,
            clear_from_end,
        }));
    }

    let mut slots = Vec::new();
    for i in 0..n {
        let prev_idx = (i + n - 1) % n;
        let next_idx = i;
        let (Some(prev_e), Some(next_e)) = (edges[prev_idx].as_ref(), edges[next_idx].as_ref())
        else {
            continue;
        };
        let v_prev = verts[prev_idx];
        let v_cur = verts[i];
        let v_next = verts[(i + 1) % n];

        let u_prev_len = prev_e.len;
        let u_next_len = next_e.len;
        if u_prev_len <= 1e-6 || u_next_len <= 1e-6 {
            continue;
        }
        let u_prev = Vec2 {
            x: (v_prev.x - v_cur.x) / u_prev_len,
            z: (v_prev.z - v_cur.z) / u_prev_len,
        };
        let u_next = Vec2 {
            x: (v_next.x - v_cur.x) / u_next_len,
            z: (v_next.z - v_cur.z) / u_next_len,
        };
        let dot = (u_prev.x * u_next.x + u_prev.z * u_next.z).clamp(-1.0, 1.0);
        let unsigned_angle_deg = dot.acos().to_degrees();

        // For CCW vertices viewed from +Y (signed_area < 0), convex turns have
        // cross(t_prev, t_next) < 0 while reflex (>180 deg) notches have cross > 0.
        let t_prev = Vec2 {
            x: -u_prev.x,
            z: -u_prev.z,
        };
        let turn_cross = t_prev.x * u_next.z - t_prev.z * u_next.x;
        let angle_deg = if turn_cross > 1e-6 {
            360.0 - unsigned_angle_deg
        } else {
            unsigned_angle_deg
        };

        let bx = prev_e.n_in.x + next_e.n_in.x;
        let bz = prev_e.n_in.z + next_e.n_in.z;
        let b_len = (bx * bx + bz * bz).sqrt();
        if b_len <= 1e-6 {
            continue;
        }
        let bisector = Vec2 {
            x: bx / b_len,
            z: bz / b_len,
        };

        // Convexity & interior angle check: reflex notches (>180 deg) are strictly excluded
        if turn_cross > 1e-6
            || !point_in_polygon(v_cur.x + bisector.x * 0.08, v_cur.z + bisector.z * 0.08, &verts)
        {
            continue;
        }
        if !(70.0..=115.0).contains(&angle_deg) {
            continue;
        }
        if prev_e.clear_from_end < MIN_CORNER_SPAN_M || next_e.clear_from_start < MIN_CORNER_SPAN_M
        {
            continue;
        }

        let dist_ent = ((v_cur.x - entrance_ref.x).powi(2) + (v_cur.z - entrance_ref.z).powi(2))
            .sqrt();
        slots.push(CornerSlot {
            corner_id: format!("{}:c{}", room.room_id, i),
            room_id: room.room_id.clone(),
            floor_id: room.floor_id,
            vertex_index: i,
            vertex: v_cur,
            prev_edge_index: prev_idx,
            next_edge_index: next_idx,
            prev_inward_normal: prev_e.n_in,
            next_inward_normal: next_e.n_in,
            inward_bisector: bisector,
            interior_angle_deg: angle_deg,
            prev_clear_span_m: prev_e.clear_from_end,
            next_clear_span_m: next_e.clear_from_start,
            dist_from_entrance_m: dist_ent,
            is_exterior_corner: prev_e.is_ext || next_e.is_ext,
            is_deep_corner: false,
            is_entry_corner: false,
        });
    }

    if !slots.is_empty() {
        let mut deep_idx = 0usize;
        let mut entry_idx = 0usize;
        for idx in 1..slots.len() {
            if slots[idx].dist_from_entrance_m > slots[deep_idx].dist_from_entrance_m + 1e-6 {
                deep_idx = idx;
            }
            if slots[idx].dist_from_entrance_m < slots[entry_idx].dist_from_entrance_m - 1e-6 {
                entry_idx = idx;
            }
        }
        slots[deep_idx].is_deep_corner = true;
        slots[entry_idx].is_entry_corner = true;
    }

    slots
}
