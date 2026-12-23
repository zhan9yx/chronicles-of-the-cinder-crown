//! Detailed site grading after massing has been chosen. Frontages are surveyed separately
//! from the long-distance climbing streets. Reconcile both before any foundation is probed.
use super::super::parcels::urban_blocks::BuildingTypology;
use super::*;
use std::collections::BinaryHeap;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EntranceApproach {
    pub placement_id: String,
    pub street_id: String,
    pub path_xyz: Vec<[f64; 3]>,
    pub width_m: f64,
}

type Pt = [f64; 2];
fn distance(a: Pt, b: Pt) -> f64 {
    (a[0] - b[0]).hypot(a[1] - b[1])
}

fn frontages(plan: &UrbanBlocksPlan) -> Result<Vec<RoadSection>, SiteError> {
    let mut roads = Vec::new();
    for st in &plan.street_frontages {
        let length: f64 = st
            .polyline_xz
            .windows(2)
            .map(|w| distance(w[0], w[1]))
            .sum();
        let mut s = 0.;
        let mut pts = vec![];
        for (i, &[x, z]) in st.polyline_xz.iter().enumerate() {
            if i > 0 {
                s += distance(st.polyline_xz[i - 1], [x, z]);
            }
            let y = st.elevation_band_m[0]
                + (st.elevation_band_m[1] - st.elevation_band_m[0]) * s / length;
            pts.push(RoadPointQ::from_meters(x, y, z)?);
        }
        let mut rd = RoadSection::new_surface(
            &st.id,
            pts,
            meters_to_q(st.width_m)?,
            RoadTransitionProfile::FlagstoneAlley,
        );
        rd.kind = st.kind;
        rd.validate()?;
        roads.push(rd);
    }
    roads.sort_by(|a, b| a.id.cmp(&b.id));
    Ok(roads)
}

// Clearance is measured against the complete parcel set, including the buildings behind
// the first row. A visibility graph around inflated footprints gives a continuous route
// even where the direct perpendicular from an inner court runs through another house.
const WALK_WIDTH: f64 = 1.20;
const RADIUS: f64 = WALK_WIDTH * 0.5;
struct Lot {
    bounds: [f64; 4],
    center: Pt,
}
impl Lot {
    fn intersects(&self, a: Pt, b: Pt) -> bool {
        let mut enter: f64 = 0.;
        let mut exit: f64 = 1.;
        for i in 0..2 {
            let lo = self.bounds[i] - RADIUS;
            let hi = self.bounds[i + 2] + RADIUS;
            if a[i].max(b[i]) <= lo || a[i].min(b[i]) >= hi {
                return false;
            }
            let d = b[i] - a[i];
            if d.abs() > 1e-8 {
                let t = (lo - a[i]) / d;
                let u = (hi - a[i]) / d;
                enter = enter.max(t.min(u));
                exit = exit.min(t.max(u));
            }
        }
        enter < exit
    }
}

fn project(p: Pt, rd: &RoadSection) -> [f64; 3] {
    let mut best = [0.; 3];
    let mut dist = f64::INFINITY;
    for w in rd.centerline.windows(2) {
        let a = w[0].to_meters();
        let b = w[1].to_meters();
        let dx = b[0] - a[0];
        let dz = b[2] - a[2];
        let t = (((p[0] - a[0]) * dx + (p[1] - a[2]) * dz) / (dx * dx + dz * dz)).clamp(0., 1.);
        let q = [a[0] + t * dx, a[1] + t * (b[1] - a[1]), a[2] + t * dz];
        let d = distance(p, [q[0], q[2]]);
        if d < dist {
            best = q;
            dist = d;
        }
    }
    best
}

fn route(start: Pt, end: Pt, lots: &[&Lot]) -> Option<Vec<Pt>> {
    let clear = |a, b| !lots.iter().any(|l| l.intersects(a, b));
    if clear(start, end) {
        return Some(vec![start, end]);
    }
    if !clear(start, start) || !clear(end, end) {
        return None;
    }
    let mut points = vec![start, end];
    for lot in lots {
        let [x, z, u, v] = lot.bounds;
        let r = RADIUS + 0.01;
        for corner in [
            [x - r, z - r],
            [u + r, z - r],
            [x - r, v + r],
            [u + r, v + r],
        ] {
            if clear(corner, corner) {
                points.push(corner);
            }
        }
    }
    let mut queue = BinaryHeap::new();
    let mut costs = vec![u64::MAX; points.len()];
    let mut parent = vec![0; points.len()];
    costs[0] = 0;
    queue.push(std::cmp::Reverse((0, 0)));
    while let Some(std::cmp::Reverse((cost, i))) = queue.pop() {
        if cost != costs[i] {
            continue;
        }
        if i == 1 {
            let mut path = vec![end];
            let mut k = 1;
            while k != 0 {
                k = parent[k];
                path.push(points[k]);
            }
            path.reverse();
            return Some(path);
        }
        for (k, &p) in points.iter().enumerate() {
            let next = cost + (distance(points[i], p) * 2000.).round() as u64;
            if next < costs[k] && clear(points[i], p) {
                costs[k] = next;
                parent[k] = i;
                queue.push(std::cmp::Reverse((next, k)));
            }
        }
    }
    None
}

