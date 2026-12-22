//! v0.7.0 Upper/Lower Structural Support DAG and Bearing Verification (`WP-070-J`).
//!
//! Pure Rust, zero-Godot-dependency structural bearing graph solver registered from
//! `seed_core::relief::foundation`:
//! - Validates acyclic multi-tier `SupportLink` DAGs (forbidding self-support and multi-node cycles).
//! - Verifies every non-root structure traces deterministically to a valid bedrock/ground root
//!   (such as `V07_STRUCTURAL_ROOT_ID`), with zero orphaned floating tiers.
//! - Verifies exact integer XZ containment of every child bearing polygon inside its parent's
//!   bearing polygon (including concave parent decks) and guards against undeclared cantilevers.
//! - Enforces the `<= 25 mm` (`V07_MAX_BEARING_GAP_Q = 50 Q`) vertical air-gap invariant across
//!   both stacked structural sockets and surface-backed bedrock anchors.
//! - Tracks authoritative [`BearingSourceKind`] provenance on every bearing hit and strictly
//!   rejects `BearingSourceKind::MacroFallback`, `SurfaceLayer::Visual`, non-structural materials,
//!   and self-supporting owner hits during formal acceptance.
//! - Enforces Astra Plan Section 6.5 invariants: uniform-scale discipline for proportion-sensitive
//!   structures and mandatory generated `ArcadeDeck` parentage for any node skipping `arcade_plinth`.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::relief::site_contract::{
    BearingHit, BearingProbe, BearingSourceKind, BuildingSeat, PointQ, SiteError, SiteSurface,
    SupportGraphSummary, SupportKind, SupportLink, SupportMode, SurfaceClass, SurfaceLayer,
    V07_DEFAULT_BEARING_SAMPLE_STEP_Q, V07_MAX_BEARING_GAP_Q, V07_STRUCTURAL_ROOT_ID,
    orient_2d_q, point_in_polygon_q, query_verified_bearing, stable_owner_id, validate_polygon_q,
    validate_support_graph,
};
use crate::relief::types::{PLINTH_EMBED_Q, Q, Sha256};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/// Frozen schema version for v0.7.0 structural bearing graph validation reports.
pub const V07_BEARING_GRAPH_SCHEMA_VERSION: u16 = 1;

/// Domain-separation tag for canonical bearing graph SHA-256 digests.
pub const V07_BEARING_GRAPH_DOMAIN_TAG: &[u8] = b"SEED_BEARING_GRAPH_V07";

/// Maximum relative spread permitted between X, Y, Z scale components for uniform scaling.
pub const V07_UNIFORM_SCALE_TOLERANCE: f32 = 1e-4;

/// Default maximum downward reach when probing a [`SiteSurface`] for bedrock anchors (`48 m`).
pub const V07_BEARING_GRAPH_DEFAULT_PROBE_DROP_Q: Q = Q(96_000);

// ---------------------------------------------------------------------------
// Policy & Node Contracts
// ---------------------------------------------------------------------------

/// Verification policy governing [`solve_bearing_graph`] and [`BearingGraph::validate`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BearingGraphPolicy {
    /// Hard upper bound on exposed vertical air gap (`<= 25 mm = 50 Q`).
    pub max_air_gap_q: Q,
    /// Maximum allowable downward socket seating embedment into a non-root parent deck (`0.25 m`).
    pub max_socket_embed_q: Q,
    /// Maximum undeclared horizontal overhang outside parent polygon (`0 Q` = zero cantilever).
    pub max_undeclared_cantilever_q: Q,
    /// Structural [`SurfaceLayer`] queried when verifying surface-backed links (`Visual` rejected).
    pub surface_layer: SurfaceLayer,
    /// Forbid `BearingSourceKind::MacroFallback` hits for formal grounding acceptance (`true`).
    pub require_authoritative_source: bool,
    /// Reject non-uniform `[sx, sy, sz]` scaling unless `allow_non_uniform_scale = true` (`true`).
    pub enforce_uniform_scale: bool,
    /// Require every node with `skips_arcade_plinth = true` to have an `ArcadeDeck` parent (`true`).
    pub enforce_arcade_plinth_parent: bool,
    /// If `true`, probe ALL links (not only `BedrockAnchor` links) against `SiteSurface` when provided.
    pub verify_stacked_links_on_surface: bool,
    /// Maximum downward surface probe reach (`48.0 m = 96_000 Q`).
    pub max_surface_probe_drop_q: Q,
    /// Perimeter sampling step when verifying `BedrockAnchor` links against `SiteSurface` (`0.5 m`).
    pub surface_sample_step_q: Q,
    /// Optional required site revision stamp (`0` disables revision matching).
    pub expected_revision: u64,
}

impl Default for BearingGraphPolicy {
    fn default() -> Self {
        Self {
            max_air_gap_q: V07_MAX_BEARING_GAP_Q,
            max_socket_embed_q: PLINTH_EMBED_Q,
            max_undeclared_cantilever_q: Q::ZERO,
            surface_layer: SurfaceLayer::Bearing,
            require_authoritative_source: true,
            enforce_uniform_scale: true,
            enforce_arcade_plinth_parent: true,
            verify_stacked_links_on_surface: false,
            max_surface_probe_drop_q: V07_BEARING_GRAPH_DEFAULT_PROBE_DROP_Q,
            surface_sample_step_q: V07_DEFAULT_BEARING_SAMPLE_STEP_Q,
            expected_revision: 0,
        }
    }
}

