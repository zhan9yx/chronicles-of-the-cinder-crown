//! Spatial acoustics and deterministic portal sound propagation (M2 Wave 214B).
//!
//! Computes deterministic shortest-attenuation propagation paths across rooms,
//! open/closed portals, thick walls, multi-story floor slabs, and air/water
//! interfaces.
//!
//! **Hard AI Decoupling Invariant**: [`propagate`] is a 100% pure simulation
//! function with no audio-device or mute state. Muting audio or running
//! headless produces bit-for-bit identical [`Heard`] and `alert_triggered`
//! outputs for AI listeners.

use crate::material::MaterialSpec;
use serde::{Deserialize, Serialize};
use std::cmp::Ordering;
use std::collections::{BTreeMap, BinaryHeap};

/// Default acoustic impedance reflection loss (dB) across an air/water boundary.
pub const DEFAULT_WATERLINE_LOSS_DB: f64 = 18.0;
/// Default vertical transmission loss (dB) per story when crossing floor slabs.
pub const DEFAULT_FLOOR_SLAB_LOSS_DB: f64 = 14.0;
/// Fallback barrier attenuation (dB) when two rooms on the same floor have no
/// connecting portal or wall edge in the graph.
pub const UNCONNECTED_ROOM_LOSS_DB: f64 = 36.0;
/// Reference full-bandwidth low-pass cutoff (Hz) in open air (aligned with `submersion.gd`).
pub const OPEN_AIR_LOWPASS_HZ: f64 = 20_500.0;
/// Maximum low-pass cutoff (Hz) when sound crosses the air/water interface.
pub const WATERLINE_LOWPASS_HZ: f64 = 650.0;
/// Maximum low-pass cutoff (Hz) when both source and listener are underwater.
pub const UNDERWATER_LOWPASS_HZ: f64 = 1_800.0;
/// Minimum low-pass cutoff (Hz) under extreme occlusion.
pub const MIN_LOWPASS_HZ: f64 = 250.0;

/// Physical acoustic propagation medium.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum AcousticMedium {
    Air,
    Water,
}

impl Default for AcousticMedium {
    fn default() -> Self {
        Self::Air
    }
}

/// Three-band spectral sound level in decibels (low / mid / high).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct FreqBands {
    pub low_db: f64,
    pub mid_db: f64,
    pub high_db: f64,
}

impl FreqBands {
    /// Construct a flat spectrum where all three bands share the same dB level.
    pub fn flat(db: f64) -> Self {
        let level = sanitize_finite(db, 0.0);
        Self {
            low_db: level,
            mid_db: level,
            high_db: level,
        }
    }

    /// Arithmetic mean of the three bands in dB.
    pub fn average_db(&self) -> f64 {
        (self.low_db + self.mid_db + self.high_db) / 3.0
    }
}

impl Default for FreqBands {
    fn default() -> Self {
        Self::flat(60.0)
    }
}

/// Emitted sound event in world space.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SoundEvent {
    pub event_id: u64,
    pub source_id: u64,
    pub position: [f64; 3],
    pub room_id: u32,
    pub medium: AcousticMedium,
    pub level_db: f64,
    pub spectrum: FreqBands,
    pub priority: u8,
    pub tick: u64,
}

/// Optional room metadata used for multi-story floor separation and reverb.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct AcousticRoom {
    pub room_id: u32,
    pub floor_index: i32,
    pub reverb_wet_01: f64,
    pub medium: AcousticMedium,
}

impl AcousticRoom {
    pub fn new(room_id: u32, floor_index: i32, reverb_wet_01: f64, medium: AcousticMedium) -> Self {
        Self {
            room_id,
            floor_index,
            reverb_wet_01: sanitize_finite(reverb_wet_01, 0.15).clamp(0.0, 1.0),
            medium,
        }
    }
}

/// Doorway, window, grate, or stairwell opening connecting two acoustic rooms.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AcousticPortal {
    pub portal_id: u32,
    pub room_a: u32,
    pub room_b: u32,
    pub position: [f64; 3],
    pub open_01: f64,
    pub material_loss_db: f64,
    pub area_m2: f64,
}