fn connect(
    b: &mut SolvedBuildingEnvelope,
    index: usize,
    lots: &[Lot],
    fronts: &[RoadSection],
) -> Result<(EntranceApproach, RoadSection), SiteError> {
    let env = &mut b.envelope;
    let lot = &lots[index];
    let [x, y, z] = env.entrance_xyz;
    let [cx, cz] = lot.center;
    let [min_x, min_z, max_x, max_z] = lot.bounds;
    let mut doors = vec![[x, z]];
    if b.typology != BuildingTypology::Anchor {
        doors.extend([
            [2. * cx - x, 2. * cz - z],
            [cx, min_z],
            [cx, max_z],
            [min_x, cz],
            [max_x, cz],
        ]);
    }
    let mut choices = vec![];
    for (idx, door) in doors.into_iter().enumerate() {
        let d = distance(door, lot.center);
        let dir = [(door[0] - cx) / d, (door[1] - cz) / d];
        let landing = [door[0] + dir[0] * 1.5, door[1] + dir[1] * 1.5];
        if lots
            .iter()
            .enumerate()
            .any(|(j, l)| j != index && l.intersects(door, landing))
        {
            continue;
        }
        for rd in fronts {
            let goal = project(landing, rd);
            let end = [goal[0], goal[2]];
            let len = distance(landing, end);
            let penalty =
                if rd.id == env.street_edge_id { 0. } else { 12. } + if idx == 0 { 0. } else { 6. };
            choices.push((penalty + len, penalty, door, landing, goal, rd));
        }
    }
    choices.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut best = f64::INFINITY;
    let mut selected = None;
    for (bound, penalty, door, landing, goal, rd) in choices {
        if bound >= best {
            break;
        }
        let end = [goal[0], goal[2]];
        let near: Vec<_> = lots
            .iter()
            .filter(|l| {
                (0..2).all(|k| {
                    l.bounds[k] <= end[k].max(landing[k]) + 28.
                        && l.bounds[k + 2] >= end[k].min(landing[k]) - 28.
                })
            })
            .collect();
        let Some(mut path) = route(landing, end, &near) else {
            continue;
        };
        // Join the first accessible street cross-section after rounding a corner.
        // Continuing diagonally back to the original projected point would run
        // along the shop fronts, cutting across neighbouring doorstep landings.
        let mut goal = goal;
        for i in 1..path.len() - 1 {
            let junction = project(path[i], rd);
            let foot = [junction[0], junction[2]];
            if !lots.iter().any(|l| l.intersects(path[i], foot)) {
                goal = junction;
                path.truncate(i + 1);
                if distance(path[i], foot) > 0.001 {
                    path.push(foot);
                }
                break;
            }
        }
        if path
            .windows(2)
            .any(|w| lots.iter().any(|l| l.intersects(w[0], w[1])))
        {
            continue;
        }
        let len = path.windows(2).map(|w| distance(w[0], w[1])).sum::<f64>();
        let residual = ((goal[1] - y).abs() - len * 0.40).max(0.);
        let score = penalty + len + residual * 8.;
        if score < best {
            best = score;
            selected = Some((door, goal, rd, path, len));
        }
    }
    let Some((door, goal, rd, path, len)) = selected else {
        return Err(SiteError::EntranceDisconnected {
            placement_id: env.placement_id.clone(),
            entrance_id: format!("{}_entrance", env.placement_id),
            reason: "no clear route to a surveyed street".into(),
        });
    };
    let floor = if b.typology == BuildingTypology::Anchor {
        y
    } else {
        y.clamp(goal[1] - len * 0.40, goal[1] + len * 0.40)
    };
    let floor = meters_to_q(floor)?.to_meters();
    let delta = floor - env.floor_y_m;
    env.floor_y_m = floor;
    env.eave_y_m += delta;
    env.ridge_y_m += delta;
    b.foundation_depth_m += delta;
    b.signed_cut_fill_m += delta;
    b.fill_depth_m = b.signed_cut_fill_m.max(0.);
    b.cut_depth_m = (-b.signed_cut_fill_m).max(0.);
    env.street_edge_id = rd.id.clone();
    env.entrance_xyz = [door[0], floor, door[1]];
    if door != [x, z] && distance(door, [2. * cx - x, 2. * cz - z]) < 0.01 {
        b.yaw_deg = (b.yaw_deg + 180.).rem_euclid(360.);
    }
    b.entrance_to_street_m = (len + 1.5 - rd.width_q.to_meters() / 2.).max(0.);
    let mut pts = vec![RoadPointQ::from_meters(door[0], floor, door[1])?];
    let mut run = 0.;
    for (i, &p) in path.iter().enumerate() {
        if i > 0 {
            run += distance(p, path[i - 1]);
        }
        let level = floor + (goal[1] - floor) * (run / len.max(1e-6));
        let point = RoadPointQ::from_meters(p[0], level, p[1])?;
        if pts.last().unwrap().xz() != point.xz() {
            pts.push(point);
        }
    }
    let id = format!("approach/{}", env.placement_id);
    let mut road = RoadSection::new_surface(
        id,
        pts,
        meters_to_q(WALK_WIDTH)?,
        RoadTransitionProfile::FlagstoneAlley,
    );
    road.transition_width_q = meters_to_q(1.5)?;
    if (goal[1] - floor).abs() > len * 0.12 {
        road.kind = StreetKind::StairStreet;
        road.surface_class = SurfaceClass::AshlarMasonry;
    }
    road.validate()?;
    Ok((
        EntranceApproach {
            placement_id: env.placement_id.clone(),
            street_id: rd.id.clone(),
            path_xyz: road.centerline.iter().map(|p| p.to_meters()).collect(),
            width_m: WALK_WIDTH,
        },
        road,
    ))
}