impl BearingGraphPolicy {
    /// Validate policy bounds and enforce hard v0.7 bearing invariants.
    pub fn validate(&self) -> Result<(), SiteError> {
        if !self.surface_layer.is_bearing_eligible() {
            return Err(SiteError::InvalidLayerForBearing {
                layer: self.surface_layer,
            });
        }
        if self.max_air_gap_q.0 < 0 || self.max_air_gap_q > V07_MAX_BEARING_GAP_Q {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph_policy.max_air_gap_q".to_string(),
                reason: format!(
                    "max_air_gap_q {} must lie in [0, {}] (<= 25 mm)",
                    self.max_air_gap_q.0, V07_MAX_BEARING_GAP_Q.0
                ),
            });
        }
        if self.max_socket_embed_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph_policy.max_socket_embed_q".to_string(),
                reason: format!(
                    "max_socket_embed_q {} must be >= 0",
                    self.max_socket_embed_q.0
                ),
            });
        }
        if self.max_undeclared_cantilever_q.0 < 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph_policy.max_undeclared_cantilever_q".to_string(),
                reason: format!(
                    "max_undeclared_cantilever_q {} must be >= 0",
                    self.max_undeclared_cantilever_q.0
                ),
            });
        }
        if self.max_surface_probe_drop_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph_policy.max_surface_probe_drop_q".to_string(),
                reason: format!(
                    "max_surface_probe_drop_q {} must be > 0",
                    self.max_surface_probe_drop_q.0
                ),
            });
        }
        if self.surface_sample_step_q.0 <= 0 {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph_policy.surface_sample_step_q".to_string(),
                reason: format!(
                    "surface_sample_step_q {} must be > 0",
                    self.surface_sample_step_q.0
                ),
            });
        }
        Ok(())
    }
}

/// Structural node registered in a [`BearingGraph`] (either a bedrock/ground root or a placed
/// building/terrace/arcade/podium/tower/spire tier).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SupportNodeSpec {
    pub node_id: String,
    /// Non-zero owner ID (`0` automatically falls back to `stable_owner_id(&node_id)`).
    pub owner_id: u64,
    /// True iff this node is an authoritative terrain/bedrock structural root.
    pub is_root: bool,
    /// World-space XZ load-bearing top deck / footprint polygon.
    /// Empty is permitted ONLY when `is_root == true`.
    pub bearing_polygon: Vec<PointQ>,
    /// Elevation of this node's top load-bearing deck (`y_q`) where children seat.
    pub deck_y_q: Q,
    /// Elevation of this node's bottom structural seat (`y_q`) resting on its parent(s).
    pub floor_y_q: Q,
    /// True if this node skips generating an `arcade_plinth` and must inherit an `ArcadeDeck` parent.
    pub skips_arcade_plinth: bool,
    /// World-space scale `[sx, sy, sz]` for uniform-scale proportion verification.
    pub scale_xyz: [f32; 3],
    /// Explicit opt-in for non-uniform scale (default `false`).
    pub allow_non_uniform_scale: bool,
    /// True if this node is a multi-abutment bridge or aqueduct spanning between distinct piers.
    pub is_bridge_span: bool,
}

impl SupportNodeSpec {
    /// Construct an authoritative unbounded terrain/bedrock root node (e.g. `"natural_bedrock"`).
    pub fn bedrock_root(node_id: impl Into<String>) -> Self {
        let id = node_id.into();
        let owner = stable_owner_id(&id);
        Self {
            node_id: id,
            owner_id: owner,
            is_root: true,
            bearing_polygon: Vec::new(),
            deck_y_q: Q::ZERO,
            floor_y_q: Q::ZERO,
            skips_arcade_plinth: false,
            scale_xyz: [1.0, 1.0, 1.0],
            allow_non_uniform_scale: false,
            is_bridge_span: false,
        }
    }

    /// Construct a non-root structural tier with explicit bearing polygon and floor/deck elevations.
    pub fn structure(
        node_id: impl Into<String>,
        bearing_polygon: Vec<PointQ>,
        floor_y_q: Q,
        deck_y_q: Q,
    ) -> Self {
        let id = node_id.into();
        let owner = stable_owner_id(&id);
        Self {
            node_id: id,
            owner_id: owner,
            is_root: false,
            bearing_polygon,
            deck_y_q,
            floor_y_q,
            skips_arcade_plinth: false,
            scale_xyz: [1.0, 1.0, 1.0],
            allow_non_uniform_scale: false,
            is_bridge_span: false,
        }
    }

    /// Construct a structural node directly from a [`BuildingSeat`] and its top deck elevation.
    pub fn from_building_seat(seat: &BuildingSeat, deck_y_q: Q) -> Self {
        Self {
            node_id: seat.placement_id.clone(),
            owner_id: seat.owner_id(),
            is_root: false,
            bearing_polygon: seat.footprint.clone(),
            deck_y_q,
            floor_y_q: seat.floor_y_q,
            skips_arcade_plinth: false,
            scale_xyz: [1.0, 1.0, 1.0],
            allow_non_uniform_scale: false,
            is_bridge_span: matches!(seat.support_mode, SupportMode::BridgeSpan),
        }
    }

    /// Return the effective non-zero 64-bit owner ID for self-support exclusion.
    #[inline]
    pub fn effective_owner_id(&self) -> u64 {
        if self.owner_id != 0 {
            self.owner_id
        } else {
            stable_owner_id(&self.node_id)
        }
    }

