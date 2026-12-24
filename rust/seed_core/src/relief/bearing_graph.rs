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


// ===========================================================================
// M2-07: Building Footprint Bearing Graph, Zero-Float Pad Grading, Door Aprons
// and Godot `NavigationServer3D` Parity Descriptors (Astra Master Blueprint 4.4)
// ===========================================================================
//
// Pad elevations are solved strictly against authoritative `structural_height_q()`
// ground (curbs, gutters, sidewalks, terraces). Bounded cosmetic micro relief
// (`cosmetic_delta_mm`, `+-12 mm`) is carried for diagnostics only and NEVER enters
// the pad, footing, stoop, apron, or navigation solve.
//
// Hard acceptance invariants produced by [`solve_building_bearing`] and re-verified
// independently by [`audit_building_bearing`]:
// - 0 floating corners: every footprint perimeter contact (all corners included) is
//   grounded flush, by a bounded masonry plinth skirt, by stepped retaining terraces,
//   or embedded into a bounded cut.
// - 0 giant plinths: exposed fill beyond `max_exposed_plinth_q` is only accepted when
//   articulated into >= 2 stepped retaining terrace tiers (each <= `max_terrace_rise_q`),
//   and total fill beyond `max_retaining_depth_q` is rejected outright.
// - 0 blocked doors: every declared door owns an unobstructed apron (stoop / ramp +
//   landing) that ends on street circulation (sidewalk / plaza / frontage / ...) within
//   riser, threshold, and ramp-grade limits.
// - 0 door-pillar / street-prop overlaps, tested with exact integer clearance polygons.

use crate::relief::micro_surface::SurfaceCell;
use crate::relief::site_contract::segments_intersect_q;
use crate::relief::street_section::{MAX_COSMETIC_DETAIL_MM, RoadSurfaceSample, SurfaceZone};
use crate::relief::types::Q_PER_MM;

/// Frozen schema identifier for M2-07 building bearing solutions.
pub const M2_07_BEARING_SCHEMA: &str = "m2_07_building_bearing_v1";
/// Frozen schema identifier for M2-07 navigation parity descriptors.
pub const M2_07_NAV_SCHEMA: &str = "m2_07_bearing_nav_v1";
/// Exposed plinth skirt above which stepped retaining terraces become mandatory (`450 mm`).
pub const M2_07_MAX_EXPOSED_PLINTH_Q: Q = Q(900);
/// Maximum visible rise of a single stepped retaining terrace tier (`600 mm`).
pub const M2_07_MAX_TERRACE_RISE_Q: Q = Q(1_200);
/// Horizontal tread / outset of each stepped retaining terrace tier (`400 mm`).
pub const M2_07_TERRACE_TREAD_Q: Q = Q(800);
/// Maximum total fill (exposed foundation depth) accepted even with terraces (`2.4 m`).
pub const M2_07_MAX_RETAINING_DEPTH_Q: Q = Q(4_800);
/// Maximum cut depth into uphill structural ground (`2.4 m`).
pub const M2_07_MAX_CUT_DEPTH_Q: Q = Q(4_800);
/// Maximum stoop riser height (`180 mm`).
pub const M2_07_MAX_RISER_Q: Q = Q(360);
/// Stoop tread depth (`300 mm`).
pub const M2_07_TREAD_Q: Q = Q(600);
/// Maximum single threshold step at a door sill (`150 mm`, curb-like).
pub const M2_07_MAX_THRESHOLD_STEP_Q: Q = Q(300);
/// Maximum total stoop rise between door sill and street landing (`1.2 m`).
pub const M2_07_MAX_STOOP_RISE_Q: Q = Q(2_400);
/// Maximum accessible ramp grade in permille (`1:12`).
pub const M2_07_MAX_RAMP_GRADE_PERMILLE: i64 = 83;
/// Minimum door apron depth measured outward from the sill line (`1.2 m`).
pub const M2_07_MIN_APRON_DEPTH_Q: Q = Q(2_400);
/// Minimum flat landing beyond the last stoop riser (`0.9 m`).
pub const M2_07_LANDING_DEPTH_Q: Q = Q(1_800);
/// Apron side clearance margin beyond each door jamb (`150 mm`).
pub const M2_07_APRON_SIDE_MARGIN_Q: Q = Q(300);
/// Masonry joint kept between terrace strips and door apron clearance volumes (`50 mm`).
pub const M2_07_TERRACE_APRON_JOINT_Q: Q = Q(100);
/// Perimeter contact sampling step (`0.5 m`).
pub const M2_07_PERIMETER_STEP_Q: Q = Q(1_000);
/// Footing embedment below the lower of pad and structural ground (`200 mm`).
pub const M2_07_FOOTING_EMBED_Q: Q = Q(400);
/// Inset from the sill line where landing verification samples begin (`100 mm`).
pub const M2_07_LANDING_INSET_Q: Q = Q(200);
/// Landing verification sampling step (`250 mm`).
pub const M2_07_LANDING_SAMPLE_STEP_Q: Q = Q(500);
/// Exterior wall thickness emitted as navigation obstruction (`300 mm`).
pub const M2_07_WALL_THICKNESS_Q: Q = Q(600);
/// Interior navigation probe depth measured inward from the wall face (`1.0 m`).
pub const M2_07_INTERIOR_PROBE_Q: Q = Q(2_000);
/// Default navigation obstruction height for walls and props (`3.5 m`).
pub const M2_07_OBSTRUCTION_HEIGHT_Q: Q = Q(7_000);
/// Navigation obstruction base drop below the surface it carves (`0.5 m`).
pub const M2_07_OBSTRUCTION_DROP_Q: Q = Q(1_000);

// ---------------------------------------------------------------------------
// Structural ground field
// ---------------------------------------------------------------------------

/// Authoritative structural ground sample. Only `structural_q` participates in grading.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct StructuralGroundSample {
    /// Authoritative structural elevation (`structural_height_q()`).
    pub structural_q: Q,
    /// Bounded cosmetic micro detail in mm (diagnostic only, never graded).
    pub cosmetic_delta_mm: i16,
    /// Frozen semantic surface zone at this sample.
    pub zone: SurfaceZone,
}

impl StructuralGroundSample {
    #[inline]
    pub const fn new(structural_q: Q, zone: SurfaceZone) -> Self {
        Self {
            structural_q,
            cosmetic_delta_mm: 0,
            zone,
        }
    }

    #[inline]
    pub const fn with_cosmetic(mut self, cosmetic_delta_mm: i16) -> Self {
        self.cosmetic_delta_mm = cosmetic_delta_mm;
        self
    }

    /// Render elevation (`structural + clamp(cosmetic)`); never used by the bearing solver.
    #[inline]
    pub fn render_height_q(self) -> Q {
        let c = self
            .cosmetic_delta_mm
            .clamp(-MAX_COSMETIC_DETAIL_MM, MAX_COSMETIC_DETAIL_MM);
        self.structural_q.saturating_add(Q(i64::from(c) * Q_PER_MM))
    }
}

impl From<RoadSurfaceSample> for StructuralGroundSample {
    fn from(s: RoadSurfaceSample) -> Self {
        Self {
            structural_q: s.structural_height_q(),
            cosmetic_delta_mm: s.cosmetic_delta_mm,
            zone: s.zone,
        }
    }
}

impl From<SurfaceCell> for StructuralGroundSample {
    fn from(c: SurfaceCell) -> Self {
        Self {
            structural_q: c.structural_height_q(),
            cosmetic_delta_mm: c.cosmetic_delta_mm,
            zone: c.zone,
        }
    }
}

/// Queryable authoritative structural ground (street sections, terraces, graded lots).
pub trait StructuralGroundField {
    /// Sample structural ground at `point`; `None` means no authoritative ground exists.
    fn sample_structural(&self, point: PointQ) -> Option<StructuralGroundSample>;
}

/// Closure adapter implementing [`StructuralGroundField`].
pub struct FnStructuralGround<F>(pub F);

impl<F> StructuralGroundField for FnStructuralGround<F>
where
    F: Fn(PointQ) -> Option<StructuralGroundSample>,
{
    #[inline]
    fn sample_structural(&self, point: PointQ) -> Option<StructuralGroundSample> {
        (self.0)(point)
    }
}

/// True iff `zone` is pedestrian street circulation that a door apron may connect to.
#[inline]
pub const fn is_circulation_zone(zone: SurfaceZone) -> bool {
    matches!(
        zone,
        SurfaceZone::Sidewalk
            | SurfaceZone::Frontage
            | SurfaceZone::Plaza
            | SurfaceZone::Quay
            | SurfaceZone::Crossing
            | SurfaceZone::Stairs
            | SurfaceZone::Bridge
            | SurfaceZone::Trail
    )
}

// ---------------------------------------------------------------------------
// Inputs: obstacles, doors, building specs, policy
// ---------------------------------------------------------------------------

/// Classification of a structural clearance obstacle.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ClearanceKind {
    Pillar,
    Column,
    StreetProp,
    Lamp,
    Bollard,
    Tree,
    Bench,
    Building,
    Wall,
}

impl ClearanceKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Pillar => "pillar",
            Self::Column => "column",
            Self::StreetProp => "street_prop",
            Self::Lamp => "lamp",
            Self::Bollard => "bollard",
            Self::Tree => "tree",
            Self::Bench => "bench",
            Self::Building => "building",
            Self::Wall => "wall",
        }
    }
}

/// Exact integer XZ clearance footprint of a pillar, prop, tree, or neighbouring structure.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ClearanceObstacle {
    pub obstacle_id: String,
    pub kind: ClearanceKind,
    pub polygon: Vec<PointQ>,
    pub height_q: Q,
}

