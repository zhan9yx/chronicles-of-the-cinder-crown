//! Inter-settlement transport graph: surveyed atlas trunks, spurs and links.
//!
//! - **Trunk** corridors follow the authored atlas road polylines between consecutive
//!   stops (fixed settlements and spur junctions) and are graded [`RoadGrade::Post`].
//! - **Spur** corridors join a procedural settlement to a junction on a trunk.
//! - **Link** corridors join two settlements directly.
//!
//! Spurs and links are chosen with Kruskal over terrain-penalized costs (grade, cliffs,
//! river crossings; open-water crossings are rejected), followed by a land-only fallback
//! pass over every remaining cross-component pair. Sites still cut off by open water are
//! pruned by [`super::SettlementWorld`], so the resolved graph is a single component. Each corridor reports its [`SurfaceZone`] set (carriageway, shoulder,
//! trail, bridge) aligned with the frozen street-section contract.

use std::cmp::Ordering;
use std::collections::{BTreeMap, BinaryHeap};

use serde::Serialize;

use super::layout::grade_width_m;
use super::terrain::TerrainSurveyor;
use super::world::Settlement;
use super::{bearing_deg, dist, q_mm, QualityTier, RegionRect, SettlementTier};
use crate::relief::road_detail::RoadGrade;
use crate::relief::street_section::SurfaceZone;