    /// Validate intrinsic invariants of this node (non-empty ID, finite positive scale, polygon).
    pub fn validate(&self, policy: &BearingGraphPolicy) -> Result<(), SiteError> {
        if self.node_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "support_node.node_id".to_string(),
                reason: "node_id cannot be empty".to_string(),
            });
        }
        for (idx, &s) in self.scale_xyz.iter().enumerate() {
            if !s.is_finite() {
                return Err(SiteError::NonFiniteValue {
                    field: format!("{}.scale_xyz[{idx}]", self.node_id),
                });
            }
            if s <= 0.0 {
                return Err(SiteError::OutOfBounds {
                    field: format!("{}.scale_xyz[{idx}]", self.node_id),
                    reason: format!("scale component {s} must be > 0.0"),
                });
            }
        }
        if policy.enforce_uniform_scale && !self.allow_non_uniform_scale {
            let min_s = self.scale_xyz[0].min(self.scale_xyz[1]).min(self.scale_xyz[2]);
            let max_s = self.scale_xyz[0].max(self.scale_xyz[1]).max(self.scale_xyz[2]);
            let rel_spread = (max_s - min_s) / max_s.max(1e-6);
            if rel_spread > V07_UNIFORM_SCALE_TOLERANCE {
                return Err(SiteError::OutOfBounds {
                    field: format!("{}.scale_xyz", self.node_id),
                    reason: format!(
                        "undeclared non-uniform scale {:?} violates uniform proportion policy",
                        self.scale_xyz
                    ),
                });
            }
        }
        if !self.is_root || !self.bearing_polygon.is_empty() {
            validate_polygon_q(&self.node_id, &self.bearing_polygon)?;
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Audit & Report Contracts
// ---------------------------------------------------------------------------

/// Recorded bearing query provenance trace at a single world-space XZ sample point.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct SurfaceBearingTrace {
    pub point_xz: PointQ,
    pub probe_y_q: Q,
    pub hit_y_q: Q,
    /// Signed elevation difference `probe_y_q - hit_y_q`.
    pub signed_delta_q: Q,
    /// Exposed positive vertical air gap `max(0, probe_y_q - hit_y_q)`.
    pub air_gap_q: Q,
    pub hit_source: BearingSourceKind,
    pub layer: SurfaceLayer,
    pub owner_id: u64,
    pub material: SurfaceClass,
    pub solid_thickness_q: Q,
}

/// Per-link validation audit produced by [`solve_bearing_graph`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SupportEdgeAudit {
    pub child_id: String,
    pub parent_id: String,
    pub kind: SupportKind,
    pub socket_y_q: Q,
    pub parent_deck_y_q: Q,
    pub air_gap_q: Q,
    pub polygon_contained_in_parent: bool,
    pub verified_against_surface: bool,
    pub bearing_sources: Vec<BearingSourceKind>,
    pub surface_traces: Vec<SurfaceBearingTrace>,
}

/// Complete deterministic validation summary returned by [`solve_bearing_graph`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BearingGraphReport {
    pub summary: SupportGraphSummary,
    /// Root-tracing support chain for each non-root node (`[node_id, parent_id, ..., root_id]`).
    pub root_chains: BTreeMap<String, Vec<String>>,
    /// Per-edge geometric, air-gap, and provenance audits in canonical sorted order.
    pub edge_audits: Vec<SupportEdgeAudit>,
    /// Maximum vertical air gap observed across every link (`<= 25 mm`).
    pub max_air_gap_q: Q,
    /// Sorted distinct bearing hit sources observed across all verified probes.
    pub observed_bearing_sources: Vec<BearingSourceKind>,
    /// True iff every observed bearing hit came from an authoritative non-macro source.
    pub all_sources_authoritative: bool,
    /// Canonical order-invariant SHA-256 digest of this validated report.
    pub digest: [u8; 32],
}

/// Mutable builder / container representing an upper/lower structural support DAG.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct BearingGraph {
    pub nodes: Vec<SupportNodeSpec>,
    pub links: Vec<SupportLink>,
}

impl BearingGraph {
    /// Create an empty [`BearingGraph`].
    #[inline]
    pub fn new() -> Self {
        Self::default()
    }

    /// Create a [`BearingGraph`] pre-seeded with the canonical [`V07_STRUCTURAL_ROOT_ID`] bedrock root.
    pub fn with_bedrock_root() -> Self {
        Self {
            nodes: vec![SupportNodeSpec::bedrock_root(V07_STRUCTURAL_ROOT_ID)],
            links: Vec::new(),
        }
    }

    /// Register a structural or root node.
    #[inline]
    pub fn add_node(&mut self, node: SupportNodeSpec) -> &mut Self {
        self.nodes.push(node);
        self
    }

    /// Register a directed `child -> parent` [`SupportLink`].
    #[inline]
    pub fn add_link(&mut self, link: SupportLink) -> &mut Self {
        self.links.push(link);
        self
    }

    /// Validate this graph against an optional authoritative [`SiteSurface`] and [`BearingGraphPolicy`].
    #[inline]
    pub fn validate(
        &self,
        surface: Option<&dyn SiteSurface>,
        policy: &BearingGraphPolicy,
    ) -> Result<BearingGraphReport, SiteError> {
        solve_bearing_graph(&self.nodes, &self.links, surface, policy)
    }
}

// ---------------------------------------------------------------------------
// Primary Support DAG Solver & Verifier
// ---------------------------------------------------------------------------