impl ClearanceObstacle {
    /// Octagon circumscribing a disk of `radius_q` centred at `center` (conservative clearance).
    pub fn disk(
        obstacle_id: impl Into<String>,
        kind: ClearanceKind,
        center: PointQ,
        radius_q: Q,
        height_q: Q,
    ) -> Self {
        let r = radius_q.0.max(1) as f64 / (std::f64::consts::PI / 8.0).cos();
        let mut polygon = Vec::with_capacity(8);
        for k in 0..8 {
            let a = std::f64::consts::PI / 8.0 + f64::from(k) * std::f64::consts::PI / 4.0;
            polygon.push(PointQ::from_raw(
                center.x_q.0 + (r * a.cos()).round() as i64,
                center.z_q.0 + (r * a.sin()).round() as i64,
            ));
        }
        Self {
            obstacle_id: obstacle_id.into(),
            kind,
            polygon,
            height_q,
        }
    }

    /// Axis-aligned rectangular clearance footprint.
    pub fn rect(
        obstacle_id: impl Into<String>,
        kind: ClearanceKind,
        min: PointQ,
        max: PointQ,
        height_q: Q,
    ) -> Self {
        Self {
            obstacle_id: obstacle_id.into(),
            kind,
            polygon: vec![
                min,
                PointQ::new(max.x_q, min.z_q),
                max,
                PointQ::new(min.x_q, max.z_q),
            ],
            height_q,
        }
    }

    fn validate(&self) -> Result<(), BearingGradingError> {
        if self.obstacle_id.trim().is_empty() {
            return Err(BearingGradingError::InvalidSpec {
                id: "obstacle".to_string(),
                reason: "obstacle_id cannot be empty".to_string(),
            });
        }
        validate_polygon_q(&self.obstacle_id, &self.polygon).map_err(|e| {
            BearingGradingError::InvalidSpec {
                id: self.obstacle_id.clone(),
                reason: e.to_string(),
            }
        })
    }
}

/// Declared building entrance whose sill lies on a footprint edge.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DoorSpec {
    pub door_id: String,
    /// Index into [`BuildingBearingSpec::footprints`].
    pub footprint_index: usize,
    /// Door centre on the footprint boundary (sill line midpoint).
    pub sill_xz: PointQ,
    /// Clear opening width between jambs.
    pub width_q: Q,
}

impl DoorSpec {
    pub fn new(door_id: impl Into<String>, footprint_index: usize, sill_xz: PointQ, width_q: Q) -> Self {
        Self {
            door_id: door_id.into(),
            footprint_index,
            sill_xz,
            width_q,
        }
    }
}

/// One building (or architectural complex) seated on a single shared pad elevation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BuildingBearingSpec {
    pub building_id: String,
    /// Ground-floor footprint polygons (one for a building, one per module for a complex).
    pub footprints: Vec<Vec<PointQ>>,
    pub doors: Vec<DoorSpec>,
    /// Architectural raised-floor upstand of door sills above street (`0` = flush entries).
    #[serde(default)]
    pub min_sill_upstand_q: Q,
}

impl BuildingBearingSpec {
    pub fn single(building_id: impl Into<String>, footprint: Vec<PointQ>, doors: Vec<DoorSpec>) -> Self {
        Self {
            building_id: building_id.into(),
            footprints: vec![footprint],
            doors,
            min_sill_upstand_q: Q::ZERO,
        }
    }

    #[inline]
    pub fn with_sill_upstand(mut self, upstand_q: Q) -> Self {
        self.min_sill_upstand_q = upstand_q;
        self
    }

    fn validate(&self) -> Result<(), BearingGradingError> {
        let id = &self.building_id;
        let invalid = |reason: String| BearingGradingError::InvalidSpec {
            id: id.clone(),
            reason,
        };
        if id.trim().is_empty() {
            return Err(invalid("building_id cannot be empty".to_string()));
        }
        if self.footprints.is_empty() {
            return Err(invalid("at least one footprint is required".to_string()));
        }
        for (fi, fp) in self.footprints.iter().enumerate() {
            validate_polygon_q(&format!("{id}#fp{fi}"), fp).map_err(|e| invalid(e.to_string()))?;
        }
        if self.min_sill_upstand_q.0 < 0 || self.min_sill_upstand_q > M2_07_MAX_STOOP_RISE_Q {
            return Err(invalid(format!(
                "min_sill_upstand_q {} outside [0, {}]",
                self.min_sill_upstand_q.0, M2_07_MAX_STOOP_RISE_Q.0
            )));
        }
        let mut seen = BTreeSet::new();
        for d in &self.doors {
            if d.door_id.trim().is_empty() || !seen.insert(d.door_id.as_str()) {
                return Err(invalid(format!("duplicate or empty door id '{}'", d.door_id)));
            }
            if d.footprint_index >= self.footprints.len() {
                return Err(invalid(format!(
                    "door '{}' references missing footprint {}",
                    d.door_id, d.footprint_index
                )));
            }
            if d.width_q.0 <= 0 {
                return Err(invalid(format!("door '{}' width must be > 0", d.door_id)));
            }
        }
        Ok(())
    }
}

/// Grading policy for [`solve_building_bearing`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BuildingGradingPolicy {
    pub max_air_gap_q: Q,
    pub max_exposed_plinth_q: Q,
    pub max_terrace_rise_q: Q,
    pub terrace_tread_q: Q,
    pub max_retaining_depth_q: Q,
    pub max_cut_depth_q: Q,
    pub max_riser_q: Q,
    pub tread_q: Q,
    pub max_threshold_step_q: Q,
    pub max_stoop_rise_q: Q,
    pub max_ramp_grade_permille: i64,
    /// Prefer an accessible ramp over steps whenever the ramp grade limit can be met.
    pub prefer_ramp: bool,
    pub min_apron_depth_q: Q,
    pub landing_depth_q: Q,
    pub apron_side_margin_q: Q,
    pub perimeter_step_q: Q,
    pub footing_embed_q: Q,
}

impl Default for BuildingGradingPolicy {
    fn default() -> Self {
        Self {
            max_air_gap_q: V07_MAX_BEARING_GAP_Q,
            max_exposed_plinth_q: M2_07_MAX_EXPOSED_PLINTH_Q,
            max_terrace_rise_q: M2_07_MAX_TERRACE_RISE_Q,
            terrace_tread_q: M2_07_TERRACE_TREAD_Q,
            max_retaining_depth_q: M2_07_MAX_RETAINING_DEPTH_Q,
            max_cut_depth_q: M2_07_MAX_CUT_DEPTH_Q,
            max_riser_q: M2_07_MAX_RISER_Q,
            tread_q: M2_07_TREAD_Q,
            max_threshold_step_q: M2_07_MAX_THRESHOLD_STEP_Q,
            max_stoop_rise_q: M2_07_MAX_STOOP_RISE_Q,
            max_ramp_grade_permille: M2_07_MAX_RAMP_GRADE_PERMILLE,
            prefer_ramp: false,
            min_apron_depth_q: M2_07_MIN_APRON_DEPTH_Q,
            landing_depth_q: M2_07_LANDING_DEPTH_Q,
            apron_side_margin_q: M2_07_APRON_SIDE_MARGIN_Q,
            perimeter_step_q: M2_07_PERIMETER_STEP_Q,
            footing_embed_q: M2_07_FOOTING_EMBED_Q,
        }
    }
}

impl BuildingGradingPolicy {
    pub fn validate(&self) -> Result<(), BearingGradingError> {
        let bad = |field: &str, reason: &str| BearingGradingError::InvalidSpec {
            id: format!("building_grading_policy.{field}"),
            reason: reason.to_string(),
        };
        if self.max_air_gap_q.0 < 0 || self.max_air_gap_q > V07_MAX_BEARING_GAP_Q {
            return Err(bad("max_air_gap_q", "must lie in [0, 25 mm]"));
        }
        if self.max_exposed_plinth_q < self.max_air_gap_q {
            return Err(bad("max_exposed_plinth_q", "must be >= max_air_gap_q"));
        }
        if self.max_terrace_rise_q.0 <= 0 || self.terrace_tread_q.0 <= 0 {
            return Err(bad("terrace", "terrace rise and tread must be > 0"));
        }
        if self.max_retaining_depth_q < self.max_exposed_plinth_q || self.max_cut_depth_q.0 < 0 {
            return Err(bad("max_retaining_depth_q", "retaining depth must cover the plinth bound"));
        }
        if self.max_riser_q.0 <= 0 || self.max_riser_q > AVATAR_STEP_LIMIT_Q {
            return Err(bad("max_riser_q", "riser must lie in (0, 300 mm]"));
        }
        if self.tread_q.0 <= 0 || self.landing_depth_q.0 <= 0 || self.min_apron_depth_q.0 <= 0 {
            return Err(bad("apron", "tread, landing, and apron depths must be > 0"));
        }
        if self.max_threshold_step_q.0 < 0 || self.max_threshold_step_q > AVATAR_STEP_LIMIT_Q {
            return Err(bad("max_threshold_step_q", "must lie in [0, 300 mm]"));
        }
        if self.max_stoop_rise_q.0 < 0 || self.max_ramp_grade_permille <= 0 {
            return Err(bad("stoop", "stoop rise must be >= 0 and ramp grade > 0"));
        }
        if self.perimeter_step_q.0 <= 0 || self.apron_side_margin_q.0 < 0 || self.footing_embed_q.0 < 0 {
            return Err(bad("sampling", "perimeter step must be > 0, margins >= 0"));
        }
        Ok(())
    }
}

/// Avatar single-step limit mirrored from `relief::types::AVATAR_MAX_STEP_Q` (`300 mm`).
const AVATAR_STEP_LIMIT_Q: Q = crate::relief::types::AVATAR_MAX_STEP_Q;

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/// Reason a declared door was rejected as blocked.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DoorBlockReason {
    /// Apron clearance volume intersects a pillar, prop, tree, or neighbouring structure.
    ObstacleOverlap,
    /// Apron landing does not end on pedestrian street / plaza circulation.
    NoCirculation,
    /// Apron landing structural ground varies beyond the threshold step limit.
    LandingUneven,
    /// Apron opens into one of the building's own footprints (internal face door).
    IntoOwnFootprint,
    /// Door sill cannot reach the street within stoop rise limits.
    RiseExceeded,
}