pub(super) fn plan(
    urban: &mut UrbanBlocksSolution,
    blocks: &UrbanBlocksPlan,
    roads: &mut Vec<RoadSection>,
    parcels: &mut Vec<ParcelConstraint>,
) -> Result<Vec<EntranceApproach>, SiteError> {
    let fronts = frontages(blocks)?;
    let lots: Vec<_> = urban
        .buildings
        .iter()
        .map(|b| {
            let bounds = polygon_aabb_xz(&b.envelope.footprint_xz).unwrap();
            Lot {
                bounds,
                center: [(bounds[0] + bounds[2]) * 0.5, (bounds[1] + bounds[3]) * 0.5],
            }
        })
        .collect();
    let mut approaches = vec![];
    for (i, b) in urban.buildings.iter_mut().enumerate() {
        let (approach, road) = connect(b, i, &lots, &fronts)?;
        let street_y = road.centerline.last().expect("validated road").y_q;
        roads.push(road);
        approaches.push(approach);
        // Reserve a separate municipal subgrade, below the finished floor. Residual
        // load is carried by masonry, classified from actual perimeter and column probes.
        let seat = building_seat_from_envelope(&b.envelope, SupportMode::Adaptive)?;
        // Balance earthworks between the existing bank and surveyed street, leaving
        // at least one course below the sill for drainage. Do not cap fill at a
        // foundation-mode boundary: a high podium still needs a real vault or replan.
        let natural_y = meters_to_q(b.envelope.floor_y_m - b.signed_cut_fill_m)?;
        let balanced_y = Q((natural_y.0 + street_y.0).div_euclid(2));
        let subgrade_y = balanced_y.min(seat.floor_y_q - super::super::types::STAIR_RISER_Q);
        let mut pad = ParcelConstraint::new(
            format!("terrace/{}", seat.placement_id),
            seat.footprint,
            subgrade_y,
            meters_to_q(3.)?,
        );
        pad.locked = true;
        pad.edge_style = ParcelEdgeStyle::RetainingWall;
        parcels.push(pad);
    }
    roads.extend(fronts);
    Ok(approaches)
}

pub(super) fn refresh(urban: &mut UrbanBlocksSolution, plans: &[FoundationPlan]) {
    let modes: BTreeMap<_, _> = plans
        .iter()
        .map(|p| (p.placement_id.as_str(), p.resolved_mode))
        .collect();
    for b in &mut urban.buildings {
        if let Some(mode) = modes.get(b.envelope.placement_id.as_str()) {
            b.support_mode = *mode;
        }
    }
    let by_id: BTreeMap<_, _> = urban
        .buildings
        .iter()
        .map(|b| (b.envelope.placement_id.as_str(), b))
        .collect();
    for block in &mut urban.blocks {
        for b in &mut block.buildings {
            *b = by_id[b.envelope.placement_id.as_str()].clone();
        }
    }
    urban.envelopes = urban.buildings.iter().map(|b| b.envelope.clone()).collect();
}