/// Solid separating wall or floor slab between two acoustic rooms.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AcousticWall {
    pub room_a: u32,
    pub room_b: u32,
    pub thickness_m: f64,
    pub material_loss_db_per_m: f64,
}

/// Spatial room-and-portal connectivity graph for sound propagation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PortalGraph {
    pub rooms: BTreeMap<u32, AcousticRoom>,
    pub portals: Vec<AcousticPortal>,
    pub walls: Vec<AcousticWall>,
    pub floor_slab_loss_db: f64,
    pub waterline_loss_db: f64,
}

impl Default for PortalGraph {
    fn default() -> Self {
        Self::new()
    }
}

impl PortalGraph {
    /// Create an empty portal graph with standard physical defaults.
    pub fn new() -> Self {
        Self {
            rooms: BTreeMap::new(),
            portals: Vec::new(),
            walls: Vec::new(),
            floor_slab_loss_db: DEFAULT_FLOOR_SLAB_LOSS_DB,
            waterline_loss_db: DEFAULT_WATERLINE_LOSS_DB,
        }
    }

    /// Register or replace room metadata.
    pub fn add_room(&mut self, room: AcousticRoom) {
        self.rooms.insert(room.room_id, room);
    }

    /// Add a bidirectional acoustic portal between two rooms.
    pub fn add_portal(&mut self, portal: AcousticPortal) {
        self.portals.push(portal);
    }

    /// Update a portal's openness in `[0.0, 1.0]`. Returns `true` if found.
    pub fn set_portal_open(&mut self, portal_id: u32, open_01: f64) -> bool {
        let clamped = sanitize_finite(open_01, 0.0).clamp(0.0, 1.0);
        for portal in &mut self.portals {
            if portal.portal_id == portal_id {
                portal.open_01 = clamped;
                return true;
            }
        }
        false
    }

    /// Add a bidirectional solid wall or floor slab between two rooms.
    pub fn add_wall(&mut self, wall: AcousticWall) {
        self.walls.push(wall);
    }

    /// Derive wall attenuation per meter (dB/m) from a `MaterialSpec` density.
    pub fn material_loss_db_per_m(spec: &MaterialSpec) -> f64 {
        let density = sanitize_finite(spec.density_kg_m3 as f64, 1500.0).max(50.0);
        // Mass-law approximation: denser solids block substantially more sound per meter.
        // Wood (~650 kg/m^3) ~ 26 dB/m, Stone (~2650 kg/m^3) ~ 48 dB/m, Iron (~7870 kg/m^3) ~ 62 dB/m.
        (16.0 * (density / 100.0).log10() + 13.0).clamp(6.0, 90.0)
    }

    /// Derive wall attenuation per meter (dB/m) from a material sound group and density.
    pub fn material_loss_db_per_m_by_group(sound_group: &str, density_kg_m3: f32) -> f64 {
        let base = match sound_group.to_ascii_lowercase().as_str() {
            "metal" => 60.0,
            "stone" | "ceramic" | "crystal" => 48.0,
            "glass" => 36.0,
            "wood" => 26.0,
            "dirt" | "sand" => 32.0,
            "cloth" | "foliage" | "snow" => 12.0,
            _ => {
                let d = sanitize_finite(density_kg_m3 as f64, 1500.0).max(50.0);
                (16.0 * (d / 100.0).log10() + 13.0).clamp(6.0, 90.0)
            }
        };
        let density_factor = (sanitize_finite(density_kg_m3 as f64, 1500.0) / 1500.0)
            .clamp(0.6, 1.5);
        (base * (0.75 + 0.25 * density_factor)).clamp(6.0, 90.0)
    }
}

/// Sound receiver (player camera or AI agent).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Listener {
    pub listener_id: u64,
    pub position: [f64; 3],
    pub forward: [f64; 3],
    pub right: [f64; 3],
    pub room_id: u32,
    pub medium: AcousticMedium,
    pub is_ai: bool,
    pub hearing_threshold_db: f64,
}