/// Validate and solve an upper/lower multi-tier structural support DAG.
///
/// Enforces:
/// 1. Valid policy & distinct node definitions (including uniform-scale discipline).
/// 2. Acyclicity (rejects self-support `child == parent` and arbitrary-length cycles with
///    [`SiteError::CyclicSupportGraph`]).
/// 3. Root reachability: every non-root node registered in `nodes` AND every node referenced by
///    `links` MUST trace to a declared root (`is_root == true`) with zero orphans or dangling
///    parents ([`SiteError::MissingSupportRoot`]).
/// 4. Geometric containment: every non-root link's `bearing_polygon` MUST fit inside its parent's
///    `bearing_polygon` (and single-parent non-bridge children cannot cantilever outside their parent).
/// 5. Air gap `<= policy.max_air_gap_q` (`<= 25 mm = 50 Q`) between child seat/socket and parent
///    bearing deck (or authoritative surface for `BedrockAnchor` links).
/// 6. Skipped `arcade_plinth` nodes MUST link to an explicit `SupportKind::ArcadeDeck` parent.
/// 7. Bearing hit provenance tracking forbidding `BearingSourceKind::MacroFallback` and self-support.
pub fn solve_bearing_graph(
    nodes: &[SupportNodeSpec],
    links: &[SupportLink],
    surface: Option<&dyn SiteSurface>,
    policy: &BearingGraphPolicy,
) -> Result<BearingGraphReport, SiteError> {
    policy.validate()?;

    // 1. Index and validate all registered nodes deterministically.
    let mut node_map: BTreeMap<&str, &SupportNodeSpec> = BTreeMap::new();
    let mut root_ids: Vec<&str> = Vec::new();
    for node in nodes {
        node.validate(policy)?;
        if node_map.insert(node.node_id.as_str(), node).is_some() {
            return Err(SiteError::OutOfBounds {
                field: "bearing_graph.nodes".to_string(),
                reason: format!("duplicate support node id '{}'", node.node_id),
            });
        }
        if node.is_root {
            root_ids.push(node.node_id.as_str());
        }
    }
    root_ids.sort_unstable();

    // 2. Canonical topological + cycle + root-reachability validation via WP-070-A contract.
    let summary = validate_support_graph(links, &root_ids)?;

    // Build canonical sorted link list and per-child adjacency map.
    let mut sorted_links: Vec<&SupportLink> = links.iter().collect();
    sorted_links.sort_by(|a, b| {
        a.child_id
            .cmp(&b.child_id)
            .then_with(|| a.parent_id.cmp(&b.parent_id))
            .then_with(|| a.socket_y_q.cmp(&b.socket_y_q))
            .then_with(|| a.kind.cmp(&b.kind))
    });

    let mut links_by_child: BTreeMap<&str, Vec<&SupportLink>> = BTreeMap::new();
    for link in &sorted_links {
        links_by_child
            .entry(link.child_id.as_str())
            .or_default()
            .push(*link);
    }

    // 3. Reject any non-root node in `nodes` that has ZERO support links (floating orphan!).
    for (&node_id, &node) in &node_map {
        if node.is_root {
            continue;
        }
        let child_links = links_by_child.get(node_id);
        if child_links.map_or(true, Vec::is_empty) {
            return Err(SiteError::MissingSupportRoot {
                node_id: node_id.to_string(),
                missing_parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
            });
        }
        // Astra Section 6.5: skipped `arcade_plinth` must find a real generated `ArcadeDeck` parent.
        if policy.enforce_arcade_plinth_parent && node.skips_arcade_plinth {
            let has_arcade_parent = child_links
                .unwrap()
                .iter()
                .any(|l| l.kind == SupportKind::ArcadeDeck);
            if !has_arcade_parent {
                return Err(SiteError::UnsupportedBearing {
                    id: node_id.to_string(),
                    reason:
                        "node skips arcade_plinth but has no generated SupportKind::ArcadeDeck parent"
                            .to_string(),
                });
            }
        }
    }

    // 4. Audit every link for containment, air gap, self-support, and surface provenance.
    let mut edge_audits: Vec<SupportEdgeAudit> = Vec::with_capacity(sorted_links.len());
    let mut observed_sources: BTreeSet<BearingSourceKind> = BTreeSet::new();
    let mut max_air_gap_q = Q::ZERO;

    for link in &sorted_links {
        let child_node = node_map.get(link.child_id.as_str()).copied();
        let parent_node = node_map.get(link.parent_id.as_str()).copied();

        let child_owner_id = child_node
            .map(SupportNodeSpec::effective_owner_id)
            .unwrap_or_else(|| stable_owner_id(&link.child_id));

        if let Some(p_node) = parent_node {
            if !p_node.is_root && p_node.effective_owner_id() == child_owner_id {
                return Err(SiteError::UnsupportedBearing {
                    id: link.child_id.clone(),
                    reason: format!(
                        "self-support owner collision between '{}' and '{}'",
                        link.child_id, link.parent_id
                    ),
                });
            }
        }

        let parent_is_root = parent_node
            .map(|n| n.is_root)
            .unwrap_or_else(|| root_ids.binary_search(&link.parent_id.as_str()).is_ok());

        let mut polygon_contained = true;
        let mut edge_air_gap_q = Q::ZERO;
        let mut parent_deck_y_q = link.socket_y_q;
        let mut edge_sources: BTreeSet<BearingSourceKind> = BTreeSet::new();
        let mut surface_traces: Vec<SurfaceBearingTrace> = Vec::new();
        let mut verified_against_surface = false;

        if parent_is_root {
            // Root/bedrock link: verify optional bounded root polygon and/or live SiteSurface.
            if let Some(p_node) = parent_node {
                if !p_node.bearing_polygon.is_empty()
                    && !polygon_contained_in_polygon_q(
                        &link.bearing_polygon,
                        &p_node.bearing_polygon,
                    )
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: link.child_id.clone(),
                        reason: format!(
                            "bearing polygon extends outside root '{}' bounds",
                            link.parent_id
                        ),
                    });
                }
                parent_deck_y_q = p_node.deck_y_q;
            }

            if let Some(surf) = surface {
                verified_against_surface = true;
                let (traces, worst_gap, min_hit_y) = verify_link_polygon_against_surface(
                    link,
                    child_owner_id,
                    surf,
                    policy,
                )?;
                for tr in &traces {
                    edge_sources.insert(tr.hit_source);
                    observed_sources.insert(tr.hit_source);
                }
                edge_air_gap_q = edge_air_gap_q.max(worst_gap);
                parent_deck_y_q = min_hit_y;
                surface_traces = traces;
            } else {
                // Without a live SiteSurface, classify structural root provenance by link kind.
                let inferred_src = bearing_source_for_support_kind(link.kind);
                edge_sources.insert(inferred_src);
                observed_sources.insert(inferred_src);
            }

            // Check child floor_y_q against link socket_y_q (only if floor exceeds socket by > max_air_gap_q
            // and this is not a ground plinth extending below floor_y_q).
            if let Some(c_node) = child_node {
                if link.kind != SupportKind::BedrockAnchor {
                    let seat_gap = Q(c_node.floor_y_q.0.saturating_sub(link.socket_y_q.0).max(0));
                    if seat_gap > policy.max_air_gap_q {
                        return Err(SiteError::UnsupportedBearing {
                            id: link.child_id.clone(),
                            reason: format!(
                                "child floor_y_q {} leaves {:.1} mm air gap above socket_y_q {} (limit {:.1} mm)",
                                c_node.floor_y_q.0,
                                seat_gap.to_meters() * 1000.0,
                                link.socket_y_q.0,
                                policy.max_air_gap_q.to_meters() * 1000.0
                            ),
                        });
                    }
                    edge_air_gap_q = edge_air_gap_q.max(seat_gap);
                }
            }
        } else {
            // Non-root structural parent: MUST exist in `node_map` to verify polygon & deck elevation!
            let Some(p_node) = parent_node else {
                return Err(SiteError::MissingSupportRoot {
                    node_id: link.child_id.clone(),
                    missing_parent_id: link.parent_id.clone(),
                });
            };
            parent_deck_y_q = p_node.deck_y_q;

            // 4a. Exact XZ containment of link bearing polygon inside parent bearing polygon.
            polygon_contained =
                polygon_contained_in_polygon_q(&link.bearing_polygon, &p_node.bearing_polygon);
            if !polygon_contained {
                return Err(SiteError::UnsupportedBearing {
                    id: link.child_id.clone(),
                    reason: format!(
                        "child bearing polygon for '{}' does not fit inside parent '{}' bearing polygon",
                        link.child_id, link.parent_id
                    ),
                });
            }

            // 4b. Prevent undeclared cantilevers for single-parent non-bridge stacked structures.
            if let Some(c_node) = child_node {
                let single_parent = links_by_child
                    .get(link.child_id.as_str())
                    .is_some_and(|ls| ls.len() == 1);
                if single_parent
                    && !c_node.is_bridge_span
                    && link.kind != SupportKind::BridgeSeat
                    && !c_node.bearing_polygon.is_empty()
                    && !polygon_contained_with_tolerance_q(
                        &c_node.bearing_polygon,
                        &p_node.bearing_polygon,
                        policy.max_undeclared_cantilever_q,
                    )
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: link.child_id.clone(),
                        reason: format!(
                            "child footprint '{}' cantilevers outside parent '{}' bearing polygon beyond tolerance {} Q",
                            link.child_id, link.parent_id, policy.max_undeclared_cantilever_q.0
                        ),
                    });
                }
            }

            // 4c. Vertical air gap <= 25 mm (`V07_MAX_BEARING_GAP_Q`) and socket seating sanity.
            let socket_gap_q = Q(link.socket_y_q.0.saturating_sub(p_node.deck_y_q.0).max(0));
            let socket_embed_q = Q(p_node.deck_y_q.0.saturating_sub(link.socket_y_q.0).max(0));
            if socket_gap_q > policy.max_air_gap_q {
                return Err(SiteError::UnsupportedBearing {
                    id: link.child_id.clone(),
                    reason: format!(
                        "air gap {:.1} mm between child '{}' socket ({}) and parent '{}' deck ({}) exceeds {:.1} mm limit",
                        socket_gap_q.to_meters() * 1000.0,
                        link.child_id,
                        link.socket_y_q.0,
                        link.parent_id,
                        p_node.deck_y_q.0,
                        policy.max_air_gap_q.to_meters() * 1000.0
                    ),
                });
            }
            if socket_embed_q > policy.max_socket_embed_q {
                return Err(SiteError::UnsupportedBearing {
                    id: link.child_id.clone(),
                    reason: format!(
                        "socket embedment {:.1} mm into parent '{}' deck exceeds tolerance {:.1} mm",
                        socket_embed_q.to_meters() * 1000.0,
                        link.parent_id,
                        policy.max_socket_embed_q.to_meters() * 1000.0
                    ),
                });
            }
            edge_air_gap_q = edge_air_gap_q.max(socket_gap_q);

            if let Some(c_node) = child_node {
                let floor_vs_socket_gap =
                    Q(c_node.floor_y_q.0.saturating_sub(link.socket_y_q.0).max(0));
                let floor_vs_deck_gap =
                    Q(c_node.floor_y_q.0.saturating_sub(p_node.deck_y_q.0).max(0));
                let combined_gap = floor_vs_socket_gap.max(floor_vs_deck_gap);
                if combined_gap > policy.max_air_gap_q {
                    return Err(SiteError::UnsupportedBearing {
                        id: link.child_id.clone(),
                        reason: format!(
                            "stacked floor air gap {:.1} mm above parent '{}' deck exceeds {:.1} mm limit",
                            combined_gap.to_meters() * 1000.0,
                            link.parent_id,
                            policy.max_air_gap_q.to_meters() * 1000.0
                        ),
                    });
                }
                edge_air_gap_q = edge_air_gap_q.max(combined_gap);
            }

            // 4d. Optional live SiteSurface verification for rasterized upper decks.
            if let (Some(surf), true) = (surface, policy.verify_stacked_links_on_surface) {
                verified_against_surface = true;
                let (traces, worst_gap, _) = verify_link_polygon_against_surface(
                    link,
                    child_owner_id,
                    surf,
                    policy,
                )?;
                for tr in &traces {
                    edge_sources.insert(tr.hit_source);
                    observed_sources.insert(tr.hit_source);
                }
                edge_air_gap_q = edge_air_gap_q.max(worst_gap);
                surface_traces = traces;
            } else {
                let src = bearing_source_for_support_kind(link.kind);
                edge_sources.insert(src);
                observed_sources.insert(src);
            }
        }

        if edge_air_gap_q > max_air_gap_q {
            max_air_gap_q = edge_air_gap_q;
        }

        edge_audits.push(SupportEdgeAudit {
            child_id: link.child_id.clone(),
            parent_id: link.parent_id.clone(),
            kind: link.kind,
            socket_y_q: link.socket_y_q,
            parent_deck_y_q,
            air_gap_q: edge_air_gap_q,
            polygon_contained_in_parent: polygon_contained,
            verified_against_surface,
            bearing_sources: edge_sources.into_iter().collect(),
            surface_traces,
        });
    }

    // 5. Build deterministic canonical root-tracing chain for every non-root node in the graph.
    let root_set: BTreeSet<&str> = root_ids.iter().copied().collect();
    let mut root_chains: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for node_id in &summary.topological_order {
        if root_set.contains(node_id.as_str()) {
            continue;
        }
        let mut chain = vec![node_id.clone()];
        let mut cursor = node_id.as_str();
        let mut guard = 0usize;
        while !root_set.contains(cursor) && guard <= summary.topological_order.len() + 1 {
            guard += 1;
            let Some(next_link) = links_by_child.get(cursor).and_then(|ls| ls.first()) else {
                return Err(SiteError::MissingSupportRoot {
                    node_id: node_id.clone(),
                    missing_parent_id: cursor.to_string(),
                });
            };
            chain.push(next_link.parent_id.clone());
            cursor = next_link.parent_id.as_str();
        }
        root_chains.insert(node_id.clone(), chain);
    }

    let observed_bearing_sources: Vec<BearingSourceKind> = observed_sources.into_iter().collect();
    let all_sources_authoritative = observed_bearing_sources
        .iter()
        .all(|s| s.is_authoritative_acceptance_source());
    if policy.require_authoritative_source && !all_sources_authoritative {
        return Err(SiteError::UnsupportedBearing {
            id: "bearing_graph".to_string(),
            reason: "unverified MacroFallback bearing source is forbidden for acceptance"
                .to_string(),
        });
    }

    let digest = compute_bearing_graph_digest(
        &summary,
        &edge_audits,
        max_air_gap_q,
        &observed_bearing_sources,
    );

    Ok(BearingGraphReport {
        summary,
        root_chains,
        edge_audits,
        max_air_gap_q,
        observed_bearing_sources,
        all_sources_authoritative,
        digest,
    })
}