/// Maximum spur length from a procedural settlement to a trunk.
pub const MAX_SPUR_M: f64 = 3_000.0;
/// Maximum straight link length between two settlements.
pub const MAX_LINK_M: f64 = 4_500.0;
/// Nearest neighbors considered for links.
pub const LINK_NEIGHBORS: usize = 5;
/// Terrain survey pitch along straight corridors.
pub const SURVEY_PITCH_M: f64 = 60.0;

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum NetworkNodeKind {
    Settlement,
    Junction,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct NetworkNode {
    pub id: String,
    pub kind: NetworkNodeKind,
    pub position: [f64; 2],
    pub settlement_index: Option<usize>,
    pub road_id: Option<String>,
    pub s_m: Option<f64>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum CorridorKind {
    Trunk,
    Spur,
    Link,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Corridor {
    pub id: String,
    pub kind: CorridorKind,
    pub grade: RoadGrade,
    pub surface_zone: SurfaceZone,
    pub zones: Vec<SurfaceZone>,
    pub width_m: f64,
    pub from: usize,
    pub to: usize,
    pub from_id: String,
    pub to_id: String,
    pub road_id: Option<String>,
    pub points: Vec<[f64; 2]>,
    pub length_m: f64,
    pub bridge_count: u32,
    pub open_water_samples: u32,
    pub max_grade: f64,
}

impl Corridor {
    /// Resample at the quality-tier pitch. Original vertices are always kept and every
    /// coarser tier's samples are an exact subset of every finer tier's samples.
    pub fn sampled_points(&self, quality: QualityTier) -> Vec<[f64; 2]> {
        let pitch = quality.corridor_pitch_m();
        let mut out = Vec::new();
        let mut s0 = 0.0;
        for pair in self.points.windows(2) {
            let (a, b) = (pair[0], pair[1]);
            let len = dist(a, b);
            out.push(a);
            if len > 0.0 {
                let mut k = (s0 / pitch).floor() as i64 + 1;
                loop {
                    let s = k as f64 * pitch;
                    if s >= s0 + len {
                        break;
                    }
                    let t = (s - s0) / len;
                    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
                    k += 1;
                }
            }
            s0 += len;
        }
        if let Some(&last) = self.points.last() {
            out.push(last);
        }
        out.dedup();
        out
    }

    /// Clip to a closed region. Each contiguous inside run becomes one piece.
    pub fn clip(&self, region: &RegionRect) -> Vec<CorridorClip> {
        let mut pieces: Vec<CorridorClip> = Vec::new();
        let mut current: Vec<[f64; 2]> = Vec::new();
        for pair in self.points.windows(2) {
            match clip_segment(pair[0], pair[1], region) {
                Some((p, q)) => {
                    if current.last().is_none_or(|l| *l != p) {
                        flush(&mut pieces, &mut current, &self.id);
                        current.push(p);
                    }
                    current.push(q);
                }
                None => flush(&mut pieces, &mut current, &self.id),
            }
        }
        flush(&mut pieces, &mut current, &self.id);
        pieces
    }
}

/// Portion of a corridor inside one region tile.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct CorridorClip {
    pub corridor_id: String,
    pub piece: usize,
    pub points: Vec<[f64; 2]>,
    pub length_m: f64,
}

fn flush(pieces: &mut Vec<CorridorClip>, current: &mut Vec<[f64; 2]>, id: &str) {
    if current.len() >= 2 {
        let length_m = current.windows(2).map(|p| dist(p[0], p[1])).sum();
        if length_m > 0.0 {
            pieces.push(CorridorClip {
                corridor_id: id.to_string(),
                piece: pieces.len(),
                points: std::mem::take(current),
                length_m,
            });
        }
    }
    current.clear();
}

/// Liang-Barsky segment clipping against a closed rectangle.
fn clip_segment(a: [f64; 2], b: [f64; 2], r: &RegionRect) -> Option<([f64; 2], [f64; 2])> {
    let (dx, dz) = (b[0] - a[0], b[1] - a[1]);
    let (mut t0, mut t1) = (0.0_f64, 1.0_f64);
    for (p, q) in [
        (-dx, a[0] - r.min_x),
        (dx, r.max_x - a[0]),
        (-dz, a[1] - r.min_z),
        (dz, r.max_z - a[1]),
    ] {
        if p == 0.0 {
            if q < 0.0 {
                return None;
            }
        } else {
            let t = q / p;
            if p < 0.0 {
                t0 = t0.max(t);
            } else {
                t1 = t1.min(t);
            }
        }
    }
    if t0 >= t1 {
        return None;
    }
    let at = |t: f64| {
        if t == 0.0 {
            a
        } else if t == 1.0 {
            b
        } else {
            [a[0] + dx * t, a[1] + dz * t]
        }
    };
    Some((at(t0), at(t1)))
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct TradeRoute {
    pub id: String,
    pub from_id: String,
    pub to_id: String,
    pub node_path: Vec<String>,
    pub corridor_ids: Vec<String>,
    pub length_m: f64,
    pub connected: bool,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct ReachabilityReport {
    pub ok: bool,
    pub node_count: usize,
    pub settlement_count: usize,
    pub corridor_count: usize,
    pub components: usize,
    pub unreachable: Vec<String>,
    pub orphaned: Vec<String>,
    pub discontinuities: Vec<String>,
    pub open_water_crossings: Vec<String>,
    pub disconnected_trade_routes: Vec<String>,
    pub total_length_m: f64,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct TransportNetwork {
    pub nodes: Vec<NetworkNode>,
    pub corridors: Vec<Corridor>,
}

struct Dsu(Vec<usize>);

impl Dsu {
    fn find(&mut self, mut i: usize) -> usize {
        while self.0[i] != i {
            self.0[i] = self.0[self.0[i]];
            i = self.0[i];
        }
        i
    }

    fn union(&mut self, a: usize, b: usize) -> bool {
        let (ra, rb) = (self.find(a), self.find(b));
        if ra == rb {
            return false;
        }
        let (lo, hi) = if ra < rb { (ra, rb) } else { (rb, ra) };
        self.0[hi] = lo;
        true
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Target {
    Road { road: usize, s_q: i64 },
    Settlement(usize),
}

struct Candidate {
    cost_q: i64,
    from: usize,
    target: Target,
    point: [f64; 2],
    s_m: f64,
    ocean: u32,
    bridges: u32,
    max_grade: f64,
}

fn penalty(len: f64, survey: &super::terrain::SegmentSurvey) -> f64 {
    1.0 + 4.0 * survey.max_grade.min(1.0)
        + 0.6 * survey.water_crossings as f64
        + 0.25 * survey.cliff_samples as f64
        + survey.climb_m / len.max(1.0)
}

fn local_grade(a: SettlementTier, b: SettlementTier) -> RoadGrade {
    if a == SettlementTier::Camp || b == SettlementTier::Camp {
        RoadGrade::Trail
    } else if a.is_fixed() && b.is_fixed() {
        RoadGrade::Post
    } else {
        RoadGrade::Rural
    }
}

fn zones(grade: RoadGrade, bridges: u32) -> (SurfaceZone, Vec<SurfaceZone>) {
    let mut zones = match grade {
        RoadGrade::Trail => vec![SurfaceZone::Trail],
        RoadGrade::Post | RoadGrade::Rural => vec![SurfaceZone::Carriageway, SurfaceZone::Shoulder],
        _ => vec![SurfaceZone::Carriageway, SurfaceZone::Sidewalk],
    };
    if bridges > 0 {
        zones.push(SurfaceZone::Bridge);
    }
    (zones[0], zones)
}

fn grade_factor(grade: RoadGrade) -> f64 {
    match grade {
        RoadGrade::Trail => 1.8,
        RoadGrade::Rural => 1.3,
        _ => 1.0,
    }
}

impl TransportNetwork {
    /// Build the connected corridor graph for resolved settlements.
    pub fn build(surveyor: &TerrainSurveyor, settlements: &[Settlement]) -> Self {
        let chart = surveyor.chart();
        let n = settlements.len();
        let roads = &chart.roads;
        let mut dsu = Dsu((0..n + roads.len()).collect());
        // Road stops: (road index) -> list of (s, node) where node < n is a settlement.
        let mut stops: Vec<Vec<(f64, usize)>> = vec![Vec::new(); roads.len()];
        for (i, s) in settlements.iter().enumerate() {
            if !s.tier.is_fixed() {
                continue;
            }
            for (ri, road) in roads.iter().enumerate() {
                if road.vertex_index(s.x, s.z).is_some() {
                    stops[ri].push((road.project(s.x, s.z).s_m, i));
                    dsu.union(i, n + ri);
                }
            }
        }

        let mut candidates: Vec<Candidate> = Vec::new();
        for (i, s) in settlements.iter().enumerate() {
            if s.tier.is_fixed() {
                continue;
            }
            let c = [s.x, s.z];
            for (ri, road) in roads.iter().enumerate() {
                if s.tier == SettlementTier::PostStation && s.road_id.as_deref() != Some(road.id.as_str()) {
                    continue;
                }
                let proj = road.project(s.x, s.z);
                if proj.distance_m > MAX_SPUR_M {
                    continue;
                }
                let survey = surveyor.survey_segment(c, proj.point, SURVEY_PITCH_M);
                if survey.open_water_samples > 0 {
                    continue;
                }
                let cost = if s.tier == SettlementTier::PostStation {
                    0.0
                } else {
                    proj.distance_m * penalty(proj.distance_m, &survey)
                };
                candidates.push(Candidate {
                    cost_q: q_mm(cost),
                    from: i,
                    target: Target::Road { road: ri, s_q: q_mm(proj.s_m) },
                    point: proj.point,
                    s_m: proj.s_m,
                    ocean: survey.open_water_samples as u32,
                    bridges: survey.water_crossings as u32,
                    max_grade: survey.max_grade,
                });
            }
            if s.tier == SettlementTier::PostStation {
                continue;
            }
            let mut near: Vec<(i64, usize)> = settlements
                .iter()
                .enumerate()
                .filter(|&(j, _)| j != i)
                .map(|(j, o)| (q_mm(dist(c, [o.x, o.z])), j))
                .filter(|&(d, _)| (d as f64) / 1000.0 <= MAX_LINK_M)
                .collect();
            near.sort();
            for &(d_q, j) in near.iter().take(LINK_NEIGHBORS) {
                let o = &settlements[j];
                let len = d_q as f64 / 1000.0;
                let survey = surveyor.survey_segment(c, [o.x, o.z], SURVEY_PITCH_M);
                if survey.open_water_samples > 0 {
                    continue;
                }
                candidates.push(Candidate {
                    cost_q: q_mm(len * penalty(len, &survey)),
                    from: i,
                    target: Target::Settlement(j),
                    point: [o.x, o.z],
                    s_m: 0.0,
                    ocean: 0,
                    bridges: survey.water_crossings as u32,
                    max_grade: survey.max_grade,
                });
            }
        }
        candidates.sort_by(|a, b| {
            (a.cost_q, &settlements[a.from].id, a.target).cmp(&(b.cost_q, &settlements[b.from].id, b.target))
        });

        let mut chosen: Vec<Candidate> = Vec::new();
        for cand in candidates {
            let other = match cand.target {
                Target::Road { road, .. } => n + road,
                Target::Settlement(j) => j,
            };
            if dsu.union(cand.from, other) {
                chosen.push(cand);
            }
        }
        // Fallback: join leftover components over land only. Every cross-component
        // settlement pair and settlement-to-trunk spur is tried once, shortest first, so
        // the pass is a deterministic Kruskal over straight land corridors. Components
        // still cut off by open water stay disconnected and are pruned by the caller.
        if (0..n).any(|i| dsu.find(i) != dsu.find(0)) {
            let mut fallback: Vec<(i64, usize, Target)> = Vec::new();
            for i in 0..n {
                let a = &settlements[i];
                for (j, b) in settlements.iter().enumerate().skip(i + 1) {
                    if dsu.find(i) != dsu.find(j) {
                        fallback.push((q_mm(dist([a.x, a.z], [b.x, b.z])), i, Target::Settlement(j)));
                    }
                }
                if !a.tier.is_fixed() {
                    for (ri, road) in roads.iter().enumerate() {
                        if dsu.find(i) != dsu.find(n + ri) {
                            let proj = road.project(a.x, a.z);
                            fallback.push((q_mm(proj.distance_m), i, Target::Road { road: ri, s_q: q_mm(proj.s_m) }));
                        }
                    }
                }
            }
            fallback.sort();
            for (_, i, target) in fallback {
                let other = match target {
                    Target::Road { road, .. } => n + road,
                    Target::Settlement(j) => j,
                };
                if dsu.find(i) == dsu.find(other) {
                    continue;
                }
                let a = [settlements[i].x, settlements[i].z];
                let (point, s_m) = match target {
                    Target::Road { road, .. } => {
                        let proj = roads[road].project(a[0], a[1]);
                        (proj.point, proj.s_m)
                    }
                    Target::Settlement(j) => ([settlements[j].x, settlements[j].z], 0.0),
                };
                let survey = surveyor.survey_segment(a, point, SURVEY_PITCH_M);
                if survey.open_water_samples > 0 {
                    continue;
                }
                dsu.union(i, other);
                chosen.push(Candidate {
                    cost_q: 0,
                    from: i,
                    target,
                    point,
                    s_m,
                    ocean: 0,
                    bridges: survey.water_crossings as u32,
                    max_grade: survey.max_grade,
                });
            }
        }

        // Materialize nodes.
        let mut nodes: Vec<NetworkNode> = settlements
            .iter()
            .enumerate()
            .map(|(i, s)| NetworkNode {
                id: s.id.clone(),
                kind: NetworkNodeKind::Settlement,
                position: [s.x, s.z],
                settlement_index: Some(i),
                road_id: None,
                s_m: None,
            })
            .collect();
        let mut junctions: BTreeMap<(usize, i64), usize> = BTreeMap::new();
        let mut corridors: Vec<Corridor> = Vec::new();
        for cand in &chosen {
            let a = &settlements[cand.from];
            match cand.target {
                Target::Road { road, s_q } => {
                    // Snap to an existing stop within a meter so no zero-length trunk forms.
                    let existing = stops[road]
                        .iter()
                        .find(|(s, _)| (s - cand.s_m).abs() < 1.0)
                        .map(|&(_, node)| node);
                    let node = match existing {
                        Some(node) => node,
                        None => *junctions.entry((road, s_q)).or_insert_with(|| {
                            nodes.push(NetworkNode {
                                id: format!("junction_{}_{s_q}", roads[road].id),
                                kind: NetworkNodeKind::Junction,
                                position: cand.point,
                                settlement_index: None,
                                road_id: Some(roads[road].id.clone()),
                                s_m: Some(cand.s_m),
                            });
                            stops[road].push((cand.s_m, nodes.len() - 1));
                            nodes.len() - 1
                        }),
                    };
                    let grade = if a.tier == SettlementTier::Camp {
                        RoadGrade::Trail
                    } else {
                        RoadGrade::Rural
                    };
                    corridors.push(straight(
                        format!("spur_{}", a.id),
                        CorridorKind::Spur,
                        grade,
                        &nodes,
                        cand.from,
                        node,
                        cand,
                    ));
                }
                Target::Settlement(j) => {
                    let grade = local_grade(a.tier, settlements[j].tier);
                    let (lo, hi) = if a.id < settlements[j].id { (cand.from, j) } else { (j, cand.from) };
                    corridors.push(straight(
                        format!("link_{}__{}", settlements[lo].id, settlements[hi].id),
                        CorridorKind::Link,
                        grade,
                        &nodes,
                        lo,
                        hi,
                        cand,
                    ));
                }
            }
        }
        for (ri, road) in roads.iter().enumerate() {
            let list = &mut stops[ri];
            list.sort_by(|a, b| a.0.total_cmp(&b.0).then(nodes[a.1].id.cmp(&nodes[b.1].id)));
            for (k, pair) in list.windows(2).enumerate() {
                let ((sa, na), (sb, nb)) = (pair[0], pair[1]);
                if na == nb {
                    continue;
                }
                let mut points = road.polyline_between(sa, sb);
                if points.len() < 2 {
                    points = vec![nodes[na].position, nodes[nb].position];
                }
                points[0] = nodes[na].position;
                let last = points.len() - 1;
                points[last] = nodes[nb].position;
                let mut bridges = 0;
                let mut max_grade: f64 = 0.0;
                for seg in points.windows(2) {
                    let survey = surveyor.survey_segment(seg[0], seg[1], SURVEY_PITCH_M);
                    bridges += survey.water_crossings as u32;
                    max_grade = max_grade.max(survey.max_grade);
                }
                let (surface_zone, zone_list) = zones(RoadGrade::Post, bridges);
                let length_m = points.windows(2).map(|p| dist(p[0], p[1])).sum();
                corridors.push(Corridor {
                    id: format!("trunk_{}_{k}", road.id),
                    kind: CorridorKind::Trunk,
                    grade: RoadGrade::Post,
                    surface_zone,
                    zones: zone_list,
                    width_m: road.width_m,
                    from: na,
                    to: nb,
                    from_id: nodes[na].id.clone(),
                    to_id: nodes[nb].id.clone(),
                    road_id: Some(road.id.clone()),
                    points,
                    length_m,
                    bridge_count: bridges,
                    open_water_samples: 0,
                    max_grade,
                });
            }
        }
        corridors.sort_by(|a, b| a.id.cmp(&b.id));
        Self { nodes, corridors }
    }

    pub fn node_index(&self, id: &str) -> Option<usize> {
        self.nodes.iter().position(|n| n.id == id)
    }

    /// Deterministic outgoing compass bearings (atlas degrees) of all corridors touching
    /// `settlement_id`, sorted and deduplicated within 3 degrees. Used so procedural
    /// village lane spines and perimeter hedgerow gateways align seamlessly with external
    /// spur/link roads.
    pub fn approach_bearings_for(&self, settlement_id: &str) -> Vec<f64> {
        let mut bearings = Vec::new();
        for c in &self.corridors {
            if c.points.len() < 2 {
                continue;
            }
            if c.from_id == settlement_id {
                bearings.push(bearing_deg(c.points[0], c.points[1]));
            } else if c.to_id == settlement_id {
                let last = c.points.len() - 1;
                bearings.push(bearing_deg(c.points[last], c.points[last - 1]));
            }
        }
        bearings.sort_by(f64::total_cmp);
        let mut deduped: Vec<f64> = Vec::with_capacity(bearings.len());
        for b in bearings {
            if deduped
                .iter()
                .all(|&prev| ((b - prev + 540.0).rem_euclid(360.0) - 180.0).abs() >= 3.0)
            {
                deduped.push(b);
            }
        }
        deduped
    }

    /// Nodes reachable from `start` over corridors (`false` everywhere if out of range).
    pub fn reachable_from(&self, start: usize) -> Vec<bool> {
        let mut seen = vec![false; self.nodes.len()];
        if start >= self.nodes.len() {
            return seen;
        }
        let adj = self.adjacency();
        let mut stack = vec![start];
        seen[start] = true;
        while let Some(u) = stack.pop() {
            for &(v, _) in &adj[u] {
                if !seen[v] {
                    seen[v] = true;
                    stack.push(v);
                }
            }
        }
        seen
    }

    fn adjacency(&self) -> Vec<Vec<(usize, usize)>> {
        let mut adj = vec![Vec::new(); self.nodes.len()];
        for (ci, c) in self.corridors.iter().enumerate() {
            if c.from < adj.len() && c.to < adj.len() {
                adj[c.from].push((c.to, ci));
                adj[c.to].push((c.from, ci));
            }
        }
        adj
    }

    /// Deterministic Dijkstra over grade-weighted corridor lengths.
    pub fn shortest_path(&self, from: usize, to: usize) -> Option<(Vec<usize>, Vec<usize>, f64)> {
        if from >= self.nodes.len() || to >= self.nodes.len() {
            return None;
        }
        let adj = self.adjacency();
        let mut best = vec![i64::MAX; self.nodes.len()];
        let mut prev: Vec<Option<(usize, usize)>> = vec![None; self.nodes.len()];
        let mut heap = BinaryHeap::new();
        best[from] = 0;
        heap.push(HeapItem(0, from));
        while let Some(HeapItem(cost, u)) = heap.pop() {
            if cost > best[u] {
                continue;
            }
            if u == to {
                break;
            }
            for &(v, ci) in &adj[u] {
                let c = &self.corridors[ci];
                let next = cost + q_mm(c.length_m * grade_factor(c.grade));
                if next < best[v] {
                    best[v] = next;
                    prev[v] = Some((u, ci));
                    heap.push(HeapItem(next, v));
                }
            }
        }
        if best[to] == i64::MAX {
            return None;
        }
        let (mut nodes, mut edges) = (vec![to], Vec::new());
        let mut cur = to;
        let mut length = 0.0;
        while let Some((p, ci)) = prev[cur] {
            edges.push(ci);
            length += self.corridors[ci].length_m;
            nodes.push(p);
            cur = p;
            if cur == from {
                break;
            }
        }
        nodes.reverse();
        edges.reverse();
        Some((nodes, edges, length))
    }

    pub fn trade_route(&self, from_id: &str, to_id: &str) -> TradeRoute {
        let id = format!("trade_{from_id}__{to_id}");
        let path = self
            .node_index(from_id)
            .zip(self.node_index(to_id))
            .and_then(|(a, b)| self.shortest_path(a, b));
        match path {
            Some((nodes, edges, length_m)) => TradeRoute {
                id,
                from_id: from_id.to_string(),
                to_id: to_id.to_string(),
                node_path: nodes.iter().map(|&i| self.nodes[i].id.clone()).collect(),
                corridor_ids: edges.iter().map(|&i| self.corridors[i].id.clone()).collect(),
                length_m,
                connected: true,
            },
            None => TradeRoute {
                id,
                from_id: from_id.to_string(),
                to_id: to_id.to_string(),
                node_path: Vec::new(),
                corridor_ids: Vec::new(),
                length_m: 0.0,
                connected: false,
            },
        }
    }

    /// Full graph audit: BFS reachability, orphans, endpoint continuity, ocean crossings.
    pub fn verify(&self, settlement_count: usize, trade_routes: &[TradeRoute]) -> ReachabilityReport {
        let adj = self.adjacency();
        let mut seen = vec![false; self.nodes.len()];
        let mut components = 0;
        for start in 0..self.nodes.len() {
            if seen[start] {
                continue;
            }
            components += 1;
            let mut stack = vec![start];
            seen[start] = true;
            while let Some(u) = stack.pop() {
                for &(v, _) in &adj[u] {
                    if !seen[v] {
                        seen[v] = true;
                        stack.push(v);
                    }
                }
            }
        }
        let reach = self.reachable_from(0);
        let unreachable: Vec<String> = (0..self.nodes.len())
            .filter(|&i| !reach[i])
            .map(|i| self.nodes[i].id.clone())
            .collect();
        let orphaned: Vec<String> = (0..self.nodes.len())
            .filter(|&i| adj[i].is_empty())
            .map(|i| self.nodes[i].id.clone())
            .collect();
        let mut discontinuities = Vec::new();
        let mut open_water_crossings = Vec::new();
        let mut total = 0.0;
        for c in &self.corridors {
            let ok_nodes = c.from < self.nodes.len() && c.to < self.nodes.len();
            let finite = c.points.iter().all(|p| p[0].is_finite() && p[1].is_finite());
            let ends = ok_nodes
                && c.points.len() >= 2
                && c.points[0] == self.nodes[c.from].position
                && c.points[c.points.len() - 1] == self.nodes[c.to].position;
            let length: f64 = c.points.windows(2).map(|p| dist(p[0], p[1])).sum();
            if !finite || !ends || (length - c.length_m).abs() > 1e-6 || c.length_m <= 0.0 {
                discontinuities.push(c.id.clone());
            }
            if c.open_water_samples > 0 {
                open_water_crossings.push(c.id.clone());
            }
            total += c.length_m;
        }
        let disconnected_trade_routes: Vec<String> = trade_routes
            .iter()
            .filter(|r| !r.connected)
            .map(|r| r.id.clone())
            .collect();
        ReachabilityReport {
            ok: components == 1
                && unreachable.is_empty()
                && orphaned.is_empty()
                && discontinuities.is_empty()
                && open_water_crossings.is_empty()
                && disconnected_trade_routes.is_empty(),
            node_count: self.nodes.len(),
            settlement_count,
            corridor_count: self.corridors.len(),
            components,
            unreachable,
            orphaned,
            discontinuities,
            open_water_crossings,
            disconnected_trade_routes,
            total_length_m: total,
        }
    }
}

fn straight(
    id: String,
    kind: CorridorKind,
    grade: RoadGrade,
    nodes: &[NetworkNode],
    from: usize,
    to: usize,
    cand: &Candidate,
) -> Corridor {
    let points = vec![nodes[from].position, nodes[to].position];
    let (surface_zone, zone_list) = zones(grade, cand.bridges);
    Corridor {
        id,
        kind,
        grade,
        surface_zone,
        zones: zone_list,
        width_m: grade_width_m(grade),
        from,
        to,
        from_id: nodes[from].id.clone(),
        to_id: nodes[to].id.clone(),
        road_id: nodes[to].road_id.clone(),
        length_m: dist(points[0], points[1]),
        points,
        bridge_count: cand.bridges,
        open_water_samples: cand.ocean,
        max_grade: cand.max_grade,
    }
}

#[derive(PartialEq, Eq)]
struct HeapItem(i64, usize);

impl Ord for HeapItem {
    fn cmp(&self, other: &Self) -> Ordering {
        other.0.cmp(&self.0).then_with(|| other.1.cmp(&self.1))
    }
}

impl PartialOrd for HeapItem {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}