/// Deterministic acoustic reception result for a `(SoundEvent, Listener)` pair.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Heard {
    pub event_id: u64,
    pub listener_id: u64,
    pub perceived_db: f64,
    pub effective_bands: FreqBands,
    pub lowpass_hz: f64,
    pub reverb_wet_01: f64,
    pub occlusion_01: f64,
    pub pan_lr: f64,
    pub intelligibility_01: f64,
    pub path_length_m: f64,
    pub crossed_waterline: bool,
    pub alert_triggered: bool,
}

#[derive(Debug, Clone)]
struct RoomPathState {
    structural_loss_db: f64,
    low_struct_loss_db: f64,
    mid_struct_loss_db: f64,
    high_struct_loss_db: f64,
    path_length_m: f64,
    last_pos: [f64; 3],
    portal_hops: u32,
}

impl RoomPathState {
    fn total_cost_db(&self, medium: AcousticMedium) -> f64 {
        self.structural_loss_db + distance_attenuation_db(self.path_length_m, medium)
    }
}

#[derive(Debug, Clone)]
struct HeapEntry {
    cost_bits: u64,
    cost_db: f64,
    room_id: u32,
    hop_order: u32,
}

impl PartialEq for HeapEntry {
    fn eq(&self, other: &Self) -> bool {
        self.cost_bits == other.cost_bits
            && self.room_id == other.room_id
            && self.hop_order == other.hop_order
    }
}

impl Eq for HeapEntry {}