// ---------------------------------------------------------------------------
// Surface Bearing Verification Helpers (shared with `foundation.rs`)
// ---------------------------------------------------------------------------

/// Verify a single downward bearing probe against a [`SiteSurface`] with full v0.7 acceptance rules
/// (non-visual layer, non-self-supporting, non-macro-fallback when required, structural material).
pub fn verify_surface_bearing_hit(
    surface: &dyn SiteSurface,
    point_xz: PointQ,
    start_y_q: Q,
    max_drop_q: Q,
    layer: SurfaceLayer,
    exclude_owner_id: u64,
    expected_revision: u64,
    requester_id: &str,
    require_authoritative_source: bool,
) -> Result<BearingHit, SiteError> {
    let probe = BearingProbe::new(
        point_xz.x_q,
        point_xz.z_q,
        start_y_q,
        max_drop_q,
        Q::ZERO,
        layer,
        exclude_owner_id,
    )
    .with_expected_revision(expected_revision);

    query_verified_bearing(surface, probe, requester_id, require_authoritative_source)
}

fn verify_link_polygon_against_surface(
    link: &SupportLink,
    child_owner_id: u64,
    surface: &dyn SiteSurface,
    policy: &BearingGraphPolicy,
) -> Result<(Vec<SurfaceBearingTrace>, Q, Q), SiteError> {
    let sample_pts = sample_polygon_perimeter_q(&link.bearing_polygon, policy.surface_sample_step_q);
    let mut traces = Vec::with_capacity(sample_pts.len());
    let mut worst_gap_q = Q::ZERO;
    let mut min_hit_y_q = Q::MAX;

    for pt in sample_pts {
        let hit = verify_surface_bearing_hit(
            surface,
            pt,
            link.socket_y_q,
            policy.max_surface_probe_drop_q,
            policy.surface_layer,
            child_owner_id,
            policy.expected_revision,
            &link.child_id,
            policy.require_authoritative_source,
        )?;
        let signed_delta_q = Q(link.socket_y_q.0.saturating_sub(hit.y_q.0));
        let air_gap_q = Q(signed_delta_q.0.max(0));
        if air_gap_q > policy.max_air_gap_q {
            return Err(SiteError::UnsupportedBearing {
                id: link.child_id.clone(),
                reason: format!(
                    "bedrock/surface bearing air gap {:.1} mm at ({:.3}, {:.3}) exceeds {:.1} mm limit",
                    air_gap_q.to_meters() * 1000.0,
                    pt.x_q.to_meters(),
                    pt.z_q.to_meters(),
                    policy.max_air_gap_q.to_meters() * 1000.0
                ),
            });
        }
        if air_gap_q > worst_gap_q {
            worst_gap_q = air_gap_q;
        }
        if hit.y_q < min_hit_y_q {
            min_hit_y_q = hit.y_q;
        }
        traces.push(SurfaceBearingTrace {
            point_xz: pt,
            probe_y_q: link.socket_y_q,
            hit_y_q: hit.y_q,
            signed_delta_q,
            air_gap_q,
            hit_source: hit.hit_source,
            layer: hit.layer,
            owner_id: hit.owner_id,
            material: hit.material,
            solid_thickness_q: hit.solid_thickness_q,
        });
    }

    if min_hit_y_q == Q::MAX {
        min_hit_y_q = link.socket_y_q;
    }

    Ok((traces, worst_gap_q, min_hit_y_q))
}

