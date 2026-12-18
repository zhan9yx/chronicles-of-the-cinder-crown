//! Session 0 M3 Wave W311 Seat 311A: Seeded Interior Furnishing Layout & Passage Clearance Solver.
//!
//! Places seeded furnishings inside measured room polygons while strictly avoiding
//! escape corridors, door swing sweeps, work surfaces, and existing obstacles,
//! then verifies post-furnishing passage reachability so blocking the final passage
//! is deterministically rejected.

use crate::room_kit::{
    ClearanceBox, ClearanceKind, OpeningKind, PartGraph, RoomKit, Vec2, point_in_polygon,
    polygon_bounds,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, VecDeque};
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Error)]
pub enum RoomLayoutError {
    #[error("final passage blocked in room {room_id}")]
    FinalPassageBlocked { room_id: String },
    #[error("room {room_id} not found in part graph")]
    UnknownRoom { room_id: String },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FurnishingCandidate {
    pub id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub half_x: f64,
    pub half_z: f64,
    pub tag: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlacedFurnishing {
    pub id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub center: Vec2,
    pub half_x: f64,
    pub half_z: f64,
    pub tag: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FurnishedLayout {
    pub seed: u64,
    pub placements: Vec<PlacedFurnishing>,
    pub rejected: Vec<(String, String)>,
    pub passage_clear: bool,
    pub layout_revision: u64,
}

fn boxes_overlap(a: &ClearanceBox, b: &ClearanceBox) -> bool {
    const EPS: f64 = 1e-6;
    a.min_x < b.max_x - EPS
        && a.max_x > b.min_x + EPS
        && a.min_z < b.max_z - EPS
        && a.max_z > b.min_z + EPS
}

struct SeededLcg {
    state: u32,
}

impl SeededLcg {
    fn new(seed: u64) -> Self {
        let s = (seed as u32) ^ ((seed >> 32) as u32);
        Self {
            state: if s == 0 { 0x9e3779b9 } else { s },
        }
    }

    fn next_f64(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        f64::from(self.state) / 4294967296.0
    }
}

/// Verifies that every room in `part_graph` maintains an unblocked navigable path
/// between its doors/stair landings when `extra_blockers` (obstacles + furnishings) are present.
pub fn verify_passage_unblocked(
    kit: &RoomKit,
    part_graph: &PartGraph,
    extra_blockers: &[ClearanceBox],
) -> Result<bool, RoomLayoutError> {
    let step = 0.25_f64;

    for room in &part_graph.rooms {
        let mut portals: Vec<Vec2> = Vec::new();
        for o in &kit.openings {
            if o.kind == OpeningKind::Door
                && (o.room_a == room.room_id || o.room_b.as_deref() == Some(room.room_id.as_str()))
            {
                portals.push(o.center);
            }
        }
        for st in &part_graph.stairs {
            if st.from_room_id == room.room_id {
                portals.push(st.landing_from);
            }
            if st.to_room_id == room.room_id {
                portals.push(st.landing_to);
            }
        }

        let room_blockers: Vec<&ClearanceBox> = extra_blockers
            .iter()
            .filter(|b| b.floor_id == room.floor_id && b.room_id == room.room_id)
            .collect();

        if portals.len() == 1 {
            let p = portals[0];
            let blocked_at_portal = room_blockers.iter().any(|b| {
                p.x >= b.min_x - 1e-6
                    && p.x <= b.max_x + 1e-6
                    && p.z >= b.min_z - 1e-6
                    && p.z <= b.max_z + 1e-6
            });
            if blocked_at_portal {
                return Err(RoomLayoutError::FinalPassageBlocked {
                    room_id: room.room_id.clone(),
                });
            }
            continue;
        }
        if portals.len() < 2 {
            continue;
        }

        let Some((min_x, max_x, min_z, max_z)) = polygon_bounds(&room.vertices) else {
            continue;
        };
        let nx = (((max_x - min_x) / step).ceil() as usize + 1).max(2);
        let nz = (((max_z - min_z) / step).ceil() as usize + 1).max(2);
        let total_cells = nx.saturating_mul(nz);
        let mut walkable = vec![false; total_cells];

        for iz in 0..nz {
            let z = min_z + (iz as f64) * step;
            for ix in 0..nx {
                let x = min_x + (ix as f64) * step;
                if !point_in_polygon(x, z, &room.vertices) {
                    continue;
                }
                let blocked = room_blockers.iter().any(|b| {
                    x >= b.min_x - 1e-6
                        && x <= b.max_x + 1e-6
                        && z >= b.min_z - 1e-6
                        && z <= b.max_z + 1e-6
                });
                if !blocked {
                    if let Some(slot) = walkable.get_mut(iz * nx + ix) {
                        *slot = true;
                    }
                }
            }
        }

        let nearest_walkable = |pt: Vec2| -> Option<usize> {
            let mut best: Option<usize> = None;
            let mut best_dist = f64::INFINITY;
            for iz in 0..nz {
                let z = min_z + (iz as f64) * step;
                for ix in 0..nx {
                    let idx = iz * nx + ix;
                    if !walkable.get(idx).copied().unwrap_or(false) {
                        continue;
                    }
                    let x = min_x + (ix as f64) * step;
                    let d = ((x - pt.x).powi(2) + (z - pt.z).powi(2)).sqrt();
                    if d < best_dist {
                        best_dist = d;
                        best = Some(idx);
                    }
                }
            }
            if best_dist <= 0.85 { best } else { None }
        };

        let start = nearest_walkable(portals[0]).ok_or_else(|| {
            RoomLayoutError::FinalPassageBlocked {
                room_id: room.room_id.clone(),
            }
        })?;

        let mut visited = vec![false; total_cells];
        let mut queue: VecDeque<usize> = VecDeque::new();
        if let Some(slot) = visited.get_mut(start) {
            *slot = true;
        }
        queue.push_back(start);

        while let Some(cur) = queue.pop_front() {
            let ix = cur % nx;
            let iz = cur / nx;
            let neighbors = [
                (ix.wrapping_add(1), iz, ix + 1 < nx),
                (ix.wrapping_sub(1), iz, ix > 0),
                (ix, iz.wrapping_add(1), iz + 1 < nz),
                (ix, iz.wrapping_sub(1), iz > 0),
            ];
            for (cx, cz, valid) in neighbors {
                if !valid {
                    continue;
                }
                let n_idx = cz * nx + cx;
                if walkable.get(n_idx).copied().unwrap_or(false)
                    && !visited.get(n_idx).copied().unwrap_or(true)
                {
                    if let Some(slot) = visited.get_mut(n_idx) {
                        *slot = true;
                    }
                    queue.push_back(n_idx);
                }
            }
        }

        for portal in portals.iter().skip(1) {
            let target = nearest_walkable(*portal).ok_or_else(|| {
                RoomLayoutError::FinalPassageBlocked {
                    room_id: room.room_id.clone(),
                }
            })?;
            if !visited.get(target).copied().unwrap_or(false) {
                return Err(RoomLayoutError::FinalPassageBlocked {
                    room_id: room.room_id.clone(),
                });
            }
        }
    }

    Ok(true)
}

/// Deterministically places seeded furnishings avoiding escape corridors,
/// door swing sweeps, work surfaces, and obstacles, then re-verifies passage reachability.
pub fn place_seeded_furnishings(
    kit: &RoomKit,
    part_graph: &PartGraph,
    candidates: &[FurnishingCandidate],
    seed: u64,
) -> Result<FurnishedLayout, RoomLayoutError> {
    let mut rng = SeededLcg::new(seed);
    let mut room_map: BTreeMap<String, &crate::room_kit::RoomPolygon> = BTreeMap::new();
    for r in &part_graph.rooms {
        room_map.insert(r.room_id.clone(), r);
    }

    let mut sorted_candidates = candidates.to_vec();
    sorted_candidates.sort_by(|a, b| a.id.cmp(&b.id));

    let mut placements: Vec<PlacedFurnishing> = Vec::new();
    let mut rejected: Vec<(String, String)> = Vec::new();
    let mut placed_boxes: Vec<ClearanceBox> = Vec::new();

    for cand in &sorted_candidates {
        let Some(room) = room_map.get(&cand.room_id).copied() else {
            rejected.push((cand.id.clone(), "unknown_room".to_string()));
            continue;
        };
        let Some((min_x, max_x, min_z, max_z)) = polygon_bounds(&room.vertices) else {
            rejected.push((cand.id.clone(), "invalid_bounds".to_string()));
            continue;
        };
        let span_x = (max_x - min_x - cand.half_x * 2.0).max(0.01);
        let span_z = (max_z - min_z - cand.half_z * 2.0).max(0.01);

        let room_clearance: Vec<&ClearanceBox> = kit
            .clearance
            .iter()
            .filter(|c| c.floor_id == room.floor_id && c.room_id == room.room_id)
            .collect();

        let mut found: Option<(PlacedFurnishing, ClearanceBox)> = None;
        for _ in 0..48 {
            let cx = ((min_x + cand.half_x + rng.next_f64() * span_x) * 10000.0).round() / 10000.0;
            let cz = ((min_z + cand.half_z + rng.next_f64() * span_z) * 10000.0).round() / 10000.0;
            let corners = [
                (cx - cand.half_x, cz - cand.half_z),
                (cx + cand.half_x, cz - cand.half_z),
                (cx + cand.half_x, cz + cand.half_z),
                (cx - cand.half_x, cz + cand.half_z),
                (cx, cz),
            ];
            if !corners
                .iter()
                .all(|(x, z)| point_in_polygon(*x, *z, &room.vertices))
            {
                continue;
            }
            let cand_box = ClearanceBox {
                id: format!("furnishing:{}", cand.id),
                floor_id: room.floor_id,
                room_id: room.room_id.clone(),
                kind: ClearanceKind::Obstacle,
                min_x: cx - cand.half_x,
                max_x: cx + cand.half_x,
                min_z: cz - cand.half_z,
                max_z: cz + cand.half_z,
            };
            if room_clearance.iter().any(|c| boxes_overlap(&cand_box, c)) {
                continue;
            }
            if placed_boxes
                .iter()
                .any(|b| b.floor_id == room.floor_id && boxes_overlap(&cand_box, b))
            {
                continue;
            }
            found = Some((
                PlacedFurnishing {
                    id: cand.id.clone(),
                    room_id: room.room_id.clone(),
                    floor_id: room.floor_id,
                    center: Vec2 { x: cx, z: cz },
                    half_x: cand.half_x,
                    half_z: cand.half_z,
                    tag: cand.tag.clone(),
                },
                cand_box,
            ));
            break;
        }

        if let Some((pf, cbox)) = found {
            placements.push(pf);
            placed_boxes.push(cbox);
        } else {
            rejected.push((cand.id.clone(), "clearance_conflict".to_string()));
        }
    }

    let mut all_blockers: Vec<ClearanceBox> = kit
        .clearance
        .iter()
        .filter(|c| c.kind == ClearanceKind::Obstacle)
        .cloned()
        .collect();
    all_blockers.extend(placed_boxes);

    verify_passage_unblocked(kit, part_graph, &all_blockers)?;

    let mut rev = kit.revision ^ seed.wrapping_mul(0x9e3779b97f4a7c15);
    for p in &placements {
        for &b in p.id.as_bytes() {
            rev ^= u64::from(b);
            rev = rev.wrapping_mul(0x100000001b3);
        }
    }

    Ok(FurnishedLayout {
        seed,
        placements,
        rejected,
        passage_clear: true,
        layout_revision: rev,
    })
}
