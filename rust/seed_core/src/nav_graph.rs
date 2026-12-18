//! Multi-layer navigation graph with same-`(x, z)` floor separation, deterministic
//! shortest-path search, and revision-tracked dynamic topology mutations
//! (door collapse and ice-bridge melt) for Blueprint §3.4, Seat 302B.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Unique multi-layer navigation node identifier separating stacked floors at the same `(x, z)`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct NavNodeId {
    pub x: i32,
    pub z: i32,
    pub layer: i32,
}

impl NavNodeId {
    /// Construct a multi-layer navigation node ID `(x, z, layer)`.
    pub const fn new(x: i32, z: i32, layer: i32) -> Self {
        Self { x, z, layer }
    }
}

/// Traversal medium occupying a navigation node.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum NavMedium {
    Air,
    Water,
    Ice,
}

/// A single navigation node on a specific `(x, z, layer)` floor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NavNode {
    pub id: NavNodeId,
    pub elevation_m: f32,
    pub slope_deg: f32,
    pub medium: NavMedium,
    pub clearance_m: f32,
    pub door_perm: Option<String>,
    pub passable: bool,
    pub revision: u64,
}

impl NavNode {
    /// Construct a standard passable air-medium navigation node at `revision = 1`.
    pub fn walkable(id: NavNodeId, elevation_m: f32) -> Self {
        Self {
            id,
            elevation_m,
            slope_deg: 0.0,
            medium: NavMedium::Air,
            clearance_m: 2.5,
            door_perm: None,
            passable: true,
            revision: 1,
        }
    }
}

/// Directed weighted navigation edge connecting two [`NavNodeId`]s.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NavEdge {
    pub from: NavNodeId,
    pub to: NavNodeId,
    pub cost: f32,
    pub requires_door_perm: Option<String>,
    pub is_bridge: bool,
}

/// Agent locomotive capabilities and door clearance permissions.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AgentNavCaps {
    pub max_slope_deg: f32,
    pub min_clearance_m: f32,
    pub can_swim: bool,
    pub door_perms: BTreeSet<String>,
}

impl Default for AgentNavCaps {
    fn default() -> Self {
        Self {
            max_slope_deg: 45.0,
            min_clearance_m: 1.8,
            can_swim: false,
            door_perms: BTreeSet::new(),
        }
    }
}

/// Revision-stamped deterministic path returned by [`NavGraph::find_path`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NavPath {
    pub nodes: Vec<NavNodeId>,
    pub total_cost: f32,
    pub graph_revision: u64,
    pub node_revisions: BTreeMap<NavNodeId, u64>,
}

/// Result of checking an in-transit [`NavPath`] against current graph topology and revisions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum PathValidation {
    Valid,
    Invalidated {
        invalid_node: NavNodeId,
        recorded_revision: u64,
        current_revision: u64,
    },
}

/// Multi-layer navigation graph supporting same-`(x, z)` stacked floors, deterministic
/// A*/Dijkstra pathfinding, and revision-tracked topology mutations.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct NavGraph {
    nodes: BTreeMap<NavNodeId, NavNode>,
    edges: BTreeMap<NavNodeId, Vec<NavEdge>>,
    graph_revision: u64,
}

impl NavGraph {
    /// Construct an empty multi-layer navigation graph.
    pub fn new() -> Self {
        Self {
            nodes: BTreeMap::new(),
            edges: BTreeMap::new(),
            graph_revision: 1,
        }
    }

    /// Current global topology revision of the navigation graph.
    pub fn graph_revision(&self) -> u64 {
        self.graph_revision
    }

    /// Insert or replace a navigation node keyed strictly by `(x, z, layer)`.
    pub fn add_node(&mut self, node: NavNode) {
        self.graph_revision = self.graph_revision.max(node.revision);
        self.nodes.insert(node.id, node);
    }

    /// Inspect a navigation node by exact `(x, z, layer)`.
    pub fn get_node(&self, id: NavNodeId) -> Option<&NavNode> {
        self.nodes.get(&id)
    }

    /// Return all nodes sharing horizontal coordinate `(x, z)` across distinct layers,
    /// sorted deterministically by `layer`.
    pub fn nodes_at_xz(&self, x: i32, z: i32) -> Vec<&NavNode> {
        self.nodes
            .values()
            .filter(|n| n.id.x == x && n.id.z == z)
            .collect()
    }