/// Errors produced by the M2-07 building bearing solver.
#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum BearingGradingError {
    #[error("invalid bearing spec '{id}': {reason}")]
    InvalidSpec { id: String, reason: String },

    #[error("no structural ground under '{id}' at ({x_q}, {z_q}) Q")]
    GroundMissing { id: String, x_q: i64, z_q: i64 },

    #[error("giant exposed plinth on '{id}': fill {fill_q} Q exceeds retaining depth {limit_q} Q")]
    GiantPlinth { id: String, fill_q: i64, limit_q: i64 },

    #[error("excessive cut on '{id}': {cut_q} Q exceeds {limit_q} Q")]
    ExcessiveCut { id: String, cut_q: i64, limit_q: i64 },

    #[error("door '{door_id}' of '{building_id}' is not on its footprint boundary")]
    DoorNotOnFootprint { building_id: String, door_id: String },

    #[error("doors of '{building_id}' cannot share one pad: feasible range [{lo_q}, {hi_q}] Q")]
    DoorsIrreconcilable { building_id: String, lo_q: i64, hi_q: i64 },

    #[error("door '{door_id}' of '{building_id}' blocked ({reason:?}): {detail}")]
    DoorBlocked {
        building_id: String,
        door_id: String,
        reason: DoorBlockReason,
        detail: String,
    },

    #[error("retaining terrace of '{building_id}' overlaps obstacle '{obstacle_id}'")]
    TerraceObstructed {
        building_id: String,
        obstacle_id: String,
    },
}

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------

/// How a perimeter contact transfers load to structural ground.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FootingKind {
    /// Pad meets ground within the `25 mm` air-gap bound.
    Flush,
    /// Bounded masonry plinth skirt (`<= max_exposed_plinth_q`).
    Plinth,
    /// Pad below structural ground (bounded cut, no visible plinth).
    Embedded,
    /// Fill articulated into >= 2 stepped retaining terrace tiers.
    SteppedRetaining,
    /// Deep cut retained by >= 2 stepped retaining terrace tiers.
    CutRetaining,
}

impl FootingKind {
    pub const fn code(self) -> u8 {
        match self {
            Self::Flush => 0,
            Self::Plinth => 1,
            Self::Embedded => 2,
            Self::SteppedRetaining => 3,
            Self::CutRetaining => 4,
        }
    }
}

/// Perimeter contact node of the building bearing graph.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct BearingContact {
    pub footprint_index: u32,
    pub edge_index: u32,
    pub point: PointQ,
    pub is_corner: bool,
    /// Authoritative structural ground (`structural_height_q()`).
    pub ground_q: Q,
    /// Signed `pad - ground` (positive = fill / exposed, negative = cut).
    pub exposed_q: Q,
    pub footing: FootingKind,
    /// Footing bottom elevation (always `<= ground_q`).
    pub footing_bottom_q: Q,
    /// Number of stepped retaining tiers on this contact's edge (`0` if none).
    pub terrace_tiers: u8,
}

/// Fill (downhill) or cut (uphill) side of a stepped retaining terrace.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TerraceSide {
    Fill,
    Cut,
}

/// One stepped retaining terrace tier platform.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct TerraceTier {
    pub index: u8,
    pub top_y_q: Q,
    pub outset_q: Q,
}

/// Stepped stone retaining terrace generated along one footprint edge.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RetainingTerrace {
    pub terrace_id: String,
    pub footprint_index: u32,
    pub edge_index: u32,
    pub side: TerraceSide,
    pub max_exposure_q: Q,
    pub tier_rise_q: Q,
    pub tiers: Vec<TerraceTier>,
    /// Outset strip polygons (split around door aprons).
    pub strips: Vec<Vec<PointQ>>,
}

/// Door stoop articulation between the sill and the street landing.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StoopKind {
    Flush,
    Threshold,
    Steps,
    Ramp,
}

impl StoopKind {
    pub const fn code(self) -> u8 {
        match self {
            Self::Flush => 0,
            Self::Threshold => 1,
            Self::Steps => 2,
            Self::Ramp => 3,
        }
    }
}

/// Walkable stoop tread (or ramp) patch with per-vertex structural elevation `[x, y, z]`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StoopTread {
    pub index: u8,
    pub y_q: Q,
    pub vertices: Vec<[i64; 3]>,
}

/// Solved, unobstructed door apron.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DoorApronSolution {
    pub door_id: String,
    pub footprint_index: u32,
    pub edge_index: u32,
    pub sill_xz: PointQ,
    pub sill_y_q: Q,
    pub width_q: Q,
    /// Outward unit normal in permille `[x, z]`.
    pub outward_permille: [i32; 2],
    /// Street reference point (`sill + n * min_apron_depth`) and its structural elevation.
    pub street_ref_xz: PointQ,
    pub street_y_q: Q,
    /// Signed `sill - street` (positive = raised entry, negative = sunken entry).
    pub rise_q: Q,
    pub stoop: StoopKind,
    pub riser_count: u8,
    pub riser_q: Q,
    pub ramp_grade_permille: i64,
    pub stoop_run_q: Q,
    pub apron_depth_q: Q,
    /// Full clearance rectangle (opening + margins, sill line to apron depth).
    pub apron_polygon: Vec<PointQ>,
    /// Stoop clearance rectangle (sill line to stoop run); empty for flush/threshold doors.
    pub stoop_polygon: Vec<PointQ>,
    pub landing_polygon: Vec<PointQ>,
    pub treads: Vec<StoopTread>,
    pub landing_zone: SurfaceZone,
    pub landing_max_step_q: Q,
}

/// Complete M2-07 building bearing graph solution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BuildingBearingSolution {
    pub schema: String,
    pub building_id: String,
    pub pad_y_q: Q,
    pub ground_min_q: Q,
    pub ground_max_q: Q,
    pub footprints: Vec<Vec<PointQ>>,
    pub contacts: Vec<BearingContact>,
    pub terraces: Vec<RetainingTerrace>,
    pub doors: Vec<DoorApronSolution>,
    pub max_fill_q: Q,
    pub max_cut_q: Q,
    /// Largest single visible masonry face (plinth skirt or terrace tier rise).
    pub max_exposed_face_q: Q,
    pub floating_corner_count: u32,
    pub blocked_door_count: u32,
    pub overlap_count: u32,
    pub digest_hex: String,
}

impl BuildingBearingSolution {
    /// Corner contacts only.
    pub fn corners(&self) -> impl Iterator<Item = &BearingContact> {
        self.contacts.iter().filter(|c| c.is_corner)
    }

    /// Export this solution as structural DAG nodes and root links for [`solve_bearing_graph`].
    pub fn support_graph(&self) -> (Vec<SupportNodeSpec>, Vec<SupportLink>) {
        let mut nodes = vec![SupportNodeSpec::bedrock_root(V07_STRUCTURAL_ROOT_ID)];
        let mut links = Vec::with_capacity(self.footprints.len());
        for (fi, fp) in self.footprints.iter().enumerate() {
            let fi_u = fi as u32;
            let mut floor = self.pad_y_q;
            let mut masonry = false;
            for c in self.contacts.iter().filter(|c| c.footprint_index == fi_u) {
                floor = floor.min(c.footing_bottom_q);
                masonry |= !matches!(c.footing, FootingKind::Flush | FootingKind::Embedded);
            }
            let node_id = format!("{}#fp{fi}", self.building_id);
            nodes.push(SupportNodeSpec::structure(node_id.clone(), fp.clone(), floor, self.pad_y_q));
            links.push(SupportLink {
                child_id: node_id,
                parent_id: V07_STRUCTURAL_ROOT_ID.to_string(),
                bearing_polygon: fp.clone(),
                socket_y_q: floor,
                kind: if masonry {
                    SupportKind::TerracePlinth
                } else {
                    SupportKind::BedrockAnchor
                },
            });
        }
        (nodes, links)
    }
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy)]
struct EdgeFrame {
    origin: PointQ,
    t: [f64; 2],
    n: [f64; 2],
}

impl EdgeFrame {
    /// Point at tangent offset `u_q` and outward offset `v_q` (Q units).
    fn at(&self, u_q: f64, v_q: f64) -> PointQ {
        PointQ::from_raw(
            self.origin.x_q.0 + (self.t[0] * u_q + self.n[0] * v_q).round() as i64,
            self.origin.z_q.0 + (self.t[1] * u_q + self.n[1] * v_q).round() as i64,
        )
    }

    fn quad(&self, u0: f64, u1: f64, v0: f64, v1: f64) -> Vec<PointQ> {
        vec![self.at(u0, v0), self.at(u1, v0), self.at(u1, v1), self.at(u0, v1)]
    }
}

fn signed_area2_q(poly: &[PointQ]) -> i128 {
    let n = poly.len();
    let mut acc: i128 = 0;
    for i in 0..n {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        acc += i128::from(a.x_q.0) * i128::from(b.z_q.0) - i128::from(b.x_q.0) * i128::from(a.z_q.0);
    }
    acc
}

/// Edge frame anchored at `origin` with unit tangent along `a -> b` and outward normal.
fn edge_frame(poly: &[PointQ], edge: usize, origin: PointQ) -> EdgeFrame {
    let n = poly.len();
    let a = poly[edge];
    let b = poly[(edge + 1) % n];
    let dx = (b.x_q.0 - a.x_q.0) as f64;
    let dz = (b.z_q.0 - a.z_q.0) as f64;
    let len = dx.hypot(dz).max(1e-9);
    let t = [dx / len, dz / len];
    let nrm = if signed_area2_q(poly) > 0 {
        [t[1], -t[0]]
    } else {
        [-t[1], t[0]]
    };
    EdgeFrame { origin, t, n: nrm }
}

