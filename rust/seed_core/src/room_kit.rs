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
pub const DEFAULT_ESCAPE_CORRIDOR_WIDTH_M: f64 = 0.9;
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

    // Build clearance zones: door swing sweeps, escape corridors, work surfaces, obstacles
    let mut clearance: Vec<ClearanceBox> = Vec::new();
    for o in &openings {
        if o.kind == OpeningKind::Door {
            let r = o.width_m.max(0.6) * 0.55;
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