impl PartialOrd for HeapEntry {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

impl Ord for HeapEntry {
    fn cmp(&self, other: &Self) -> Ordering {
        // Reverse order for min-heap with deterministic tie-breaking by room_id and hop_order.
        other
            .cost_db
            .total_cmp(&self.cost_db)
            .then_with(|| other.room_id.cmp(&self.room_id))
            .then_with(|| other.hop_order.cmp(&self.hop_order))
    }
}

/// Propagate `event` through `graph` to all `listeners` deterministically.
///
/// Pure simulation: independent of any audio hardware, output volume, or mute
/// toggle, guaranteeing identical `Heard` and `alert_triggered` outputs for AI
/// listeners in muted, headless, or audible modes.
pub fn propagate(event: &SoundEvent, graph: &PortalGraph, listeners: &[Listener]) -> Vec<Heard> {
    let best_room_paths = compute_shortest_room_paths(event, graph);
    let mut results = Vec::with_capacity(listeners.len());

    for listener in listeners {
        results.push(evaluate_listener(event, graph, listener, &best_room_paths));
    }

    results
}

fn compute_shortest_room_paths(
    event: &SoundEvent,
    graph: &PortalGraph,
) -> BTreeMap<u32, RoomPathState> {
    let mut best: BTreeMap<u32, RoomPathState> = BTreeMap::new();
    let mut heap: BinaryHeap<HeapEntry> = BinaryHeap::new();

    let start_state = RoomPathState {
        structural_loss_db: 0.0,
        low_struct_loss_db: 0.0,
        mid_struct_loss_db: 0.0,
        high_struct_loss_db: 0.0,
        path_length_m: 0.0,
        last_pos: sanitize_vec3(event.position),
        portal_hops: 0,
    };
    best.insert(event.room_id, start_state);
    heap.push(HeapEntry {
        cost_bits: 0.0_f64.to_bits(),
        cost_db: 0.0,
        room_id: event.room_id,
        hop_order: 0,
    });

    while let Some(top) = heap.pop() {
        let current = match best.get(&top.room_id) {
            Some(state) => state.clone(),
            None => continue,
        };
        let current_cost = current.total_cost_db(event.medium);
        if top.cost_db > current_cost + 1e-9 {
            continue;
        }

        // Traverse bidirectional portals.
        for portal in &graph.portals {
            let next_room = if portal.room_a == top.room_id {
                portal.room_b
            } else if portal.room_b == top.room_id {
                portal.room_a
            } else {
                continue;
            };

            let portal_pos = sanitize_vec3(portal.position);
            let seg_dist = dist3(current.last_pos, portal_pos);
            let open_01 = sanitize_finite(portal.open_01, 0.0).clamp(0.0, 1.0);
            let mat_loss = sanitize_finite(portal.material_loss_db, 20.0).max(0.0);
            let area_m2 = sanitize_finite(portal.area_m2, 2.0).max(0.05);

            let closed_loss = (1.0 - open_01) * mat_loss;
            let aperture_loss = if area_m2 >= 2.0 {
                0.0
            } else {
                (2.0 - area_m2) * 1.5
            };
            let edge_loss = closed_loss + aperture_loss;

            let cand = RoomPathState {
                structural_loss_db: current.structural_loss_db + edge_loss,
                low_struct_loss_db: current.low_struct_loss_db + closed_loss * 0.55 + aperture_loss * 0.5,
                mid_struct_loss_db: current.mid_struct_loss_db + edge_loss,
                high_struct_loss_db: current.high_struct_loss_db + closed_loss * 1.45 + aperture_loss * 1.2,
                path_length_m: current.path_length_m + seg_dist,
                last_pos: portal_pos,
                portal_hops: current.portal_hops.saturating_add(1),
            };

            relax_room(next_room, cand, event.medium, &mut best, &mut heap);
        }

        // Traverse bidirectional walls (direct transmission loss = thickness * loss_per_m).
        for wall in &graph.walls {
            let next_room = if wall.room_a == top.room_id {
                wall.room_b
            } else if wall.room_b == top.room_id {
                wall.room_a
            } else {
                continue;
            };

            let thickness = sanitize_finite(wall.thickness_m, 0.25).max(0.0);
            let loss_per_m = sanitize_finite(wall.material_loss_db_per_m, 40.0).max(0.0);
            let wall_loss = thickness * loss_per_m;

            let cand = RoomPathState {
                structural_loss_db: current.structural_loss_db + wall_loss,
                low_struct_loss_db: current.low_struct_loss_db + wall_loss * 0.60,
                mid_struct_loss_db: current.mid_struct_loss_db + wall_loss,
                high_struct_loss_db: current.high_struct_loss_db + wall_loss * 1.50,
                path_length_m: current.path_length_m + thickness,
                last_pos: current.last_pos,
                portal_hops: current.portal_hops.saturating_add(1),
            };

            relax_room(next_room, cand, event.medium, &mut best, &mut heap);
        }
    }

    best
}

fn relax_room(
    next_room: u32,
    cand: RoomPathState,
    medium: AcousticMedium,
    best: &mut BTreeMap<u32, RoomPathState>,
    heap: &mut BinaryHeap<HeapEntry>,
) {
    let cand_cost = cand.total_cost_db(medium);
    let is_better = match best.get(&next_room) {
        Some(existing) => cand_cost + 1e-9 < existing.total_cost_db(medium),
        None => true,
    };

    if is_better {
        let hops = cand.portal_hops;
        best.insert(next_room, cand);
        heap.push(HeapEntry {
            cost_bits: cand_cost.to_bits(),
            cost_db: cand_cost,
            room_id: next_room,
            hop_order: hops,
        });
    }
}

fn evaluate_listener(
    event: &SoundEvent,
    graph: &PortalGraph,
    listener: &Listener,
    best_room_paths: &BTreeMap<u32, RoomPathState>,
) -> Heard {
    let src_pos = sanitize_vec3(event.position);
    let dst_pos = sanitize_vec3(listener.position);
    let direct_dist = dist3(src_pos, dst_pos);

    let (mut chosen_path, apparent_pos) = if listener.room_id == event.room_id {
        (
            RoomPathState {
                structural_loss_db: 0.0,
                low_struct_loss_db: 0.0,
                mid_struct_loss_db: 0.0,
                high_struct_loss_db: 0.0,
                path_length_m: direct_dist,
                last_pos: src_pos,
                portal_hops: 0,
            },
            src_pos,
        )
    } else {
        // Candidate 1: shortest-attenuation graph path (portals and/or explicit walls).
        let graph_candidate = best_room_paths.get(&listener.room_id).map(|state| {
            let final_leg = dist3(state.last_pos, dst_pos);
            let total_len = (state.path_length_m + final_leg).max(direct_dist);
            let app_pos = if state.portal_hops > 0 && dist3(state.last_pos, src_pos) > 1e-6 {
                state.last_pos
            } else {
                src_pos
            };
            (
                RoomPathState {
                    structural_loss_db: state.structural_loss_db,
                    low_struct_loss_db: state.low_struct_loss_db,
                    mid_struct_loss_db: state.mid_struct_loss_db,
                    high_struct_loss_db: state.high_struct_loss_db,
                    path_length_m: total_len,
                    last_pos: app_pos,
                    portal_hops: state.portal_hops,
                },
                app_pos,
            )
        });

        // Candidate 2: direct floor-slab / unconnected barrier transmission fallback.
        let floor_diff = compute_floor_separation(event, graph, listener, src_pos, dst_pos);
        let fallback_loss = if floor_diff > 0 {
            let slab = sanitize_finite(graph.floor_slab_loss_db, DEFAULT_FLOOR_SLAB_LOSS_DB).max(0.0);
            (floor_diff as f64) * slab
        } else {
            UNCONNECTED_ROOM_LOSS_DB
        };
        let fallback_state = RoomPathState {
            structural_loss_db: fallback_loss,
            low_struct_loss_db: fallback_loss * 0.60,
            mid_struct_loss_db: fallback_loss,
            high_struct_loss_db: fallback_loss * 1.55,
            path_length_m: direct_dist,
            last_pos: src_pos,
            portal_hops: 0,
        };

        match graph_candidate {
            Some((g_state, g_pos)) => {
                if floor_diff == 0
                    || g_state.total_cost_db(event.medium)
                        <= fallback_state.total_cost_db(event.medium)
                {
                    (g_state, g_pos)
                } else {
                    (fallback_state, src_pos)
                }
            }
            None => (fallback_state, src_pos),
        }
    };

    // Guard against degenerate zero path length.
    chosen_path.path_length_m = chosen_path.path_length_m.max(0.0);

    // Distance spreading + medium absorption loss.
    let dist_loss_db = distance_attenuation_db(chosen_path.path_length_m, event.medium);

    // Air <-> Water impedance reflection and high-frequency muffle.
    let crossed_waterline = event.medium != listener.medium;
    let waterline_loss_db = if crossed_waterline {
        sanitize_finite(graph.waterline_loss_db, DEFAULT_WATERLINE_LOSS_DB).max(0.0)
    } else {
        0.0
    };
    let water_low_loss = waterline_loss_db * 0.50;
    let water_mid_loss = waterline_loss_db;
    let water_high_loss = waterline_loss_db * 1.85;

    let total_loss_db = dist_loss_db + chosen_path.structural_loss_db + waterline_loss_db;
    let level_db = sanitize_finite(event.level_db, 0.0);
    let perceived_db = level_db - total_loss_db;

    let effective_bands = FreqBands {
        low_db: sanitize_finite(event.spectrum.low_db, level_db)
            - dist_loss_db
            - chosen_path.low_struct_loss_db
            - water_low_loss,
        mid_db: sanitize_finite(event.spectrum.mid_db, level_db)
            - dist_loss_db
            - chosen_path.mid_struct_loss_db
            - water_mid_loss,
        high_db: sanitize_finite(event.spectrum.high_db, level_db)
            - dist_loss_db
            - chosen_path.high_struct_loss_db
            - water_high_loss,
    };

    let occlusion_01 = ((chosen_path.structural_loss_db + waterline_loss_db) / 40.0).clamp(0.0, 1.0);

    let mut lowpass_hz = OPEN_AIR_LOWPASS_HZ
        * (MIN_LOWPASS_HZ / OPEN_AIR_LOWPASS_HZ).powf(occlusion_01.powf(0.85));
    if crossed_waterline {
        lowpass_hz = lowpass_hz.min(WATERLINE_LOWPASS_HZ);
    } else if event.medium == AcousticMedium::Water && listener.medium == AcousticMedium::Water {
        lowpass_hz = lowpass_hz.min(UNDERWATER_LOWPASS_HZ);
    }
    lowpass_hz = lowpass_hz.clamp(MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ);

    let base_reverb = graph
        .rooms
        .get(&listener.room_id)
        .map(|r| r.reverb_wet_01)
        .unwrap_or(0.15);
    let hop_reverb = (chosen_path.portal_hops as f64) * 0.06;
    let dist_reverb = (chosen_path.path_length_m / 60.0).min(0.25);
    let mut reverb_wet_01 = (base_reverb + hop_reverb + dist_reverb).clamp(0.0, 1.0);
    if listener.medium == AcousticMedium::Water {
        reverb_wet_01 = (reverb_wet_01 * 0.65 + 0.15).clamp(0.0, 1.0);
    }

    let pan_lr = compute_pan_lr(apparent_pos, dst_pos, listener.right);

    let threshold = sanitize_finite(listener.hearing_threshold_db, 20.0);
    let alert_triggered = perceived_db >= threshold;

    let snr_factor = ((perceived_db - threshold) / 30.0).clamp(0.0, 1.0);
    let clarity_factor = (1.0 - occlusion_01 * 0.75) * if crossed_waterline { 0.35 } else { 1.0 };
    let intelligibility_01 = (snr_factor * clarity_factor).clamp(0.0, 1.0);

    Heard {
        event_id: event.event_id,
        listener_id: listener.listener_id,
        perceived_db,
        effective_bands,
        lowpass_hz,
        reverb_wet_01,
        occlusion_01,
        pan_lr,
        intelligibility_01,
        path_length_m: chosen_path.path_length_m,
        crossed_waterline,
        alert_triggered,
    }
}

fn compute_floor_separation(
    event: &SoundEvent,
    graph: &PortalGraph,
    listener: &Listener,
    src_pos: [f64; 3],
    dst_pos: [f64; 3],
) -> u32 {
    if let (Some(r_src), Some(r_dst)) = (
        graph.rooms.get(&event.room_id),
        graph.rooms.get(&listener.room_id),
    ) {
        let diff = (r_src.floor_index - r_dst.floor_index).unsigned_abs();
        if diff > 0 {
            return diff;
        }
    }
    let dy = (src_pos[1] - dst_pos[1]).abs();
    if dy >= 2.5 {
        (dy / 3.0).round().max(1.0) as u32
    } else {
        0
    }
}

fn distance_attenuation_db(dist_m: f64, medium: AcousticMedium) -> f64 {
    let d = sanitize_finite(dist_m, 0.0).max(0.0);
    let spreading = 20.0 * d.max(1.0).log10();
    let absorption_per_m = match medium {
        AcousticMedium::Air => 0.08,
        AcousticMedium::Water => 0.02,
    };
    spreading + d * absorption_per_m
}

fn compute_pan_lr(apparent_pos: [f64; 3], listener_pos: [f64; 3], listener_right: [f64; 3]) -> f64 {
    let dx = apparent_pos[0] - listener_pos[0];
    let dy = apparent_pos[1] - listener_pos[1];
    let dz = apparent_pos[2] - listener_pos[2];
    let len = (dx * dx + dy * dy + dz * dz).sqrt();
    if len <= 1e-9 {
        return 0.0;
    }
    let dir = [dx / len, dy / len, dz / len];

    let r = sanitize_vec3(listener_right);
    let r_len = (r[0] * r[0] + r[1] * r[1] + r[2] * r[2]).sqrt();
    let right_unit = if r_len > 1e-9 {
        [r[0] / r_len, r[1] / r_len, r[2] / r_len]
    } else {
        [1.0, 0.0, 0.0]
    };

    (dir[0] * right_unit[0] + dir[1] * right_unit[1] + dir[2] * right_unit[2]).clamp(-1.0, 1.0)
}

fn dist3(a: [f64; 3], b: [f64; 3]) -> f64 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    let dz = a[2] - b[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn sanitize_finite(value: f64, fallback: f64) -> f64 {
    if value.is_finite() {
        value
    } else {
        fallback
    }
}

fn sanitize_vec3(v: [f64; 3]) -> [f64; 3] {
    [
        sanitize_finite(v[0], 0.0),
        sanitize_finite(v[1], 0.0),
        sanitize_finite(v[2], 0.0),
    ]
}