fn edge_len_q(poly: &[PointQ], edge: usize) -> f64 {
    let a = poly[edge];
    let b = poly[(edge + 1) % poly.len()];
    ((b.x_q.0 - a.x_q.0) as f64).hypot((b.z_q.0 - a.z_q.0) as f64)
}

/// Exact integer polygon overlap (shared boundary contact counts as overlap).
pub fn polygons_overlap_q(a: &[PointQ], b: &[PointQ]) -> bool {
    if a.len() < 3 || b.len() < 3 {
        return false;
    }
    for i in 0..a.len() {
        let a1 = a[i];
        let a2 = a[(i + 1) % a.len()];
        for j in 0..b.len() {
            if segments_intersect_q(a1, a2, b[j], b[(j + 1) % b.len()]) {
                return true;
            }
        }
    }
    point_in_polygon_q(a[0], b) || point_in_polygon_q(b[0], a)
}

fn ceil_div(a: i64, b: i64) -> i64 {
    debug_assert!(b > 0);
    if a <= 0 { 0 } else { (a + b - 1) / b }
}

fn sample_ground(
    ground: &dyn StructuralGroundField,
    id: &str,
    p: PointQ,
) -> Result<StructuralGroundSample, BearingGradingError> {
    ground
        .sample_structural(p)
        .ok_or_else(|| BearingGradingError::GroundMissing {
            id: id.to_string(),
            x_q: p.x_q.0,
            z_q: p.z_q.0,
        })
}

/// Locate the footprint edge carrying `sill` (exact integer on-segment test).
fn locate_door_edge(poly: &[PointQ], sill: PointQ) -> Option<usize> {
    let n = poly.len();
    (0..n).find(|&i| {
        let a = poly[i];
        let b = poly[(i + 1) % n];
        orient_2d_q(a, b, sill) == 0
            && sill.x_q >= a.x_q.min(b.x_q)
            && sill.x_q <= a.x_q.max(b.x_q)
            && sill.z_q >= a.z_q.min(b.z_q)
            && sill.z_q <= a.z_q.max(b.z_q)
    })
}

/// Tangent coordinate (Q) of `p` along edge `edge` measured from its start vertex.
fn edge_param_q(poly: &[PointQ], edge: usize, p: PointQ) -> f64 {
    let a = poly[edge];
    let f = edge_frame(poly, edge, a);
    (p.x_q.0 - a.x_q.0) as f64 * f.t[0] + (p.z_q.0 - a.z_q.0) as f64 * f.t[1]
}

fn hex_lower(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut s = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        s.push(char::from(HEX[usize::from(b >> 4)]));
        s.push(char::from(HEX[usize::from(b & 0x0f)]));
    }
    s
}

fn sha256_hex(text: &str) -> String {
    let mut h = Sha256::new();
    h.update(text.as_bytes());
    hex_lower(&h.finalize())
}

// ---------------------------------------------------------------------------
// Solver
// ---------------------------------------------------------------------------

struct DoorFrame<'a> {
    spec: &'a DoorSpec,
    edge: usize,
    frame: EdgeFrame,
    street_ref: PointQ,
    street_y: Q,
}