    /// Add a directed navigation edge, keeping outgoing edges sorted deterministically by target ID.
    pub fn add_edge(&mut self, edge: NavEdge) {
        let entry = self.edges.entry(edge.from).or_default();
        if let Some(existing) = entry.iter_mut().find(|e| e.to == edge.to) {
            *existing = edge;
        } else {
            entry.push(edge);
            entry.sort_by_key(|e| e.to);
        }
    }

    /// Add symmetric bidirectional edges between `a` and `b`.
    pub fn add_bidirectional_edge(
        &mut self,
        a: NavNodeId,
        b: NavNodeId,
        cost: f32,
        requires_door_perm: Option<String>,
        is_bridge: bool,
    ) {
        self.add_edge(NavEdge {
            from: a,
            to: b,
            cost,
            requires_door_perm: requires_door_perm.clone(),
            is_bridge,
        });
        self.add_edge(NavEdge {
            from: b,
            to: a,
            cost,
            requires_door_perm,
            is_bridge,
        });
    }

    /// Check whether an agent with `caps` can occupy `node`.
    pub fn is_node_traversable(&self, node: &NavNode, caps: &AgentNavCaps) -> bool {
        if !node.passable {
            return false;
        }
        if node.slope_deg > caps.max_slope_deg {
            return false;
        }
        if node.clearance_m < caps.min_clearance_m {
            return false;
        }
        if node.medium == NavMedium::Water && !caps.can_swim {
            return false;
        }
        if let Some(perm) = &node.door_perm {
            if !caps.door_perms.contains(perm) {
                return false;
            }
        }
        true
    }

    /// Check whether an agent with `caps` can traverse `edge`.
    pub fn is_edge_traversable(&self, edge: &NavEdge, caps: &AgentNavCaps) -> bool {
        if !edge.cost.is_finite() || edge.cost < 0.0 {
            return false;
        }
        if let Some(perm) = &edge.requires_door_perm {
            if !caps.door_perms.contains(perm) {
                return false;
            }
        }
        true
    }

    /// Deterministic A*/Dijkstra shortest-path search from `start` to `goal` respecting
    /// slope, clearance, medium (`Air`, `Water`, `Ice`), door permissions, and layer separation.
    pub fn find_path(
        &self,
        start: NavNodeId,
        goal: NavNodeId,
        caps: &AgentNavCaps,
    ) -> Option<NavPath> {
        let start_node = self.nodes.get(&start)?;
        let goal_node = self.nodes.get(&goal)?;
        if !self.is_node_traversable(start_node, caps) || !self.is_node_traversable(goal_node, caps)
        {
            return None;
        }

        if start == goal {
            let mut node_revisions = BTreeMap::new();
            node_revisions.insert(start, start_node.revision);
            return Some(NavPath {
                nodes: vec![start],
                total_cost: 0.0,
                graph_revision: self.graph_revision,
                node_revisions,
            });
        }

        let mut g_score: BTreeMap<NavNodeId, u64> = BTreeMap::new();
        let mut came_from: BTreeMap<NavNodeId, NavNodeId> = BTreeMap::new();
        let mut open: BTreeSet<(u64, NavNodeId)> = BTreeSet::new();

        g_score.insert(start, 0);
        open.insert((0, start));

        while let Some((current_g, current)) = open.iter().next().copied() {
            open.remove(&(current_g, current));

            if current == goal {
                let mut rev_path = vec![goal];
                let mut cursor = goal;
                while let Some(&prev) = came_from.get(&cursor) {
                    rev_path.push(prev);
                    cursor = prev;
                }
                rev_path.reverse();

                let mut node_revisions = BTreeMap::new();
                for &nid in &rev_path {
                    if let Some(n) = self.nodes.get(&nid) {
                        node_revisions.insert(nid, n.revision);
                    }
                }

                return Some(NavPath {
                    nodes: rev_path,
                    total_cost: (current_g as f32) / 1000.0,
                    graph_revision: self.graph_revision,
                    node_revisions,
                });
            }

            if let Some(&best_known) = g_score.get(&current) {
                if current_g > best_known {
                    continue;
                }
            }

            if let Some(outgoing) = self.edges.get(&current) {
                for edge in outgoing {
                    if !self.is_edge_traversable(edge, caps) {
                        continue;
                    }
                    let next_node = match self.nodes.get(&edge.to) {
                        Some(n) => n,
                        None => continue,
                    };
                    if !self.is_node_traversable(next_node, caps) {
                        continue;
                    }

                    let step_millies = (f64::from(edge.cost) * 1000.0).round() as u64;
                    let tentative_g = current_g.saturating_add(step_millies);
                    let is_better = match g_score.get(&edge.to) {
                        Some(&prev_best) => tentative_g < prev_best,
                        None => true,
                    };

                    if is_better {
                        if let Some(&old_g) = g_score.get(&edge.to) {
                            open.remove(&(old_g, edge.to));
                        }
                        g_score.insert(edge.to, tentative_g);
                        came_from.insert(edge.to, current);
                        open.insert((tentative_g, edge.to));
                    }
                }
            }
        }

        None
    }

