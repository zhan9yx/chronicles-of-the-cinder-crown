use serde::{Deserialize, Serialize};
use std::cmp::Ordering;
use std::collections::{BTreeMap, BTreeSet, BinaryHeap};
use thiserror::Error;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum EdgeKind {
    Road,
    Stair,
    Waterway,
    Elevator,
    Tunnel,
    DoorPortal,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum TravelMode {
    Pedestrian,
    Cart,
    Boat,
    Accessible,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ActorProfile {
    pub actor_id: String,
    pub width_mm: u32,
    pub height_mm: u32,
    pub draft_mm: u32,
    pub max_grade_deg_x100: u32,
    pub curfew_exempt: bool,
}

impl ActorProfile {
    pub fn pedestrian(actor_id: impl Into<String>, curfew_exempt: bool) -> Self {
        Self {
            actor_id: actor_id.into(),
            width_mm: 600,
            height_mm: 1750,
            draft_mm: 0,
            max_grade_deg_x100: 2700,
            curfew_exempt,
        }
    }

    pub fn cart(actor_id: impl Into<String>, curfew_exempt: bool) -> Self {
        Self {
            actor_id: actor_id.into(),
            width_mm: 2400,
            height_mm: 2800,
            draft_mm: 0,
            max_grade_deg_x100: 1500,
            curfew_exempt,
        }
    }

    pub fn boat(actor_id: impl Into<String>, mast_height_mm: u32, draft_mm: u32) -> Self {
        Self {
            actor_id: actor_id.into(),
            width_mm: 4500,
            height_mm: mast_height_mm,
            draft_mm,
            max_grade_deg_x100: 0,
            curfew_exempt: false,
        }
    }

    pub fn accessible(actor_id: impl Into<String>, curfew_exempt: bool) -> Self {
        Self {
            actor_id: actor_id.into(),
            width_mm: 1200,
            height_mm: 1750,
            draft_mm: 0,
            max_grade_deg_x100: 850,
            curfew_exempt,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RouteNode {
    pub id: String,
    pub zone_id: String,
    pub tier: u8,
    pub x_mm: i64,
    pub y_mm: i64,
    pub z_mm: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RouteEdge {
    pub id: String,
    pub from: String,
    pub to: String,
    pub kind: EdgeKind,
    pub length_mm: u32,
    pub clear_width_mm: u32,
    pub clear_height_mm: u32,
    pub water_depth_mm: u32,
    pub grade_deg_x100: u32,
    pub curfew_closed: bool,
    pub bidirectional: bool,
    pub disabled: bool,
    pub weight_factor_x100: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum RouteError {
    #[error("unknown start node: {0}")]
    UnknownStart(String),
    #[error("unknown goal node: {0}")]
    UnknownGoal(String),
    #[error("stale graph revision: expected {expected}, got {got}")]
    StaleRevision { expected: u64, got: u64 },
    #[error("no viable route: {reason}")]
    NoViableRoute { reason: String },
    #[error("NPC teleport across sealed layer rejected (tier {from_tier} -> {to_tier})")]
    TeleportAcrossSealedLayerRejected { from_tier: u8, to_tier: u8 },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RouteResult {
    pub actor_id: String,
    pub start: String,
    pub goal: String,
    pub mode: TravelMode,
    pub rev: u64,
    pub node_ids: Vec<String>,
    pub edge_ids: Vec<String>,
    pub total_cost_mm: u64,
    pub total_length_mm: u64,
    pub detour_ratio_x100: u32,
    pub replanned: bool,
}

#[derive(Debug, Clone, Eq, PartialEq)]
struct QueueEntry {
    cost: u64,
    node_id: String,
}

impl Ord for QueueEntry {
    fn cmp(&self, other: &Self) -> Ordering {
        other
            .cost
            .cmp(&self.cost)
            .then_with(|| other.node_id.cmp(&self.node_id))
    }
}

impl PartialOrd for QueueEntry {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct CityRouteGraph {
    pub rev: u64,
    pub nodes: BTreeMap<String, RouteNode>,
    pub edges: BTreeMap<String, RouteEdge>,
    pub sealed_tiers: BTreeSet<u8>,
}

impl CityRouteGraph {
    pub fn new() -> Self {
        Self {
            rev: 1,
            nodes: BTreeMap::new(),
            edges: BTreeMap::new(),
            sealed_tiers: BTreeSet::new(),
        }
    }

    pub fn add_node(&mut self, node: RouteNode) {
        self.nodes.insert(node.id.clone(), node);
    }

    pub fn add_edge(&mut self, edge: RouteEdge) {
        self.edges.insert(edge.id.clone(), edge);
    }

    pub fn set_edge_disabled(&mut self, edge_id: &str, disabled: bool) -> bool {
        if let Some(edge) = self.edges.get_mut(edge_id) {
            edge.disabled = disabled;
            self.rev = self.rev.saturating_add(1);
            true
        } else {
            false
        }
    }

    pub fn set_tier_sealed(&mut self, tier: u8, sealed: bool) {
        if sealed {
            self.sealed_tiers.insert(tier);
        } else {
            self.sealed_tiers.remove(&tier);
        }
        self.rev = self.rev.saturating_add(1);
    }

    /// Grounded multi-graph for `pilot_port_hydro_megacity` (Tier 0..5, L01..L20).
    pub fn pilot_port_hydro_graph() -> Self {
        let mut g = Self::new();
        let nodes = [
            ("L01", "Zone A", 0, 0, 0, 8_000),
            ("L02", "Zone A", 0, -560_000, 0, 128_000),
            ("L04", "Zone A", 0, -240_000, 2_000, 184_000),
            ("L05", "Zone B", 1, -148_000, 12_000, 310_000),
            ("L06", "Zone B", 1, 216_000, 12_000, 384_000),
            ("L07", "Zone B", 1, 48_000, 12_000, 424_000),
            ("L08", "Zone C", 2, -312_000, 34_000, 520_000),
            ("L12", "Zone D", 2, 144_000, 44_000, 656_000),
            ("L13", "Zone D", 2, -48_000, 42_000, 640_000),
            ("L15", "Zone E", 3, 216_000, 78_000, 864_000),
            ("L17", "Zone F", 4, 344_000, 136_000, 1_120_000),
            ("L20", "Zone F", 5, 544_000, 152_000, 1_184_000),
        ];
        for (id, zone, tier, x, y, z) in nodes {
            g.add_node(RouteNode {
                id: id.to_string(),
                zone_id: zone.to_string(),
                tier,
                x_mm: x,
                y_mm: y,
                z_mm: z,
            });
        }

        // Waterway: Sea Gate -> Wharf -> Harbor Bridge underpass (8.5m nav clearance) -> West Ship Locks
        g.add_edge(RouteEdge {
            id: "w_seagate_wharf".into(),
            from: "L01".into(),
            to: "L04".into(),
            kind: EdgeKind::Waterway,
            length_mm: 300_000,
            clear_width_mm: 12_000,
            clear_height_mm: 14_000,
            water_depth_mm: 6_000,
            grade_deg_x100: 0,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });
        g.add_edge(RouteEdge {
            id: "w_wharf_locks".into(),
            from: "L04".into(),
            to: "L02".into(),
            kind: EdgeKind::Waterway,
            length_mm: 340_000,
            clear_width_mm: 6_000,
            clear_height_mm: 8_500,
            water_depth_mm: 4_500,
            grade_deg_x100: 0,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });

        // Harbor Bridge (L04 -> L05 -> L07) primary road
        g.add_edge(RouteEdge {
            id: "r_harbor_bridge".into(),
            from: "L04".into(),
            to: "L05".into(),
            kind: EdgeKind::Road,
            length_mm: 180_000,
            clear_width_mm: 12_000,
            clear_height_mm: 8_000,
            water_depth_mm: 0,
            grade_deg_x100: 600,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });
        g.add_edge(RouteEdge {
            id: "r_bridge_market".into(),
            from: "L05".into(),
            to: "L07".into(),
            kind: EdgeKind::Road,
            length_mm: 230_000,
            clear_width_mm: 10_000,
            clear_height_mm: 6_000,
            water_depth_mm: 0,
            grade_deg_x100: 400,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });
        // Detour when Harbor Bridge is closed: East quay service tunnel + customs esplanade
        g.add_edge(RouteEdge {
            id: "t_east_quay_bypass".into(),
            from: "L04".into(),
            to: "L06".into(),
            kind: EdgeKind::Tunnel,
            length_mm: 520_000,
            clear_width_mm: 6_000,
            clear_height_mm: 4_000,
            water_depth_mm: 0,
            grade_deg_x100: 500,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 110,
        });
        g.add_edge(RouteEdge {
            id: "r_customs_market".into(),
            from: "L06".into(),
            to: "L07".into(),
            kind: EdgeKind::Road,
            length_mm: 175_000,
            clear_width_mm: 10_000,
            clear_height_mm: 6_000,
            water_depth_mm: 0,
            grade_deg_x100: 300,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });

        // Tier 1 -> Tier 2: Ceremonial Stair Spine (pedestrian) + Ring Arterial / Lift (cart & accessible)
        g.add_edge(RouteEdge {
            id: "s_spine_t1_t2".into(),
            from: "L07".into(),
            to: "L12".into(),
            kind: EdgeKind::Stair,
            length_mm: 260_000,
            clear_width_mm: 14_000,
            clear_height_mm: 6_000,
            water_depth_mm: 0,
            grade_deg_x100: 1404,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });
        g.add_edge(RouteEdge {
            id: "r_ring_t1_t2_guild".into(),
            from: "L07".into(),
            to: "L13".into(),
            kind: EdgeKind::Road,
            length_mm: 340_000,
            clear_width_mm: 8_000,
            clear_height_mm: 5_000,
            water_depth_mm: 0,
            grade_deg_x100: 800,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 105,
        });
        g.add_edge(RouteEdge {
            id: "r_guild_spine".into(),
            from: "L13".into(),
            to: "L12".into(),
            kind: EdgeKind::Road,
            length_mm: 195_000,
            clear_width_mm: 8_000,
            clear_height_mm: 5_000,
            water_depth_mm: 0,
            grade_deg_x100: 300,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });

        // Tier 2 -> Tier 3: Inner Rampart Check Gatehouse (curfew-controlled DoorPortal!)
        g.add_edge(RouteEdge {
            id: "d_inner_gate_portal".into(),
            from: "L12".into(),
            to: "L15".into(),
            kind: EdgeKind::DoorPortal,
            length_mm: 240_000,
            clear_width_mm: 4_000,
            clear_height_mm: 4_500,
            water_depth_mm: 0,
            grade_deg_x100: 850,
            curfew_closed: true,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });

        // Tier 3 -> Tier 4 -> Tier 5: Ceremonial Stair + Accessible Hydraulic Elevator
        g.add_edge(RouteEdge {
            id: "s_spine_t3_t4".into(),
            from: "L15".into(),
            to: "L17".into(),
            kind: EdgeKind::Stair,
            length_mm: 290_000,
            clear_width_mm: 16_000,
            clear_height_mm: 6_000,
            water_depth_mm: 0,
            grade_deg_x100: 1404,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });
        g.add_edge(RouteEdge {
            id: "e_acropolis_lift".into(),
            from: "L15".into(),
            to: "L17".into(),
            kind: EdgeKind::Elevator,
            length_mm: 180_000,
            clear_width_mm: 3_000,
            clear_height_mm: 3_500,
            water_depth_mm: 0,
            grade_deg_x100: 0,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 120,
        });
        g.add_edge(RouteEdge {
            id: "r_plaza_keep".into(),
            from: "L17".into(),
            to: "L20".into(),
            kind: EdgeKind::Road,
            length_mm: 215_000,
            clear_width_mm: 8_000,
            clear_height_mm: 6_000,
            water_depth_mm: 0,
            grade_deg_x100: 750,
            curfew_closed: false,
            bidirectional: true,
            disabled: false,
            weight_factor_x100: 100,
        });

        g
    }

    fn edge_allowed(
        &self,
        edge: &RouteEdge,
        actor: &ActorProfile,
        mode: TravelMode,
        is_night_curfew: bool,
    ) -> bool {
        if edge.disabled {
            return false;
        }
        if is_night_curfew && edge.curfew_closed && !actor.curfew_exempt {
            return false;
        }
        let Some(n_from) = self.nodes.get(&edge.from) else {
            return false;
        };
        let Some(n_to) = self.nodes.get(&edge.to) else {
            return false;
        };
        if self.sealed_tiers.contains(&n_from.tier) || self.sealed_tiers.contains(&n_to.tier) {
            return false;
        }

        if edge.clear_width_mm < actor.width_mm || edge.clear_height_mm < actor.height_mm {
            return false;
        }

        match mode {
            TravelMode::Pedestrian => matches!(
                edge.kind,
                EdgeKind::Road
                    | EdgeKind::Stair
                    | EdgeKind::Elevator
                    | EdgeKind::Tunnel
                    | EdgeKind::DoorPortal
            ),
            TravelMode::Cart => {
                matches!(edge.kind, EdgeKind::Road | EdgeKind::Tunnel | EdgeKind::DoorPortal)
                    && edge.grade_deg_x100 <= actor.max_grade_deg_x100
            }
            TravelMode::Boat => {
                edge.kind == EdgeKind::Waterway && edge.water_depth_mm >= actor.draft_mm
            }
            TravelMode::Accessible => {
                matches!(
                    edge.kind,
                    EdgeKind::Road | EdgeKind::Elevator | EdgeKind::Tunnel | EdgeKind::DoorPortal
                ) && edge.grade_deg_x100 <= actor.max_grade_deg_x100
            }
        }
    }

    pub fn route(
        &self,
        actor: &ActorProfile,
        start: &str,
        goal: &str,
        mode: TravelMode,
        rev: u64,
        is_night_curfew: bool,
    ) -> Result<RouteResult, RouteError> {
        if rev != self.rev {
            return Err(RouteError::StaleRevision {
                expected: self.rev,
                got: rev,
            });
        }
        let start_node = self
            .nodes
            .get(start)
            .ok_or_else(|| RouteError::UnknownStart(start.to_string()))?;
        let goal_node = self
            .nodes
            .get(goal)
            .ok_or_else(|| RouteError::UnknownGoal(goal.to_string()))?;

        if self.sealed_tiers.contains(&start_node.tier) || self.sealed_tiers.contains(&goal_node.tier)
        {
            return Err(RouteError::NoViableRoute {
                reason: "endpoint_in_sealed_tier".into(),
            });
        }

        let mut dist: BTreeMap<String, u64> = BTreeMap::new();
        let mut prev: BTreeMap<String, (String, String, u32)> = BTreeMap::new();
        let mut heap: BinaryHeap<QueueEntry> = BinaryHeap::new();

        dist.insert(start.to_string(), 0);
        heap.push(QueueEntry {
            cost: 0,
            node_id: start.to_string(),
        });

        while let Some(QueueEntry { cost, node_id }) = heap.pop() {
            if let Some(&best) = dist.get(&node_id) {
                if cost > best {
                    continue;
                }
            }
            if node_id == goal {
                break;
            }

            for edge in self.edges.values() {
                if !self.edge_allowed(edge, actor, mode, is_night_curfew) {
                    continue;
                }
                let next_node = if edge.from == node_id {
                    Some(edge.to.as_str())
                } else if edge.bidirectional && edge.to == node_id {
                    Some(edge.from.as_str())
                } else {
                    None
                };

                let Some(next_id) = next_node else {
                    continue;
                };
                let step_cost = (u64::from(edge.length_mm) * u64::from(edge.weight_factor_x100)) / 100;
                let next_cost = cost.saturating_add(step_cost);
                let is_better = match dist.get(next_id) {
                    Some(&existing) => next_cost < existing,
                    None => true,
                };
                if is_better {
                    dist.insert(next_id.to_string(), next_cost);
                    prev.insert(
                        next_id.to_string(),
                        (node_id.clone(), edge.id.clone(), edge.length_mm),
                    );
                    heap.push(QueueEntry {
                        cost: next_cost,
                        node_id: next_id.to_string(),
                    });
                }
            }
        }

        let Some(&total_cost_mm) = dist.get(goal) else {
            return Err(RouteError::NoViableRoute {
                reason: if is_night_curfew && !actor.curfew_exempt {
                    "blocked_by_curfew_or_clearance".into()
                } else {
                    "disconnected_or_sealed".into()
                },
            });
        };

        let mut node_ids = Vec::new();
        let mut edge_ids = Vec::new();
        let mut total_length_mm: u64 = 0;
        let mut cursor = goal.to_string();
        node_ids.push(cursor.clone());

        while cursor != start {
            let Some((parent, eid, len_mm)) = prev.get(&cursor) else {
                return Err(RouteError::NoViableRoute {
                    reason: "path_reconstruction_failed".into(),
                });
            };
            edge_ids.push(eid.clone());
            total_length_mm = total_length_mm.saturating_add(u64::from(*len_mm));
            cursor = parent.clone();
            node_ids.push(cursor.clone());
        }
        node_ids.reverse();
        edge_ids.reverse();

        Ok(RouteResult {
            actor_id: actor.actor_id.clone(),
            start: start.to_string(),
            goal: goal.to_string(),
            mode,
            rev: self.rev,
            node_ids,
            edge_ids,
            total_cost_mm,
            total_length_mm,
            detour_ratio_x100: 100,
            replanned: false,
        })
    }

    pub fn replan_on_blockage(
        &mut self,
        blocked_edge_id: &str,
        actor: &ActorProfile,
        current_node: &str,
        goal: &str,
        mode: TravelMode,
        is_night_curfew: bool,
        baseline_length_mm: u64,
    ) -> Result<RouteResult, RouteError> {
        self.set_edge_disabled(blocked_edge_id, true);
        let mut replanned = self.route(actor, current_node, goal, mode, self.rev, is_night_curfew)?;
        replanned.replanned = true;
        if baseline_length_mm > 0 {
            replanned.detour_ratio_x100 =
                ((replanned.total_length_mm.saturating_mul(100)) / baseline_length_mm) as u32;
        }
        Ok(replanned)
    }

    /// Guard: NPCs must NEVER teleport across a sealed layer without valid connected edges.
    pub fn verify_no_layer_teleport(
        &self,
        from_node: &str,
        to_node: &str,
        traversed_edges: &[String],
    ) -> Result<(), RouteError> {
        let from = self
            .nodes
            .get(from_node)
            .ok_or_else(|| RouteError::UnknownStart(from_node.to_string()))?;
        let to = self
            .nodes
            .get(to_node)
            .ok_or_else(|| RouteError::UnknownGoal(to_node.to_string()))?;

        let min_tier = from.tier.min(to.tier);
        let max_tier = from.tier.max(to.tier);
        let crosses_sealed = (min_tier..=max_tier).any(|t| self.sealed_tiers.contains(&t));
        if crosses_sealed {
            return Err(RouteError::TeleportAcrossSealedLayerRejected {
                from_tier: from.tier,
                to_tier: to.tier,
            });
        }
        if from_node != to_node && traversed_edges.is_empty() {
            return Err(RouteError::TeleportAcrossSealedLayerRejected {
                from_tier: from.tier,
                to_tier: to.tier,
            });
        }
        Ok(())
    }

    /// v0.5.0 adapter: build a multi-layer [`CityRouteGraph`] directly from a solved
    /// [`crate::relief::StreetGraph`] without altering any v0.4 legacy save graph behavior.
    ///
    /// Preserves strict multi-layer bridge-over / alley-under separation (each node keeps its
    /// explicit `id`, vertical `y_mm`, and `layer_N_tier_T` zone tag; edges connect ONLY
    /// explicit node IDs and reject same-XZ vertical teleports) and enforces `Cart` rejection
    /// on all `StairStreet` or stair-bearing edges.
    pub fn from_v05_street_graph(street_graph: &crate::relief::StreetGraph) -> Self {
        use crate::relief::{AVATAR_MAX_STEP_Q, Q, StreetKind};

        let mut g = Self::new();
        g.rev = street_graph.revision.city_layout_revision.max(1);

        let mut node_layers: BTreeMap<&str, (i8, [Q; 3])> = BTreeMap::new();
        for node in &street_graph.nodes {
            node_layers.insert(node.id.as_str(), (node.layer, node.position_q));
            g.add_node(RouteNode {
                id: node.id.clone(),
                zone_id: format!("layer_{}_tier_{}", node.layer, node.tier),
                tier: node.tier,
                x_mm: node.position_q[0].to_mm_floor(),
                y_mm: node.position_q[1].to_mm_floor(),
                z_mm: node.position_q[2].to_mm_floor(),
            });
        }

        for edge in &street_graph.edges {
            let (Some(&(from_layer, from_q)), Some(&(to_layer, to_q))) = (
                node_layers.get(edge.from_node.as_str()),
                node_layers.get(edge.to_node.as_str()),
            ) else {
                continue;
            };
            let dx = to_q[0].to_meters() - from_q[0].to_meters();
            let dz = to_q[2].to_meters() - from_q[2].to_meters();
            let horiz = (dx * dx + dz * dz).sqrt();
            let dy_q = Q(to_q[1].0.abs_diff(from_q[1].0) as i64);
            // Never import an illegal same-XZ cross-layer vertical jump.
            if from_layer != to_layer && horiz < 0.5 && dy_q > AVATAR_MAX_STEP_Q {
                continue;
            }

            let is_stair = edge.kind == StreetKind::StairStreet || !edge.stair_flights.is_empty();
            let kind = if is_stair || !edge.allows_cart {
                EdgeKind::Stair
            } else {
                EdgeKind::Road
            };
            let raw_deg_x100 = if edge.grade.is_finite() {
                (edge.grade.abs().atan().to_degrees() * 100.0)
                    .round()
                    .clamp(0.0, 9_000.0) as u32
            } else {
                9_000
            };
            let grade_deg_x100 = if !edge.allows_cart && kind != EdgeKind::Stair {
                raw_deg_x100.max(1_501)
            } else {
                raw_deg_x100
            };
            let length_mm = (edge.horizontal_length_m.max(0.001) * 1_000.0)
                .round()
                .min(f64::from(u32::MAX)) as u32;
            let clear_width_mm = edge
                .width_q
                .to_mm_floor()
                .clamp(0, i64::from(u32::MAX)) as u32;
            let clear_height_mm = if edge.clearance_above_q == Q::MAX {
                50_000
            } else {
                edge.clearance_above_q
                    .to_mm_floor()
                    .clamp(0, i64::from(u32::MAX)) as u32
            };
            let weight_factor_x100 = match edge.kind {
                StreetKind::MainAxis | StreetKind::NormalStreet => 100,
                StreetKind::SteepStreet => 105,
                StreetKind::StairStreet => 115,
                StreetKind::SwitchbackBridge => 108,
            };

            g.add_edge(RouteEdge {
                id: edge.id.clone(),
                from: edge.from_node.clone(),
                to: edge.to_node.clone(),
                kind,
                length_mm: length_mm.max(1),
                clear_width_mm,
                clear_height_mm,
                water_depth_mm: 0,
                grade_deg_x100,
                curfew_closed: false,
                bidirectional: true,
                disabled: !edge.allows_pedestrian && !edge.allows_cart,
                weight_factor_x100,
            });
        }

        g
    }
}