/// Solve the M2-07 structural bearing graph for one building or architectural complex.
///
/// Pad elevation is chosen deterministically from the authoritative structural ground:
/// 1. door-preferred pad (`max street + upstand`, flush entries), then
/// 2. door-preferred pad clamped into the retaining / cut envelope, then
/// 3. balanced cut/fill midpoint clamped into the shared door rise interval.
///
/// The first candidate satisfying every door rise interval, the retaining depth bound,
/// and the cut bound wins; otherwise a typed error is returned.
pub fn solve_building_bearing(
    spec: &BuildingBearingSpec,
    ground: &dyn StructuralGroundField,
    obstacles: &[ClearanceObstacle],
    policy: &BuildingGradingPolicy,
) -> Result<BuildingBearingSolution, BearingGradingError> {
    policy.validate()?;
    spec.validate()?;
    for o in obstacles {
        o.validate()?;
    }
    let id = spec.building_id.as_str();

    // 1. Perimeter contact nodes (every corner + every `perimeter_step_q` along edges).
    let mut contacts: Vec<BearingContact> = Vec::new();
    for (fi, fp) in spec.footprints.iter().enumerate() {
        let n = fp.len();
        for ei in 0..n {
            let a = fp[ei];
            let b = fp[(ei + 1) % n];
            let segs = (edge_len_q(fp, ei) / policy.perimeter_step_q.0 as f64)
                .ceil()
                .max(1.0) as usize;
            for k in 0..segs {
                let p = lerp_point_q(a, b, k, segs);
                let g = sample_ground(ground, id, p)?;
                contacts.push(BearingContact {
                    footprint_index: fi as u32,
                    edge_index: ei as u32,
                    point: p,
                    is_corner: k == 0,
                    ground_q: g.structural_q,
                    exposed_q: Q::ZERO,
                    footing: FootingKind::Flush,
                    footing_bottom_q: g.structural_q,
                    terrace_tiers: 0,
                });
            }
        }
    }
    let ground_min = contacts.iter().map(|c| c.ground_q).min().unwrap_or(Q::ZERO);
    let ground_max = contacts.iter().map(|c| c.ground_q).max().unwrap_or(Q::ZERO);

    // 2. Door frames and street references (structural ground only).
    let mut doors: Vec<DoorFrame<'_>> = Vec::with_capacity(spec.doors.len());
    let mut sorted_doors: Vec<&DoorSpec> = spec.doors.iter().collect();
    sorted_doors.sort_by(|a, b| a.door_id.cmp(&b.door_id));
    for d in sorted_doors {
        let fp = &spec.footprints[d.footprint_index];
        let edge = locate_door_edge(fp, d.sill_xz).ok_or_else(|| {
            BearingGradingError::DoorNotOnFootprint {
                building_id: id.to_string(),
                door_id: d.door_id.clone(),
            }
        })?;
        let frame = edge_frame(fp, edge, d.sill_xz);
        let street_ref = frame.at(0.0, policy.min_apron_depth_q.0 as f64);
        let street = sample_ground(ground, id, street_ref)?;
        doors.push(DoorFrame {
            spec: d,
            edge,
            frame,
            street_ref,
            street_y: street.structural_q,
        });
    }

    // 3. Pad elevation.
    let mut lo = i64::MIN;
    let mut hi = i64::MAX;
    for d in &doors {
        lo = lo.max(d.street_y.0 - policy.max_stoop_rise_q.0);
        hi = hi.min(d.street_y.0 + policy.max_stoop_rise_q.0);
    }
    if lo > hi {
        return Err(BearingGradingError::DoorsIrreconcilable {
            building_id: id.to_string(),
            lo_q: lo,
            hi_q: hi,
        });
    }
    let fill_of = |p: i64| p - ground_min.0;
    let cut_of = |p: i64| ground_max.0 - p;
    let feasible = |p: i64| {
        p >= lo
            && p <= hi
            && fill_of(p) <= policy.max_retaining_depth_q.0
            && cut_of(p) <= policy.max_cut_depth_q.0
    };
    let mid = (ground_min.0 + ground_max.0).div_euclid(2).clamp(lo, hi);
    let mut candidates: Vec<i64> = Vec::with_capacity(3);
    if let Some(street_max) = doors.iter().map(|d| d.street_y.0).max() {
        let pref = street_max + spec.min_sill_upstand_q.0;
        candidates.push(pref);
        let env_lo = ground_max.0 - policy.max_cut_depth_q.0;
        let env_hi = ground_min.0 + policy.max_retaining_depth_q.0;
        if env_lo <= env_hi {
            candidates.push(pref.clamp(env_lo, env_hi).clamp(lo, hi));
        }
    }
    candidates.push(mid);
    let Some(pad) = candidates.iter().copied().find(|&p| feasible(p)) else {
        if fill_of(mid) > policy.max_retaining_depth_q.0 {
            return Err(BearingGradingError::GiantPlinth {
                id: id.to_string(),
                fill_q: fill_of(mid),
                limit_q: policy.max_retaining_depth_q.0,
            });
        }
        return Err(BearingGradingError::ExcessiveCut {
            id: id.to_string(),
            cut_q: cut_of(mid),
            limit_q: policy.max_cut_depth_q.0,
        });
    };
    let pad_q = Q(pad);

    // 4. Per-edge terrace demand (fill and cut) including the closing corner.
    let mut edge_fill: BTreeMap<(u32, u32), i64> = BTreeMap::new();
    let mut edge_cut: BTreeMap<(u32, u32), i64> = BTreeMap::new();
    for (fi, fp) in spec.footprints.iter().enumerate() {
        let n = fp.len() as u32;
        for ei in 0..n {
            let mut fill = i64::MIN;
            let mut cut = i64::MIN;
            for c in contacts.iter().filter(|c| {
                c.footprint_index == fi as u32
                    && (c.edge_index == ei || (c.is_corner && c.edge_index == (ei + 1) % n))
            }) {
                fill = fill.max(pad - c.ground_q.0);
                cut = cut.max(c.ground_q.0 - pad);
            }
            edge_fill.insert((fi as u32, ei), fill);
            edge_cut.insert((fi as u32, ei), cut);
        }
    }
    let tiers_for = |exposure: i64| -> i64 {
        if exposure > policy.max_exposed_plinth_q.0 {
            ceil_div(exposure, policy.max_terrace_rise_q.0).max(2)
        } else {
            0
        }
    };

    // 5. Classify every contact footing.
    let mut max_fill = i64::MIN;
    let mut max_cut = i64::MIN;
    let mut max_face = 0_i64;
    for c in &mut contacts {
        let e = pad - c.ground_q.0;
        max_fill = max_fill.max(e);
        max_cut = max_cut.max(-e);
        c.exposed_q = Q(e);
        c.footing_bottom_q = Q(pad.min(c.ground_q.0) - policy.footing_embed_q.0);
        let key = (c.footprint_index, c.edge_index);
        c.footing = if e.abs() <= policy.max_air_gap_q.0 {
            FootingKind::Flush
        } else if e > 0 && e <= policy.max_exposed_plinth_q.0 {
            FootingKind::Plinth
        } else if e > 0 {
            FootingKind::SteppedRetaining
        } else if -e <= policy.max_exposed_plinth_q.0 {
            FootingKind::Embedded
        } else {
            FootingKind::CutRetaining
        };
        let tiers = match c.footing {
            FootingKind::SteppedRetaining => tiers_for(edge_fill[&key].max(e)),
            FootingKind::CutRetaining => tiers_for(edge_cut[&key].max(-e)),
            _ => 0,
        };
        c.terrace_tiers = u8::try_from(tiers).unwrap_or(u8::MAX);
        let face = match c.footing {
            FootingKind::Plinth => e,
            FootingKind::SteppedRetaining | FootingKind::CutRetaining => ceil_div(e.abs(), tiers.max(1)),
            _ => 0,
        };
        max_face = max_face.max(face);
    }

    // 6. Door aprons, stoops, landings, and clearance checks.
    let blocked = |door: &DoorSpec, reason: DoorBlockReason, detail: String| {
        BearingGradingError::DoorBlocked {
            building_id: id.to_string(),
            door_id: door.door_id.clone(),
            reason,
            detail,
        }
    };
    let mut door_solutions: Vec<DoorApronSolution> = Vec::with_capacity(doors.len());
    for d in &doors {
        let rise = pad - d.street_y.0;
        let abs_rise = rise.abs();
        if abs_rise > policy.max_stoop_rise_q.0 {
            return Err(blocked(
                d.spec,
                DoorBlockReason::RiseExceeded,
                format!("rise {abs_rise} Q exceeds {} Q", policy.max_stoop_rise_q.0),
            ));
        }
        let hw = d.spec.width_q.0 as f64 / 2.0;
        let cw = hw + policy.apron_side_margin_q.0 as f64;
        let (stoop, riser_count, riser_q, ramp_grade, stoop_run) = if abs_rise <= policy.max_air_gap_q.0 {
            (StoopKind::Flush, 0_i64, 0_i64, 0_i64, 0_i64)
        } else if abs_rise <= policy.max_threshold_step_q.0 {
            (StoopKind::Threshold, 1, abs_rise, 0, 0)
        } else {
            let ramp_run = ceil_div(abs_rise * 1000, policy.max_ramp_grade_permille);
            if policy.prefer_ramp && ramp_run + policy.landing_depth_q.0 <= 4 * policy.min_apron_depth_q.0 {
                (StoopKind::Ramp, 0, 0, ceil_div(abs_rise * 1000, ramp_run.max(1)), ramp_run)
            } else {
                let n = ceil_div(abs_rise, policy.max_riser_q.0);
                (StoopKind::Steps, n, ceil_div(abs_rise, n), 0, (n - 1) * policy.tread_q.0)
            }
        };
        let apron_depth = policy.min_apron_depth_q.0.max(stoop_run + policy.landing_depth_q.0);
        let f = d.frame;
        let apron_polygon = f.quad(-cw, cw, 0.0, apron_depth as f64);
        let stoop_polygon = if stoop_run > 0 {
            f.quad(-cw, cw, 0.0, stoop_run as f64)
        } else {
            Vec::new()
        };
        let landing_polygon = f.quad(-cw, cw, stoop_run as f64, apron_depth as f64);

        // 6a. Clearance: apron vs every obstacle and every footprint of this building.
        for o in obstacles {
            if polygons_overlap_q(&apron_polygon, &o.polygon) {
                return Err(blocked(
                    d.spec,
                    DoorBlockReason::ObstacleOverlap,
                    format!("apron overlaps {} '{}'", o.kind.as_str(), o.obstacle_id),
                ));
            }
        }
        let probe = f.quad(-cw, cw, 2.0, apron_depth as f64);
        for (fi, fp) in spec.footprints.iter().enumerate() {
            if polygons_overlap_q(&probe, fp) {
                return Err(blocked(
                    d.spec,
                    DoorBlockReason::IntoOwnFootprint,
                    format!("apron opens into footprint {fi}"),
                ));
            }
        }

        // 6b. Landing: circulation zones, structural evenness vs street reference.
        let mut landing_zone = SurfaceZone::Natural;
        let mut landing_max_step = 0_i64;
        for (is_end, p) in landing_sample_points(&f, hw, stoop_run, apron_depth) {
            let g = sample_ground(ground, id, p)?;
            if !is_circulation_zone(g.zone) {
                return Err(blocked(
                    d.spec,
                    DoorBlockReason::NoCirculation,
                    format!("landing sample ({}, {}) lies on {:?}", p.x_q.0, p.z_q.0, g.zone),
                ));
            }
            let step = (g.structural_q.0 - d.street_y.0).abs();
            if step > policy.max_threshold_step_q.0 {
                return Err(blocked(
                    d.spec,
                    DoorBlockReason::LandingUneven,
                    format!("landing step {step} Q exceeds {} Q", policy.max_threshold_step_q.0),
                ));
            }
            landing_max_step = landing_max_step.max(step);
            if is_end {
                landing_zone = g.zone;
            }
        }

        // 6c. Walkable stoop treads / ramp patch (structural elevations only).
        let dir = if rise >= 0 { -1 } else { 1 };
        let mut treads = Vec::new();
        match stoop {
            StoopKind::Steps => {
                for k in 1..riser_count {
                    let y = pad + dir * (abs_rise * k + riser_count / 2) / riser_count;
                    let v0 = ((k - 1) * policy.tread_q.0) as f64;
                    let v1 = (k * policy.tread_q.0) as f64;
                    let vertices = f
                        .quad(-cw, cw, v0, v1)
                        .into_iter()
                        .map(|p| [p.x_q.0, y, p.z_q.0])
                        .collect();
                    treads.push(StoopTread {
                        index: k as u8,
                        y_q: Q(y),
                        vertices,
                    });
                }
            }
            StoopKind::Ramp => {
                let q = f.quad(-cw, cw, 0.0, stoop_run as f64);
                let ys = [pad, pad, d.street_y.0, d.street_y.0];
                treads.push(StoopTread {
                    index: 1,
                    y_q: Q((pad + d.street_y.0).div_euclid(2)),
                    vertices: q
                        .into_iter()
                        .zip(ys)
                        .map(|(p, y)| [p.x_q.0, y, p.z_q.0])
                        .collect(),
                });
            }
            StoopKind::Flush | StoopKind::Threshold => {}
        }

        door_solutions.push(DoorApronSolution {
            door_id: d.spec.door_id.clone(),
            footprint_index: d.spec.footprint_index as u32,
            edge_index: d.edge as u32,
            sill_xz: d.spec.sill_xz,
            sill_y_q: pad_q,
            width_q: d.spec.width_q,
            outward_permille: [
                (f.n[0] * 1000.0).round() as i32,
                (f.n[1] * 1000.0).round() as i32,
            ],
            street_ref_xz: d.street_ref,
            street_y_q: d.street_y,
            rise_q: Q(rise),
            stoop,
            riser_count: u8::try_from(riser_count).unwrap_or(u8::MAX),
            riser_q: Q(riser_q),
            ramp_grade_permille: ramp_grade,
            stoop_run_q: Q(stoop_run),
            apron_depth_q: Q(apron_depth),
            apron_polygon,
            stoop_polygon,
            landing_polygon,
            treads,
            landing_zone,
            landing_max_step_q: Q(landing_max_step),
        });
    }

    // 7. Stepped retaining terraces per edge, split around door aprons.
    let mut terraces: Vec<RetainingTerrace> = Vec::new();
    for (fi, fp) in spec.footprints.iter().enumerate() {
        let n = fp.len();
        for ei in 0..n {
            let key = (fi as u32, ei as u32);
            for (side, exposure) in [(TerraceSide::Fill, edge_fill[&key]), (TerraceSide::Cut, edge_cut[&key])] {
                let tiers = tiers_for(exposure);
                if tiers == 0 {
                    continue;
                }
                let rise = ceil_div(exposure, tiers);
                let sign = if side == TerraceSide::Fill { -1 } else { 1 };
                let tier_list: Vec<TerraceTier> = (1..tiers)
                    .map(|k| TerraceTier {
                        index: k as u8,
                        top_y_q: Q(pad + sign * k * rise),
                        outset_q: Q(k * policy.terrace_tread_q.0),
                    })
                    .collect();
                let outset = ((tiers - 1) * policy.terrace_tread_q.0) as f64;
                let len = edge_len_q(fp, ei);
                // Internal module faces shared with another footprint keep a hidden party-wall
                // footing record but never grow exposed terrace strips.
                let probe = edge_frame(fp, ei, fp[ei]).at(len / 2.0, 2.0);
                let internal = spec
                    .footprints
                    .iter()
                    .enumerate()
                    .any(|(fj, other)| fj != fi && point_in_polygon_q(probe, other));
                // Door opening intervals (+ margins) along this edge.
                let mut gaps: Vec<(f64, f64)> = door_solutions
                    .iter()
                    .filter(|ds| ds.footprint_index == fi as u32 && ds.edge_index == ei as u32)
                    .map(|ds| {
                        let c = edge_param_q(fp, ei, ds.sill_xz);
                        let cw = ds.width_q.0 as f64 / 2.0
                            + (policy.apron_side_margin_q.0 + M2_07_TERRACE_APRON_JOINT_Q.0) as f64;
                        (c - cw, c + cw)
                    })
                    .collect();
                gaps.sort_by(|a, b| a.0.total_cmp(&b.0));
                let frame = edge_frame(fp, ei, fp[ei]);
                let mut strips = Vec::new();
                let mut cursor = 0.0_f64;
                for (g0, g1) in gaps.iter().copied().chain(std::iter::once((len, len))) {
                    let end = g0.min(len);
                    if !internal && end - cursor >= 1.0 {
                        strips.push(frame.quad(cursor, end, 0.0, outset));
                    }
                    cursor = cursor.max(g1);
                }
                for strip in &strips {
                    for o in obstacles {
                        if polygons_overlap_q(strip, &o.polygon) {
                            return Err(BearingGradingError::TerraceObstructed {
                                building_id: id.to_string(),
                                obstacle_id: o.obstacle_id.clone(),
                            });
                        }
                    }
                }
                terraces.push(RetainingTerrace {
                    terrace_id: format!(
                        "{id}#fp{fi}e{ei}_{}",
                        if side == TerraceSide::Fill { "fill" } else { "cut" }
                    ),
                    footprint_index: fi as u32,
                    edge_index: ei as u32,
                    side,
                    max_exposure_q: Q(exposure),
                    tier_rise_q: Q(rise),
                    tiers: tier_list,
                    strips,
                });
            }
        }
    }

    let mut solution = BuildingBearingSolution {
        schema: M2_07_BEARING_SCHEMA.to_string(),
        building_id: id.to_string(),
        pad_y_q: pad_q,
        ground_min_q: ground_min,
        ground_max_q: ground_max,
        footprints: spec.footprints.clone(),
        contacts,
        terraces,
        doors: door_solutions,
        max_fill_q: Q(max_fill.max(0)),
        max_cut_q: Q(max_cut.max(0)),
        max_exposed_face_q: Q(max_face),
        floating_corner_count: 0,
        blocked_door_count: 0,
        overlap_count: 0,
        digest_hex: String::new(),
    };
    solution.digest_hex = sha256_hex(&canonical_solution_text(&solution));
    Ok(solution)
}