    /// Validate an active in-transit [`NavPath`] against current node revisions and
    /// traversability constraints.
    pub fn validate_path(&self, path: &NavPath, caps: &AgentNavCaps) -> PathValidation {
        for &nid in &path.nodes {
            let recorded_revision = path.node_revisions.get(&nid).copied().unwrap_or(0);
            match self.nodes.get(&nid) {
                None => {
                    return PathValidation::Invalidated {
                        invalid_node: nid,
                        recorded_revision,
                        current_revision: 0,
                    };
                }
                Some(node) => {
                    if node.revision != recorded_revision || !self.is_node_traversable(node, caps) {
                        return PathValidation::Invalidated {
                            invalid_node: nid,
                            recorded_revision,
                            current_revision: node.revision,
                        };
                    }
                }
            }
        }

        for pair in path.nodes.windows(2) {
            let from = pair[0];
            let to = pair[1];
            let valid_edge = self
                .edges
                .get(&from)
                .and_then(|list| list.iter().find(|e| e.to == to))
                .map(|e| self.is_edge_traversable(e, caps))
                .unwrap_or(false);
            if !valid_edge {
                let recorded_revision = path.node_revisions.get(&to).copied().unwrap_or(0);
                let current_revision = self.nodes.get(&to).map(|n| n.revision).unwrap_or(0);
                return PathValidation::Invalidated {
                    invalid_node: to,
                    recorded_revision,
                    current_revision,
                };
            }
        }

        PathValidation::Valid
    }

    /// Collapse a door at `node_id`, marking it impassable and bumping its revision
    /// to at least `new_rev` (strictly greater than its prior revision) so any in-transit
    /// path through `node_id` is immediately invalidated.
    pub fn collapse_door(&mut self, node_id: NavNodeId, new_rev: u64) -> bool {
        let node = match self.nodes.get_mut(&node_id) {
            Some(n) => n,
            None => return false,
        };
        node.passable = false;
        let bumped = if new_rev > node.revision {
            new_rev
        } else {
            node.revision.saturating_add(1)
        };
        node.revision = bumped;
        self.graph_revision = self.graph_revision.max(bumped);
        true
    }

    /// Melt an ice bridge at `node_id`, transitioning `NavMedium::Ice` to `NavMedium::Water`
    /// and bumping its revision to at least `new_rev` (blocking non-swimmers immediately).
    pub fn melt_ice_bridge(&mut self, node_id: NavNodeId, new_rev: u64) -> bool {
        let node = match self.nodes.get_mut(&node_id) {
            Some(n) => n,
            None => return false,
        };
        if node.medium == NavMedium::Ice {
            node.medium = NavMedium::Water;
        }
        let bumped = if new_rev > node.revision {
            new_rev
        } else {
            node.revision.saturating_add(1)
        };
        node.revision = bumped;
        self.graph_revision = self.graph_revision.max(bumped);
        true
    }

    /// Validate an active path from `current_node` to `goal`; if invalidated mid-transit,
    /// deterministically compute a reroute or return `None` for a clean abort.
    pub fn reroute_or_abort(
        &self,
        active_path: &NavPath,
        current_node: NavNodeId,
        goal: NavNodeId,
        caps: &AgentNavCaps,
    ) -> Option<NavPath> {
        if self.validate_path(active_path, caps) == PathValidation::Valid {
            return Some(active_path.clone());
        }
        self.find_path(current_node, goal, caps)
    }
}