/// Sample every vertex and edge of a quantized polygon at spacing `<= step_q`.
pub(crate) fn sample_polygon_perimeter_q(poly: &[PointQ], step_q: Q) -> Vec<PointQ> {
    let n = poly.len();
    if n == 0 {
        return Vec::new();
    }
    let step_m = step_q.to_meters().max(0.05);
    let mut out = Vec::with_capacity(n * 4);
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        let len_m = a.distance_m(b);
        let segs = (len_m / step_m).ceil().max(1.0) as usize;
        for k in 0..segs {
            let pt = lerp_point_q(a, b, k, segs);
            if out.last() != Some(&pt) {
                out.push(pt);
            }
        }
    }
    out
}

/// Deterministic fixed-point interpolation along segment `[a, b]` at `num / den`.
#[inline]
pub(crate) fn lerp_point_q(a: PointQ, b: PointQ, num: usize, den: usize) -> PointQ {
    if num == 0 || den == 0 {
        return a;
    }
    if num >= den {
        return b;
    }
    let ax = i128::from(a.x_q.0);
    let az = i128::from(a.z_q.0);
    let dx = i128::from(b.x_q.0) - ax;
    let dz = i128::from(b.z_q.0) - az;
    let n = i128::try_from(num).unwrap_or(0);
    let d = i128::try_from(den).unwrap_or(1);
    let x = ax + (dx * n + if dx >= 0 { d / 2 } else { -(d / 2) }) / d;
    let z = az + (dz * n + if dz >= 0 { d / 2 } else { -(d / 2) }) / d;
    PointQ::from_raw(x as i64, z as i64)
}