/// Landing verification lattice: jamb lines and centre line from `stoop_run + inset` to the
/// apron end. The flag marks the centre-line apron end sample.
fn landing_sample_points(f: &EdgeFrame, hw: f64, stoop_run: i64, apron_depth: i64) -> Vec<(bool, PointQ)> {
    let v_start = (stoop_run + M2_07_LANDING_INSET_Q.0) as f64;
    let v_end = apron_depth as f64;
    let steps = ((v_end - v_start) / M2_07_LANDING_SAMPLE_STEP_Q.0 as f64).ceil().max(1.0) as usize;
    let mut out = Vec::with_capacity(3 * (steps + 1));
    for (ui, u) in [-hw, 0.0, hw].into_iter().enumerate() {
        for k in 0..=steps {
            let v = v_start + (v_end - v_start) * k as f64 / steps as f64;
            out.push((ui == 1 && k == steps, f.at(u, v)));
        }
    }
    out
}

fn canonical_solution_text(s: &BuildingBearingSolution) -> String {
    let mut lines = vec![
        M2_07_BEARING_SCHEMA.to_string(),
        format!("{}|pad={}|g={},{}", s.building_id, s.pad_y_q.0, s.ground_min_q.0, s.ground_max_q.0),
    ];
    for c in &s.contacts {
        lines.push(format!(
            "c|{}|{}|{},{}|{}|{}|{}|{}",
            c.footprint_index,
            c.edge_index,
            c.point.x_q.0,
            c.point.z_q.0,
            c.ground_q.0,
            c.footing.code(),
            c.footing_bottom_q.0,
            c.terrace_tiers
        ));
    }
    for t in &s.terraces {
        lines.push(format!(
            "t|{}|{}|{}|{}|{}",
            t.terrace_id,
            t.max_exposure_q.0,
            t.tier_rise_q.0,
            t.tiers.len(),
            t.strips.len()
        ));
    }
    for d in &s.doors {
        lines.push(format!(
            "d|{}|{},{}|{}|{}|{}|{}|{}|{}",
            d.door_id,
            d.sill_xz.x_q.0,
            d.sill_xz.z_q.0,
            d.sill_y_q.0,
            d.street_y_q.0,
            d.stoop.code(),
            d.riser_count,
            d.stoop_run_q.0,
            d.apron_depth_q.0
        ));
    }
    lines.join("\n")
}

// ---------------------------------------------------------------------------
// Independent audit
// ---------------------------------------------------------------------------

/// Independent re-verification of a [`BuildingBearingSolution`] against live structural ground.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct BearingGradingAudit {
    pub contact_count: usize,
    pub corner_count: usize,
    pub door_count: usize,
    pub floating_corners: Vec<PointQ>,
    pub floating_contacts: usize,
    pub giant_plinths: Vec<PointQ>,
    pub blocked_doors: Vec<String>,
    pub overlaps: Vec<String>,
    pub ok: bool,
}

/// Re-sample structural ground and re-check zero-float, zero-giant-plinth, zero-blocked-door,
/// and zero-overlap invariants without trusting any cached classification.
pub fn audit_building_bearing(
    solution: &BuildingBearingSolution,
    ground: &dyn StructuralGroundField,
    obstacles: &[ClearanceObstacle],
    policy: &BuildingGradingPolicy,
) -> BearingGradingAudit {
    let pad = solution.pad_y_q.0;
    let mut audit = BearingGradingAudit {
        contact_count: solution.contacts.len(),
        corner_count: solution.corners().count(),
        door_count: solution.doors.len(),
        ..BearingGradingAudit::default()
    };
    let terraced: BTreeMap<(u32, u32, TerraceSide), Q> = solution
        .terraces
        .iter()
        .filter(|t| !t.tiers.is_empty())
        .map(|t| ((t.footprint_index, t.edge_index, t.side), t.max_exposure_q))
        .collect();
    for c in &solution.contacts {
        let Some(g) = ground.sample_structural(c.point) else {
            audit.floating_contacts += 1;
            if c.is_corner {
                audit.floating_corners.push(c.point);
            }
            continue;
        };
        let e = pad - g.structural_q.0;
        let mut floating = c.footing_bottom_q.0 > g.structural_q.0 + policy.max_air_gap_q.0;
        let mut giant = false;
        if e > policy.max_air_gap_q.0 {
            match c.footing {
                FootingKind::Flush | FootingKind::Embedded | FootingKind::CutRetaining => floating = true,
                FootingKind::Plinth => giant |= e > policy.max_exposed_plinth_q.0,
                FootingKind::SteppedRetaining => {
                    let covered = terraced
                        .get(&(c.footprint_index, c.edge_index, TerraceSide::Fill))
                        .is_some_and(|x| x.0 + policy.max_air_gap_q.0 >= e);
                    giant |= e > policy.max_retaining_depth_q.0 || !covered;
                }
            }
        }
        if -e > policy.max_cut_depth_q.0 {
            giant = true;
        }
        if floating {
            audit.floating_contacts += 1;
            if c.is_corner {
                audit.floating_corners.push(c.point);
            }
        }
        if giant {
            audit.giant_plinths.push(c.point);
        }
    }
    for d in &solution.doors {
        let abs_rise = d.rise_q.0.abs();
        let mut ok = d.sill_y_q.0 == pad && d.rise_q.0 == pad - d.street_y_q.0;
        ok &= match d.stoop {
            StoopKind::Flush => abs_rise <= policy.max_air_gap_q.0,
            StoopKind::Threshold => abs_rise <= policy.max_threshold_step_q.0,
            StoopKind::Steps => {
                d.riser_q <= policy.max_riser_q
                    && i64::from(d.riser_count) * d.riser_q.0 >= abs_rise
                    && i64::from(d.riser_count.saturating_sub(1)) * policy.tread_q.0 <= d.stoop_run_q.0
            }
            StoopKind::Ramp => d.ramp_grade_permille <= policy.max_ramp_grade_permille,
        };
        match ground.sample_structural(d.street_ref_xz) {
            Some(g) => ok &= (g.structural_q.0 - d.street_y_q.0).abs() <= policy.max_air_gap_q.0,
            None => ok = false,
        }
        // Re-sample the identical landing lattice used by the solver.
        match solution.footprints.get(d.footprint_index as usize) {
            Some(fp) if (d.edge_index as usize) < fp.len() => {
                let f = edge_frame(fp, d.edge_index as usize, d.sill_xz);
                let hw = d.width_q.0 as f64 / 2.0;
                for (_, p) in landing_sample_points(&f, hw, d.stoop_run_q.0, d.apron_depth_q.0) {
                    match ground.sample_structural(p) {
                        Some(g) => {
                            ok &= is_circulation_zone(g.zone)
                                && (g.structural_q.0 - d.street_y_q.0).abs() <= policy.max_threshold_step_q.0
                        }
                        None => ok = false,
                    }
                }
            }
            _ => ok = false,
        }
        for o in obstacles {
            if polygons_overlap_q(&d.apron_polygon, &o.polygon) {
                ok = false;
                audit.overlaps.push(format!("{}~{}", d.door_id, o.obstacle_id));
            }
        }
        if !ok {
            audit.blocked_doors.push(d.door_id.clone());
        }
    }
    for t in &solution.terraces {
        for strip in &t.strips {
            for o in obstacles {
                if polygons_overlap_q(strip, &o.polygon) {
                    audit.overlaps.push(format!("{}~{}", t.terrace_id, o.obstacle_id));
                }
            }
        }
    }
    audit.ok = audit.floating_corners.is_empty()
        && audit.floating_contacts == 0
        && audit.giant_plinths.is_empty()
        && audit.blocked_doors.is_empty()
        && audit.overlaps.is_empty();
    audit
}

// ---------------------------------------------------------------------------
// Godot NavigationServer3D parity descriptor
// ---------------------------------------------------------------------------

/// Structural navigation heightfield grid specification (vertex lattice).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct NavGridSpec {
    pub origin: PointQ,
    pub cell_q: Q,
    pub nx_cells: u32,
    pub nz_cells: u32,
}

/// Walkable navigation patch (pad, stoop tread, ramp, landing) with `[x, y, z]` Q vertices.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct NavWalkablePatch {
    pub id: String,
    pub owner_id: String,
    pub kind: String,
    pub vertices: Vec<[i64; 3]>,
}

/// Convex projected obstruction (`NavigationMeshSourceGeometryData3D.add_projected_obstruction`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct NavObstruction {
    pub id: String,
    pub kind: String,
    pub base_y_q: i64,
    pub height_q: i64,
    pub polygon: Vec<[i64; 2]>,
}

/// Door portal parity record (sill, landing, interior probe) in `[x, y, z]` Q.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct NavDoorPortal {
    pub door_id: String,
    pub building_id: String,
    pub footprint_id: String,
    pub sill: [i64; 3],
    pub outward_permille: [i32; 2],
    pub width_q: i64,
    pub landing: [i64; 3],
    pub interior: [i64; 3],
    pub street_y_q: i64,
    pub riser_count: u8,
    pub stoop_run_q: i64,
}

/// Complete Rust -> Godot navigation descriptor; Godot rebuilds a native `NavigationMesh`
/// from it and must reproduce `parity_digest` byte-for-byte from the parsed integers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BearingNavDescriptor {
    pub schema: String,
    pub cell_q: i64,
    pub origin_x_q: i64,
    pub origin_z_q: i64,
    /// Vertex counts (`nx_cells + 1`, `nz_cells + 1`).
    pub nx: u32,
    pub nz: u32,
    /// Row-major (`z` outer, `x` inner) structural vertex heights.
    pub heights_q: Vec<i64>,
    /// Per-cell walkable mask (`'1'` / `'0'`), row-major over cells.
    pub walkable_cells: String,
    pub pads: Vec<NavWalkablePatch>,
    pub treads: Vec<NavWalkablePatch>,
    pub walls: Vec<NavObstruction>,
    pub obstacles: Vec<NavObstruction>,
    pub doors: Vec<NavDoorPortal>,
    pub parity_digest: String,
}

/// Build the Godot navigation descriptor from solved buildings and structural ground.
pub fn build_bearing_nav_descriptor(
    solutions: &[BuildingBearingSolution],
    ground: &dyn StructuralGroundField,
    obstacles: &[ClearanceObstacle],
    grid: NavGridSpec,
) -> Result<BearingNavDescriptor, BearingGradingError> {
    if grid.cell_q.0 <= 0 || grid.nx_cells == 0 || grid.nz_cells == 0 {
        return Err(BearingGradingError::InvalidSpec {
            id: "nav_grid".to_string(),
            reason: "cell size and cell counts must be > 0".to_string(),
        });
    }
    let mut sols: Vec<&BuildingBearingSolution> = solutions.iter().collect();
    sols.sort_by(|a, b| a.building_id.cmp(&b.building_id));
    let nx = grid.nx_cells + 1;
    let nz = grid.nz_cells + 1;
    let cell = grid.cell_q.0;
    let vertex = |i: u32, j: u32| {
        PointQ::from_raw(
            grid.origin.x_q.0 + i64::from(i) * cell,
            grid.origin.z_q.0 + i64::from(j) * cell,
        )
    };

    // 1. Structural heightfield lattice (cosmetic relief excluded).
    let mut heights_q = Vec::with_capacity((nx * nz) as usize);
    for j in 0..nz {
        for i in 0..nx {
            let p = vertex(i, j);
            heights_q.push(sample_ground(ground, "nav_grid", p)?.structural_q.0);
        }
    }

    // 2. Cell mask: exclude cells centred inside footprints or stoop clearance volumes.
    let mut exclusions: Vec<&[PointQ]> = Vec::new();
    for s in &sols {
        for fp in &s.footprints {
            exclusions.push(fp);
        }
        for d in &s.doors {
            if !d.stoop_polygon.is_empty() {
                exclusions.push(&d.stoop_polygon);
            }
        }
    }
    let mut walkable_cells = String::with_capacity((grid.nx_cells * grid.nz_cells) as usize);
    for j in 0..grid.nz_cells {
        for i in 0..grid.nx_cells {
            let c = PointQ::from_raw(
                grid.origin.x_q.0 + i64::from(i) * cell + cell / 2,
                grid.origin.z_q.0 + i64::from(j) * cell + cell / 2,
            );
            let blocked = exclusions.iter().any(|poly| point_in_polygon_q(c, poly));
            walkable_cells.push(if blocked { '0' } else { '1' });
        }
    }

    // 3. Pads, treads, landings, walls (split at door openings), and door portals.
    let mut pads = Vec::new();
    let mut treads = Vec::new();
    let mut walls = Vec::new();
    let mut doors = Vec::new();
    let mut terrace_obs = Vec::new();
    for s in &sols {
        let pad = s.pad_y_q.0;
        for (fi, fp) in s.footprints.iter().enumerate() {
            let fp_id = format!("{}#fp{fi}", s.building_id);
            pads.push(NavWalkablePatch {
                id: fp_id.clone(),
                owner_id: s.building_id.clone(),
                kind: "pad".to_string(),
                vertices: fp.iter().map(|p| [p.x_q.0, pad, p.z_q.0]).collect(),
            });
            for ei in 0..fp.len() {
                let len = edge_len_q(fp, ei);
                let frame = edge_frame(fp, ei, fp[ei]);
                let mut gaps: Vec<(f64, f64)> = s
                    .doors
                    .iter()
                    .filter(|d| d.footprint_index == fi as u32 && d.edge_index == ei as u32)
                    .map(|d| {
                        let c = edge_param_q(fp, ei, d.sill_xz);
                        let hw = d.width_q.0 as f64 / 2.0;
                        (c - hw, c + hw)
                    })
                    .collect();
                gaps.sort_by(|a, b| a.0.total_cmp(&b.0));
                let mut cursor = 0.0_f64;
                let mut seg = 0;
                for (g0, g1) in gaps.iter().copied().chain(std::iter::once((len, len))) {
                    let end = g0.min(len);
                    if end - cursor >= 1.0 {
                        let quad = frame.quad(cursor, end, -(M2_07_WALL_THICKNESS_Q.0 as f64), 0.0);
                        walls.push(NavObstruction {
                            id: format!("{fp_id}e{ei}w{seg}"),
                            kind: "wall".to_string(),
                            base_y_q: pad - M2_07_OBSTRUCTION_DROP_Q.0,
                            height_q: M2_07_OBSTRUCTION_HEIGHT_Q.0 + M2_07_OBSTRUCTION_DROP_Q.0,
                            polygon: quad.iter().map(|p| [p.x_q.0, p.z_q.0]).collect(),
                        });
                        seg += 1;
                    }
                    cursor = cursor.max(g1);
                }
            }
        }
        for d in &s.doors {
            let fp = &s.footprints[d.footprint_index as usize];
            let fp_id = format!("{}#fp{}", s.building_id, d.footprint_index);
            for t in &d.treads {
                treads.push(NavWalkablePatch {
                    id: format!("{}#tread{}", d.door_id, t.index),
                    owner_id: d.door_id.clone(),
                    kind: if d.stoop == StoopKind::Ramp { "ramp" } else { "tread" }.to_string(),
                    vertices: t.vertices.clone(),
                });
            }
            if d.stoop_run_q.0 > 0 {
                treads.push(NavWalkablePatch {
                    id: format!("{}#landing", d.door_id),
                    owner_id: d.door_id.clone(),
                    kind: "landing".to_string(),
                    vertices: d
                        .landing_polygon
                        .iter()
                        .map(|p| [p.x_q.0, d.street_y_q.0, p.z_q.0])
                        .collect(),
                });
            }
            let f = edge_frame(fp, d.edge_index as usize, d.sill_xz);
            let landing_xz = f.at(0.0, (d.stoop_run_q.0 + d.apron_depth_q.0) as f64 / 2.0);
            let landing_y = sample_ground(ground, &d.door_id, landing_xz)?.structural_q.0;
            let interior_xz = f.at(0.0, -((M2_07_WALL_THICKNESS_Q.0 + M2_07_INTERIOR_PROBE_Q.0) as f64));
            doors.push(NavDoorPortal {
                door_id: d.door_id.clone(),
                building_id: s.building_id.clone(),
                footprint_id: fp_id,
                sill: [d.sill_xz.x_q.0, pad, d.sill_xz.z_q.0],
                outward_permille: d.outward_permille,
                width_q: d.width_q.0,
                landing: [landing_xz.x_q.0, landing_y, landing_xz.z_q.0],
                interior: [interior_xz.x_q.0, pad, interior_xz.z_q.0],
                street_y_q: d.street_y_q.0,
                riser_count: d.riser_count,
                stoop_run_q: d.stoop_run_q.0,
            });
        }
        for t in &s.terraces {
            let (low, high) = match t.side {
                TerraceSide::Fill => (pad - t.max_exposure_q.0, pad),
                TerraceSide::Cut => (pad, pad + t.max_exposure_q.0),
            };
            for (k, strip) in t.strips.iter().enumerate() {
                terrace_obs.push(NavObstruction {
                    id: format!("{}s{k}", t.terrace_id),
                    kind: "terrace".to_string(),
                    base_y_q: low - M2_07_OBSTRUCTION_DROP_Q.0,
                    height_q: high - low + 2 * M2_07_OBSTRUCTION_DROP_Q.0,
                    polygon: strip.iter().map(|p| [p.x_q.0, p.z_q.0]).collect(),
                });
            }
        }
    }

    // 4. Street props / pillars as convex projected obstructions seated on structural ground.
    let mut obs: Vec<&ClearanceObstacle> = obstacles.iter().collect();
    obs.sort_by(|a, b| a.obstacle_id.cmp(&b.obstacle_id));
    let mut obstacle_list = Vec::with_capacity(obs.len() + terrace_obs.len());
    for o in obs {
        let mut base = i64::MAX;
        for p in &o.polygon {
            base = base.min(sample_ground(ground, &o.obstacle_id, *p)?.structural_q.0);
        }
        obstacle_list.push(NavObstruction {
            id: o.obstacle_id.clone(),
            kind: o.kind.as_str().to_string(),
            base_y_q: base - M2_07_OBSTRUCTION_DROP_Q.0,
            height_q: o.height_q.0.max(M2_07_OBSTRUCTION_HEIGHT_Q.0) + M2_07_OBSTRUCTION_DROP_Q.0,
            polygon: o.polygon.iter().map(|p| [p.x_q.0, p.z_q.0]).collect(),
        });
    }
    obstacle_list.extend(terrace_obs);

    let mut desc = BearingNavDescriptor {
        schema: M2_07_NAV_SCHEMA.to_string(),
        cell_q: cell,
        origin_x_q: grid.origin.x_q.0,
        origin_z_q: grid.origin.z_q.0,
        nx,
        nz,
        heights_q,
        walkable_cells,
        pads,
        treads,
        walls,
        obstacles: obstacle_list,
        doors,
        parity_digest: String::new(),
    };
    desc.parity_digest = bearing_nav_parity_digest(&desc);
    Ok(desc)
}