const fn bearing_source_for_support_kind(kind: SupportKind) -> BearingSourceKind {
    match kind {
        SupportKind::BedrockAnchor => BearingSourceKind::NaturalColumn,
        SupportKind::TerracePlinth => BearingSourceKind::MasonryPlinth,
        SupportKind::ArcadeDeck => BearingSourceKind::ArcadeDeck,
        SupportKind::BridgeSeat => BearingSourceKind::BridgeStructure,
        SupportKind::CourtyardDeck
        | SupportKind::TowerPodium
        | SupportKind::TowerShaft
        | SupportKind::SpireMount
        | SupportKind::MechanismMount => BearingSourceKind::StructuralDeck,
    }
}

// ---------------------------------------------------------------------------
// Exact Integer Polygon-in-Polygon Containment (Convex & Concave Simple Polygons)
// ---------------------------------------------------------------------------

/// Return `true` iff simple quantized polygon `inner` is completely contained inside (or on the
/// boundary of) simple quantized polygon `outer`, using exact integer arithmetic across both
/// convex and concave polygons.
pub fn polygon_contained_in_polygon_q(inner: &[PointQ], outer: &[PointQ]) -> bool {
    let n_in = inner.len();
    let n_out = outer.len();
    if n_in < 3 || n_out < 3 {
        return false;
    }

    // 1. Every vertex of `inner` must lie inside or on the boundary of `outer`.
    for &v in inner {
        if !point_in_polygon_q(v, outer) {
            return false;
        }
    }

    // 2. No edge of `inner` may strictly cross any edge of `outer`, and every edge midpoint
    //    (including sub-segments induced when an `outer` vertex touches an `inner` edge) must
    //    lie inside or on the boundary of `outer` (using exact 2x scaled `i128` coordinates).
    for i in 0..n_in {
        let a = inner[i];
        let b = inner[(i + 1) % n_in];

        // Exact midpoint of `(a, b)` in 2x scaled integer space.
        if !exact_midpoint_in_polygon_q(a, b, outer) {
            return false;
        }

        // Collect all `outer` vertices lying strictly on segment `(a, b)` and reject proper crossings.
        let mut split_pts: Vec<(u128, PointQ)> = Vec::new();
        for j in 0..n_out {
            let c = outer[j];
            let d = outer[(j + 1) % n_out];

            let o1 = orient_2d_q(a, b, c);
            let o2 = orient_2d_q(a, b, d);
            let o3 = orient_2d_q(c, d, a);
            let o4 = orient_2d_q(c, d, b);

            // Strict proper crossing: edge `(a, b)` exits `outer` across `(c, d)`.
            if o1 != 0 && o2 != 0 && o1 != o2 && o3 != 0 && o4 != 0 && o3 != o4 {
                return false;
            }

            if o1 == 0 && c != a && c != b && on_closed_segment_q(a, b, c) {
                split_pts.push((a.distance_sq_q(c), c));
            }
        }

        if !split_pts.is_empty() {
            split_pts.sort_by_key(|&(d2, _)| d2);
            split_pts.dedup_by_key(|&mut (_, p)| p);
            let mut prev = a;
            for (_, split_p) in split_pts {
                if !exact_midpoint_in_polygon_q(prev, split_p, outer) {
                    return false;
                }
                prev = split_p;
            }
            if !exact_midpoint_in_polygon_q(prev, b, outer) {
                return false;
            }
        }
    }

    true
}

/// Containment test permitting a small horizontal cantilever tolerance `tol_q >= 0`.
fn polygon_contained_with_tolerance_q(inner: &[PointQ], outer: &[PointQ], tol_q: Q) -> bool {
    if tol_q.0 <= 0 {
        return polygon_contained_in_polygon_q(inner, outer);
    }
    let tol_m = tol_q.to_meters();
    for &v in inner {
        if !point_in_polygon_q(v, outer) && point_to_polygon_edge_distance_m(v, outer) > tol_m + 1e-9
        {
            return false;
        }
    }
    true
}