fn join_xyz(v: &[[i64; 3]]) -> String {
    v.iter()
        .map(|p| format!("{},{},{}", p[0], p[1], p[2]))
        .collect::<Vec<_>>()
        .join(";")
}

fn join_xz(v: &[[i64; 2]]) -> String {
    v.iter()
        .map(|p| format!("{},{}", p[0], p[1]))
        .collect::<Vec<_>>()
        .join(";")
}

/// Canonical integer text hashed by both Rust and Godot (`String.sha256_text()`).
pub fn bearing_nav_canonical_text(d: &BearingNavDescriptor) -> String {
    let mut lines = vec![
        d.schema.clone(),
        format!("grid|{}|{}|{}|{}|{}", d.cell_q, d.origin_x_q, d.origin_z_q, d.nx, d.nz),
        format!(
            "h|{}",
            d.heights_q.iter().map(i64::to_string).collect::<Vec<_>>().join(",")
        ),
        format!("m|{}", d.walkable_cells),
    ];
    for p in &d.pads {
        lines.push(format!("pad|{}|{}|{}|{}", p.id, p.owner_id, p.kind, join_xyz(&p.vertices)));
    }
    for p in &d.treads {
        lines.push(format!("tread|{}|{}|{}|{}", p.id, p.owner_id, p.kind, join_xyz(&p.vertices)));
    }
    for o in &d.walls {
        lines.push(format!("wall|{}|{}|{}|{}|{}", o.id, o.kind, o.base_y_q, o.height_q, join_xz(&o.polygon)));
    }
    for o in &d.obstacles {
        lines.push(format!("obs|{}|{}|{}|{}|{}", o.id, o.kind, o.base_y_q, o.height_q, join_xz(&o.polygon)));
    }
    for p in &d.doors {
        lines.push(format!(
            "door|{}|{}|{}|{},{},{}|{},{}|{}|{},{},{}|{},{},{}|{}|{}|{}",
            p.door_id,
            p.building_id,
            p.footprint_id,
            p.sill[0],
            p.sill[1],
            p.sill[2],
            p.outward_permille[0],
            p.outward_permille[1],
            p.width_q,
            p.landing[0],
            p.landing[1],
            p.landing[2],
            p.interior[0],
            p.interior[1],
            p.interior[2],
            p.street_y_q,
            p.riser_count,
            p.stoop_run_q
        ));
    }
    lines.join("\n")
}

/// SHA-256 (lowercase hex) of [`bearing_nav_canonical_text`].
pub fn bearing_nav_parity_digest(d: &BearingNavDescriptor) -> String {
    sha256_hex(&bearing_nav_canonical_text(d))
}

/// Verify the descriptor mirrors every solved pad, door sill, stoop, and terrace exactly.
pub fn verify_bearing_nav_parity(
    desc: &BearingNavDescriptor,
    solutions: &[BuildingBearingSolution],
) -> Result<(), String> {
    if desc.parity_digest != bearing_nav_parity_digest(desc) {
        return Err("parity digest does not match canonical descriptor text".to_string());
    }
    for s in solutions {
        for fi in 0..s.footprints.len() {
            let fp_id = format!("{}#fp{fi}", s.building_id);
            let pad = desc
                .pads
                .iter()
                .find(|p| p.id == fp_id)
                .ok_or_else(|| format!("missing pad '{fp_id}'"))?;
            if pad.vertices.len() != s.footprints[fi].len() || pad.vertices.iter().any(|v| v[1] != s.pad_y_q.0) {
                return Err(format!("pad '{fp_id}' elevation or outline drifted"));
            }
        }
        for d in &s.doors {
            let portal = desc
                .doors
                .iter()
                .find(|p| p.door_id == d.door_id)
                .ok_or_else(|| format!("missing door portal '{}'", d.door_id))?;
            if portal.sill != [d.sill_xz.x_q.0, d.sill_y_q.0, d.sill_xz.z_q.0]
                || portal.riser_count != d.riser_count
                || portal.street_y_q != d.street_y_q.0
                || portal.stoop_run_q != d.stoop_run_q.0
            {
                return Err(format!("door portal '{}' drifted from bearing solution", d.door_id));
            }
            let tread_count = desc.treads.iter().filter(|t| t.owner_id == d.door_id && t.kind != "landing").count();
            if tread_count != d.treads.len() {
                return Err(format!("door '{}' tread count drifted", d.door_id));
            }
        }
        let strips: usize = s.terraces.iter().map(|t| t.strips.len()).sum();
        let emitted = desc
            .obstacles
            .iter()
            .filter(|o| o.kind == "terrace" && o.id.starts_with(&format!("{}#", s.building_id)))
            .count();
        if strips != emitted {
            return Err(format!("terrace obstruction count drifted for '{}'", s.building_id));
        }
    }
    Ok(())
}

#[cfg(test)]
mod m2_07_tests {
    use super::*;
    use crate::relief::street_section::SurfaceZone;

    const M: i64 = 2_000;

    fn pt(x_m: i64, z_m: i64) -> PointQ {
        PointQ::from_raw(x_m * M, z_m * M)
    }

    /// Flat 10 m site: sidewalk along `z < 4 m`, natural lot behind.
    fn flat_ground() -> impl StructuralGroundField {
        FnStructuralGround(|p: PointQ| {
            let zone = if p.z_q.0 < 4 * M { SurfaceZone::Sidewalk } else { SurfaceZone::Natural };
            Some(StructuralGroundSample::new(Q(10 * M), zone))
        })
    }

    fn box_spec() -> BuildingBearingSpec {
        BuildingBearingSpec::single(
            "flat_box",
            vec![pt(2, 4), pt(8, 4), pt(8, 9), pt(2, 9)],
            vec![DoorSpec::new("flat_box#front", 0, pt(5, 4), Q(1_400 * 2))],
        )
    }

    #[test]
    fn bearing_graph_flat_site_seats_flush_with_zero_defects() {
        let policy = BuildingGradingPolicy::default();
        policy.validate().expect("default policy valid");
        let sol = solve_building_bearing(&box_spec(), &flat_ground(), &[], &policy).expect("flat box solves");
        assert_eq!(sol.pad_y_q, Q(10 * M));
        assert!(sol.contacts.iter().all(|c| c.footing == FootingKind::Flush));
        assert!(sol.terraces.iter().all(|t| t.strips.is_empty()));
        assert_eq!(sol.doors[0].stoop, StoopKind::Flush);
        let audit = audit_building_bearing(&sol, &flat_ground(), &[], &policy);
        assert!(audit.ok, "{audit:?}");
        assert!(audit.floating_corners.is_empty() && audit.blocked_doors.is_empty() && audit.overlaps.is_empty());
    }

    #[test]
    fn bearing_graph_rejects_door_off_footprint_and_prop_in_doorway() {
        let policy = BuildingGradingPolicy::default();
        let mut off = box_spec();
        off.doors[0].sill_xz = pt(5, 6);
        assert!(matches!(
            solve_building_bearing(&off, &flat_ground(), &[], &policy),
            Err(BearingGradingError::DoorNotOnFootprint { .. })
        ));
        let cart = ClearanceObstacle::disk("cart", ClearanceKind::StreetProp, PointQ::from_raw(5 * M, 3 * M), Q(600), Q(2_400));
        assert!(matches!(
            solve_building_bearing(&box_spec(), &flat_ground(), &[cart], &policy),
            Err(BearingGradingError::DoorBlocked { .. })
        ));
    }

    #[test]
    fn bearing_graph_nav_descriptor_digest_is_content_addressed() {
        let policy = BuildingGradingPolicy::default();
        let sol = solve_building_bearing(&box_spec(), &flat_ground(), &[], &policy).unwrap();
        let grid = NavGridSpec { origin: pt(0, 0), cell_q: Q(M), nx_cells: 10, nz_cells: 10 };
        let desc = build_bearing_nav_descriptor(std::slice::from_ref(&sol), &flat_ground(), &[], grid).unwrap();
        verify_bearing_nav_parity(&desc, std::slice::from_ref(&sol)).expect("parity");
        assert_eq!(desc.parity_digest.len(), 64);
        assert!(!bearing_nav_canonical_text(&desc).contains(" \u{00b7} "));
        let mut tampered = desc.clone();
        tampered.heights_q[0] += 1;
        assert_ne!(bearing_nav_parity_digest(&tampered), desc.parity_digest);
        assert!(verify_bearing_nav_parity(&tampered, std::slice::from_ref(&sol)).is_err());
    }

    #[test]
    fn bearing_graph_polygon_overlap_is_strict() {
        let a = vec![pt(0, 0), pt(2, 0), pt(2, 2), pt(0, 2)];
        let b = vec![pt(1, 1), pt(3, 1), pt(3, 3), pt(1, 3)];
        let c = vec![pt(5, 5), pt(6, 5), pt(6, 6), pt(5, 6)];
        assert!(polygons_overlap_q(&a, &b));
        assert!(!polygons_overlap_q(&a, &c));
    }
}