fn point_to_polygon_edge_distance_m(pt: PointQ, poly: &[PointQ]) -> f64 {
    let p = pt.to_meters();
    let n = poly.len();
    let mut best = f64::INFINITY;
    for i in 0..n {
        let a = poly[i].to_meters();
        let b = poly[(i + 1) % n].to_meters();
        let vx = b[0] - a[0];
        let vz = b[1] - a[1];
        let l2 = vx * vx + vz * vz;
        let t = if l2 > 1e-12 {
            (((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / l2).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let dx = p[0] - (a[0] + t * vx);
        let dz = p[1] - (a[1] + t * vz);
        let d = dx.hypot(dz);
        if d < best {
            best = d;
        }
    }
    best
}

#[inline]
fn on_closed_segment_q(a: PointQ, b: PointQ, p: PointQ) -> bool {
    let min_x = a.x_q.min(b.x_q);
    let max_x = a.x_q.max(b.x_q);
    let min_z = a.z_q.min(b.z_q);
    let max_z = a.z_q.max(b.z_q);
    p.x_q >= min_x && p.x_q <= max_x && p.z_q >= min_z && p.z_q <= max_z
}

/// Exact integer point-in-polygon check for the midpoint `(a + b) / 2` in 2x scaled `i128` space.
fn exact_midpoint_in_polygon_q(a: PointQ, b: PointQ, poly: &[PointQ]) -> bool {
    let mx = i128::from(a.x_q.0) + i128::from(b.x_q.0);
    let mz = i128::from(a.z_q.0) + i128::from(b.z_q.0);
    let n = poly.len();
    let mut winding: i32 = 0;

    for i in 0..n {
        let p0 = poly[i];
        let p1 = poly[(i + 1) % n];
        let ax = 2_i128 * i128::from(p0.x_q.0);
        let az = 2_i128 * i128::from(p0.z_q.0);
        let bx = 2_i128 * i128::from(p1.x_q.0);
        let bz = 2_i128 * i128::from(p1.z_q.0);

        let o = orient_2d_i128(ax, az, bx, bz, mx, mz);
        if o == 0
            && mx >= ax.min(bx)
            && mx <= ax.max(bx)
            && mz >= az.min(bz)
            && mz <= az.max(bz)
        {
            return true;
        }
        if az <= mz {
            if bz > mz && o > 0 {
                winding += 1;
            }
        } else if bz <= mz && o < 0 {
            winding -= 1;
        }
    }
    winding != 0
}

#[inline]
fn orient_2d_i128(ax: i128, az: i128, bx: i128, bz: i128, cx: i128, cz: i128) -> i8 {
    let dx1 = bx - ax;
    let dz1 = bz - az;
    let dx2 = cx - ax;
    let dz2 = cz - az;
    // Use checked multiplication first; fall back to sign-magnitude comparison for extreme ranges.
    if let (Some(p1), Some(p2)) = (dx1.checked_mul(dz2), dz1.checked_mul(dx2)) {
        return match p1.cmp(&p2) {
            std::cmp::Ordering::Greater => 1,
            std::cmp::Ordering::Less => -1,
            std::cmp::Ordering::Equal => 0,
        };
    }
    let s1 = dx1.signum() * dz2.signum();
    let s2 = dz1.signum() * dx2.signum();
    if s1 > s2 {
        return 1;
    }
    if s1 < s2 {
        return -1;
    }
    if s1 == 0 {
        return 0;
    }
    let m1 = (dx1.unsigned_abs() as f64) * (dz2.unsigned_abs() as f64);
    let m2 = (dz1.unsigned_abs() as f64) * (dx2.unsigned_abs() as f64);
    let ord = if s1 > 0 {
        m1.total_cmp(&m2)
    } else {
        m2.total_cmp(&m1)
    };
    match ord {
        std::cmp::Ordering::Greater => 1,
        std::cmp::Ordering::Less => -1,
        std::cmp::Ordering::Equal => 0,
    }
}

// ---------------------------------------------------------------------------
// Canonical Digest
// ---------------------------------------------------------------------------

fn compute_bearing_graph_digest(
    summary: &SupportGraphSummary,
    audits: &[SupportEdgeAudit],
    max_air_gap_q: Q,
    observed_sources: &[BearingSourceKind],
) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(V07_BEARING_GRAPH_DOMAIN_TAG);
    h.update(&V07_BEARING_GRAPH_SCHEMA_VERSION.to_le_bytes());
    h.update(&summary.max_depth.to_le_bytes());
    h.update(&(summary.link_count as u64).to_le_bytes());
    h.update(&max_air_gap_q.0.to_le_bytes());

    h.update(&(summary.topological_order.len() as u64).to_le_bytes());
    for id in &summary.topological_order {
        h.update(&(id.len() as u64).to_le_bytes());
        h.update(id.as_bytes());
    }

    h.update(&(observed_sources.len() as u64).to_le_bytes());
    for src in observed_sources {
        h.update(&[src.as_u8()]);
    }

    h.update(&(audits.len() as u64).to_le_bytes());
    for audit in audits {
        h.update(&(audit.child_id.len() as u64).to_le_bytes());
        h.update(audit.child_id.as_bytes());
        h.update(&(audit.parent_id.len() as u64).to_le_bytes());
        h.update(audit.parent_id.as_bytes());
        h.update(&[audit.kind.as_u8()]);
        h.update(&audit.socket_y_q.0.to_le_bytes());
        h.update(&audit.parent_deck_y_q.0.to_le_bytes());
        h.update(&audit.air_gap_q.0.to_le_bytes());
        h.update(&[u8::from(audit.polygon_contained_in_parent)]);
        h.update(&[u8::from(audit.verified_against_surface)]);
        h.update(&(audit.bearing_sources.len() as u64).to_le_bytes());
        for src in &audit.bearing_sources {
            h.update(&[src.as_u8()]);
        }
    }
    h.finalize()
}
