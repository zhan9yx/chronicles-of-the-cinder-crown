//! Per-settlement layouts, service facilities and supply hooks.
//!
//! Fixed content (districts, landmarks, arterials, waterways, quest anchors) is a pure
//! function of the atlas and the frozen catalog. Seeded content (secondary lanes, shop
//! mix, blocks, cottages, fields, stalls, dressing and interior seeds) is a pure function
//! of `(world seed, settlement id)`.

use serde::Serialize;

use super::catalog::{CityBlueprint, TownBlueprint};
use super::{
    bearing_deg, dist, hash_str, hash_words, polar, unit, FacilityKind, ResourceKind,
    SettlementTier,
};
use crate::relief::road_detail::RoadGrade;
use crate::relief::street_section::StreetCrossSectionProfile;
use crate::urban_grammar::DistrictArchetype;
use crate::world_gen::atlas::{Site, WorldAtlas};

const SALT_LANES: u64 = 0x1A70_0000_0000_0001;
const SALT_SHOPS: u64 = 0x1A70_0000_0000_0002;
const SALT_PLOTS: u64 = 0x1A70_0000_0000_0003;
const SALT_DRESS: u64 = 0x1A70_0000_0000_0004;
const SALT_INTERIOR: u64 = 0x1A70_0000_0000_0005;

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct District {
    pub id: String,
    pub archetype: DistrictArchetype,
    pub inner_m: f64,
    pub outer_m: f64,
    /// Angular span `[start_deg, end_deg)`; `end_deg` may exceed 360 when wrapping.
    pub start_deg: f64,
    pub end_deg: f64,
    pub fixed: bool,
}

impl District {
    pub fn contains_polar(&self, bearing: f64, r_m: f64) -> bool {
        if r_m < self.inner_m || r_m > self.outer_m {
            return false;
        }
        let span = self.end_deg - self.start_deg;
        span >= 360.0 || (bearing - self.start_deg).rem_euclid(360.0) < span
    }
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Landmark {
    pub id: String,
    pub kind: String,
    pub position: [f64; 2],
    pub narrative: bool,
}

/// Street polyline inside a settlement footprint.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Lane {
    pub id: String,
    pub grade: RoadGrade,
    pub width_m: f64,
    pub points: Vec<[f64; 2]>,
    pub fixed: bool,
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct WaterwayRef {
    pub id: String,
    /// `river` or `coast`.
    pub kind: &'static str,
    pub distance_m: f64,
    pub bank_point: [f64; 2],
}

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct QuestAnchor {
    pub id: String,
    pub position: [f64; 2],
}

/// Oriented rectangular plot (block, cottage, field, stall, tent).
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Plot {
    pub id: String,
    pub kind: &'static str,
    pub position: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
}

impl Plot {
    pub fn bounding_radius(&self) -> f64 {
        self.half_extent[0].hypot(self.half_extent[1])
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub struct ShopCount {
    pub kind: &'static str,
    pub count: u32,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize)]
pub struct FacilityCount {
    pub kind: FacilityKind,
    pub count: u32,
}

/// Economy integration hook: produced goods, ration demand, storage and garrison.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct SupplyHook {
    pub market_region_id: String,
    pub produces: Vec<ResourceKind>,
    pub food_demand_per_day: u32,
    pub storage_capacity: u32,
    pub garrison: u32,
}

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct SettlementLayout {
    pub districts: Vec<District>,
    pub landmarks: Vec<Landmark>,
    pub arterials: Vec<Lane>,
    pub lanes: Vec<Lane>,
    pub waterways: Vec<WaterwayRef>,
    pub quest_anchors: Vec<QuestAnchor>,
    pub blocks: Vec<Plot>,
    pub cottages: Vec<Plot>,
    pub fields: Vec<Plot>,
    pub stalls: Vec<Plot>,
    pub shop_mix: Vec<ShopCount>,
    pub dressing_seed: u64,
    pub interior_seed: u64,
}

pub(crate) fn grade_width_m(grade: RoadGrade) -> f64 {
    StreetCrossSectionProfile::for_grade(grade).total_half_width_m() * 2.0
}

fn lane(id: String, grade: RoadGrade, points: Vec<[f64; 2]>, fixed: bool) -> Lane {
    Lane {
        id,
        grade,
        width_m: grade_width_m(grade),
        points,
        fixed,
    }
}

/// Fixed arterials: one per surveyed trunk direction leaving the site center.
fn arterials(chart: &WorldAtlas, site: &Site, grade: RoadGrade) -> Vec<Lane> {
    let center = [site.x, site.z];
    let mut out = Vec::new();
    for road in chart.roads_at_site(site) {
        let Some(i) = road.vertex_index(site.x, site.z) else {
            continue;
        };
        let mut dirs = Vec::new();
        if i + 1 < road.points.len() {
            dirs.push(("out", road.points[i + 1]));
        }
        if i > 0 {
            dirs.push(("in", road.points[i - 1]));
        }
        for (tag, toward) in dirs {
            let b = bearing_deg(center, toward);
            out.push(lane(
                format!("arterial_{}_{tag}", road.id),
                grade,
                vec![center, polar(center, b, site.radius_m)],
                true,
            ));
        }
    }
    out
}

fn arc(center: [f64; 2], r: f64, start: f64, end: f64) -> Vec<[f64; 2]> {
    let n = (((end - start) / 10.0).ceil() as usize).max(2);
    (0..=n)
        .map(|k| polar(center, start + (end - start) * k as f64 / n as f64, r))
        .collect()
}

const CITY_SHOPS: [(&str, f64); 12] = [
    ("bakery", 0.12),
    ("butcher", 0.08),
    ("tailor", 0.09),
    ("blacksmith", 0.08),
    ("apothecary", 0.06),
    ("general_store", 0.12),
    ("tavern", 0.12),
    ("jeweler", 0.04),
    ("bookbinder", 0.03),
    ("cartwright", 0.05),
    ("fishmonger", 0.08),
    ("chandler", 0.13),
];

fn shop_mix(seed: u64, id: &str, population: u32) -> Vec<ShopCount> {
    let total = f64::from(population) / 250.0;
    let salt = hash_str(id) as i64;
    CITY_SHOPS
        .iter()
        .enumerate()
        .map(|(i, &(kind, share))| {
            let u = unit(hash_words(seed, SALT_SHOPS, &[salt, i as i64]));
            ShopCount {
                kind,
                count: ((total * share * (0.65 + 0.7 * u)).round() as u32).max(1),
            }
        })
        .collect()
}

/// Seeded non-overlapping plot scatter in an annulus, avoiding reserved discs.
#[allow(clippy::too_many_arguments)]
fn scatter(
    seed: u64,
    owner: &str,
    kind: &'static str,
    center: [f64; 2],
    count: usize,
    r_range: (f64, f64),
    half: ([f64; 2], [f64; 2]),
    reserved: &mut Vec<([f64; 2], f64)>,
) -> Vec<Plot> {
    let salt = hash_str(owner) as i64 ^ hash_str(kind) as i64;
    let mut out = Vec::new();
    for k in 0..count as i64 {
        for t in 0..8_i64 {
            let h = hash_words(seed, SALT_PLOTS, &[salt, k, t]);
            let b = 360.0 * unit(h);
            let r = r_range.0 + (r_range.1 - r_range.0) * unit(h.rotate_left(17));
            let hx = half.0[0] + (half.1[0] - half.0[0]) * unit(h.rotate_left(31));
            let hz = half.0[1] + (half.1[1] - half.0[1]) * unit(h.rotate_left(47));
            let position = polar(center, b, r);
            let br = hx.hypot(hz);
            if reserved.iter().any(|&(p, pr)| dist(p, position) < pr + br + 2.0) {
                continue;
            }
            reserved.push((position, br));
            out.push(Plot {
                id: format!("{owner}_{kind}_{k}"),
                kind,
                position,
                half_extent: [hx, hz],
                yaw_deg: (b + 90.0).rem_euclid(360.0),
            });
            break;
        }
    }
    out
}

fn count_in(seed: u64, owner: &str, kind: &str, lo: u32, hi: u32) -> usize {
    let h = hash_words(seed, SALT_PLOTS ^ 0x77, &[hash_str(owner) as i64, hash_str(kind) as i64]);
    (lo + (h % u64::from(hi - lo + 1)) as u32) as usize
}

fn seeds(seed: u64, id: &str) -> (u64, u64) {
    let salt = hash_str(id) as i64;
    (
        hash_words(seed, SALT_DRESS, &[salt]),
        hash_words(seed, SALT_INTERIOR, &[salt]),
    )
}

/// Capital layout: frozen districts / landmarks / arterials / waterways; seeded lanes,
/// shop mix and market stalls.
pub fn capital_layout(seed: u64, chart: &WorldAtlas, site: &Site, bp: &CityBlueprint) -> SettlementLayout {
    let center = [site.x, site.z];
    let r = site.radius_m;
    let mut districts = Vec::new();
    for spec in bp.districts {
        if spec.inner_frac == 0.0 {
            let outer = bp
                .districts
                .iter()
                .filter(|d| d.inner_frac > 0.0)
                .map(|d| d.inner_frac)
                .fold(1.0_f64, f64::min);
            districts.push(District {
                id: spec.id.to_string(),
                archetype: spec.archetype,
                inner_m: 0.0,
                outer_m: outer * r,
                start_deg: 0.0,
                end_deg: 360.0,
                fixed: true,
            });
        } else if let Some((start, end)) = bp.ring_span(spec.id) {
            districts.push(District {
                id: spec.id.to_string(),
                archetype: spec.archetype,
                inner_m: spec.inner_frac * r,
                outer_m: r,
                start_deg: start,
                end_deg: end,
                fixed: true,
            });
        }
    }
    let landmarks = bp
        .landmarks
        .iter()
        .map(|m| Landmark {
            id: m.id.to_string(),
            kind: m.kind.to_string(),
            position: polar(center, m.bearing_deg, m.radius_frac * r),
            narrative: m.narrative,
        })
        .collect();
    let mut arterials = arterials(chart, site, RoadGrade::Ceremonial);
    for a in arterials.iter_mut().skip(1) {
        a.grade = RoadGrade::Commercial;
        a.width_m = grade_width_m(RoadGrade::Commercial);
    }
    let waterways = bp
        .waterways
        .iter()
        .filter_map(|&id| {
            if id == "coast" {
                let harbor = districts
                    .iter()
                    .find(|d| d.archetype == DistrictArchetype::Harbor && d.inner_m > 0.0)?;
                let mid = 0.5 * (harbor.start_deg + harbor.end_deg);
                return Some(WaterwayRef {
                    id: "coast".into(),
                    kind: "coast",
                    distance_m: r,
                    bank_point: polar(center, mid, r),
                });
            }
            let river = chart.river(id)?;
            let proj = river.project(site.x, site.z);
            Some(WaterwayRef {
                id: id.to_string(),
                kind: "river",
                distance_m: proj.distance_m,
                bank_point: proj.point,
            })
        })
        .collect();

    let mut lanes = Vec::new();
    let salt = hash_str(bp.site_id) as i64;
    for (di, d) in districts.iter().enumerate().filter(|(_, d)| d.inner_m > 0.0) {
        let h = hash_words(seed, SALT_LANES, &[salt, di as i64]);
        let n = 2 + (h % 3) as usize;
        let span = d.end_deg - d.start_deg;
        for k in 0..n {
            let jitter = unit(hash_words(seed, SALT_LANES, &[salt, di as i64, k as i64])) - 0.5;
            let b = d.start_deg + span * ((k as f64 + 0.5 + 0.3 * jitter) / n as f64);
            lanes.push(lane(
                format!("lane_{}_{k}", d.id),
                RoadGrade::Residential,
                vec![polar(center, b, d.inner_m * 1.02), polar(center, b, d.outer_m * 0.96)],
                false,
            ));
        }
        let ar = d.inner_m + (d.outer_m - d.inner_m) * (0.35 + 0.3 * unit(h.rotate_left(13)));
        lanes.push(lane(
            format!("lane_{}_arc", d.id),
            RoadGrade::Residential,
            arc(center, ar, d.start_deg + 2.0, d.end_deg - 2.0),
            false,
        ));
    }

    let mut reserved: Vec<([f64; 2], f64)> = bp
        .landmarks
        .iter()
        .map(|m| (polar(center, m.bearing_deg, m.radius_frac * r), 12.0))
        .collect();
    let mut stalls = Vec::new();
    for d in districts.iter().filter(|d| d.archetype == DistrictArchetype::Market) {
        let owner = format!("{}_{}", bp.site_id, d.id);
        let n = count_in(seed, &owner, "stall", 8, 16);
        let mid = 0.5 * (d.start_deg + d.end_deg);
        let square = polar(center, mid, 0.5 * (d.inner_m + d.outer_m));
        stalls.extend(scatter(
            seed,
            &owner,
            "stall",
            square,
            n,
            (4.0, 0.18 * r),
            ([1.5, 1.2], [2.5, 2.0]),
            &mut reserved,
        ));
    }
    let (dressing_seed, interior_seed) = seeds(seed, bp.site_id);
    SettlementLayout {
        districts,
        landmarks,
        arterials,
        lanes,
        waterways,
        quest_anchors: Vec::new(),
        blocks: Vec::new(),
        cottages: Vec::new(),
        fields: Vec::new(),
        stalls,
        shop_mix: shop_mix(seed, bp.site_id, bp.population),
        dressing_seed,
        interior_seed,
    }
}

fn concentric(
    r: f64,
    rings: &[(&str, DistrictArchetype, f64, f64)],
) -> Vec<District> {
    rings
        .iter()
        .map(|&(id, archetype, a, b)| District {
            id: id.to_string(),
            archetype,
            inner_m: a * r,
            outer_m: b * r,
            start_deg: 0.0,
            end_deg: 360.0,
            fixed: true,
        })
        .collect()
}

/// Town layout: frozen quest anchors and arterials; seeded blocks, cottages, fields, stalls.
pub fn town_layout(seed: u64, chart: &WorldAtlas, site: &Site, bp: &TownBlueprint) -> SettlementLayout {
    let center = [site.x, site.z];
    let r = site.radius_m;
    let quest_anchors: Vec<QuestAnchor> = bp
        .quest_anchors
        .iter()
        .map(|a| QuestAnchor {
            id: a.id.to_string(),
            position: polar(center, a.bearing_deg, a.radius_frac * r),
        })
        .collect();
    let mut reserved: Vec<([f64; 2], f64)> =
        quest_anchors.iter().map(|a| (a.position, 10.0)).collect();
    let id = bp.site_id;
    let blocks = scatter(
        seed,
        id,
        "block",
        center,
        count_in(seed, id, "block", 6, 10),
        (0.38 * r, 0.66 * r),
        ([10.0, 8.0], [18.0, 12.0]),
        &mut reserved,
    );
    let cottages = scatter(
        seed,
        id,
        "cottage",
        center,
        count_in(seed, id, "cottage", 14, 30),
        (0.36 * r, 0.70 * r),
        ([3.5, 3.0], [5.5, 4.5]),
        &mut reserved,
    );
    let fields = scatter(
        seed,
        id,
        "field",
        center,
        count_in(seed, id, "field", 3, 7),
        (0.80 * r, 0.86 * r),
        ([9.0, 7.0], [14.0, 10.0]),
        &mut reserved,
    );
    let stalls = scatter(
        seed,
        id,
        "stall",
        center,
        count_in(seed, id, "stall", 4, 10),
        (0.08 * r, 0.24 * r),
        ([1.4, 1.1], [2.2, 1.8]),
        &mut reserved,
    );
    let (dressing_seed, interior_seed) = seeds(seed, id);
    SettlementLayout {
        districts: concentric(
            r,
            &[
                ("town_core", DistrictArchetype::Market, 0.0, 0.35),
                ("town_quarter", DistrictArchetype::Village, 0.35, 0.72),
                ("town_fields", DistrictArchetype::Outskirts, 0.72, 1.0),
            ],
        ),
        landmarks: vec![Landmark {
            id: format!("{id}_signature"),
            kind: bp.identity.signature_facility().as_str().to_string(),
            position: quest_anchors.first().map_or(center, |a| a.position),
            narrative: true,
        }],
        arterials: arterials(chart, site, RoadGrade::Commercial),
        lanes: Vec::new(),
        waterways: Vec::new(),
        quest_anchors,
        blocks,
        cottages,
        fields,
        stalls,
        shop_mix: shop_mix(seed, id, bp.population),
        dressing_seed,
        interior_seed,
    }
}

/// Procedural village / post station / camp layout.
pub fn procedural_layout(
    seed: u64,
    id: &str,
    tier: SettlementTier,
    center: [f64; 2],
    r: f64,
) -> SettlementLayout {
    let mut reserved: Vec<([f64; 2], f64)> = vec![(center, 4.0)];
    let mut layout = SettlementLayout {
        landmarks: vec![Landmark {
            id: format!("{id}_heart"),
            kind: match tier {
                SettlementTier::Camp => "campfire",
                _ => "well",
            }
            .to_string(),
            position: center,
            narrative: false,
        }],
        ..SettlementLayout::default()
    };
    match tier {
        SettlementTier::Village => {
            layout.districts = concentric(
                r,
                &[
                    ("village_core", DistrictArchetype::Village, 0.0, 0.48),
                    ("village_fields", DistrictArchetype::Outskirts, 0.48, 1.0),
                ],
            );
            layout.cottages = scatter(
                seed,
                id,
                "cottage",
                center,
                count_in(seed, id, "cottage", 5, 14),
                (0.12 * r, 0.44 * r),
                ([3.5, 3.0], [5.0, 4.0]),
                &mut reserved,
            );
            layout.fields = scatter(
                seed,
                id,
                "field",
                center,
                count_in(seed, id, "field", 2, 5),
                (0.62 * r, 0.80 * r),
                ([10.0, 7.0], [16.0, 11.0]),
                &mut reserved,
            );
            layout.stalls = scatter(
                seed,
                id,
                "stall",
                center,
                count_in(seed, id, "stall", 0, 2),
                (6.0, 0.10 * r),
                ([1.3, 1.0], [2.0, 1.6]),
                &mut reserved,
            );
        }
        SettlementTier::PostStation => {
            layout.districts = concentric(
                r,
                &[("post_yard", DistrictArchetype::Outskirts, 0.0, 1.0)],
            );
            layout.cottages = scatter(
                seed,
                id,
                "relay_building",
                center,
                3,
                (0.25 * r, 0.6 * r),
                ([5.0, 4.0], [8.0, 6.0]),
                &mut reserved,
            );
        }
        _ => {
            layout.districts = concentric(
                r,
                &[("camp_ground", DistrictArchetype::Outskirts, 0.0, 1.0)],
            );
            layout.cottages = scatter(
                seed,
                id,
                "tent",
                center,
                count_in(seed, id, "tent", 3, 8),
                (0.2 * r, 0.7 * r),
                ([1.6, 1.4], [2.6, 2.0]),
                &mut reserved,
            );
        }
    }
    let (dressing_seed, interior_seed) = seeds(seed, id);
    layout.dressing_seed = dressing_seed;
    layout.interior_seed = interior_seed;
    layout
}

fn push(out: &mut Vec<FacilityCount>, kind: FacilityKind, count: u32) {
    if count == 0 {
        return;
    }
    if let Some(f) = out.iter_mut().find(|f| f.kind == kind) {
        f.count += count;
    } else {
        out.push(FacilityCount { kind, count });
    }
}

/// Deterministic service facility inventory by tier and identity.
pub fn facilities(
    tier: SettlementTier,
    population: u32,
    signature: Option<FacilityKind>,
    has_water: bool,
    economy: ResourceKind,
) -> Vec<FacilityCount> {
    use FacilityKind::*;
    let mut out = Vec::new();
    match tier {
        SettlementTier::Capital => {
            push(&mut out, Market, 3 + population / 12_000);
            push(&mut out, Inn, population / 4_000);
            push(&mut out, Temple, 2);
            push(&mut out, Barracks, 2);
            push(&mut out, Smithy, 2 + population / 15_000);
            push(&mut out, Healer, 1 + population / 10_000);
            push(&mut out, Well, population / 1_500);
            push(&mut out, Granary, 2);
            push(&mut out, Stable, 2);
            push(&mut out, PostOffice, 1);
            push(&mut out, Warehouse, 2);
            push(&mut out, Guildhall, 1);
            push(&mut out, Bank, 1);
            if has_water {
                push(&mut out, Dock, 1);
                push(&mut out, Mill, 1);
            }
        }
        SettlementTier::Town => {
            push(&mut out, Market, 1);
            push(&mut out, Inn, 1 + population / 2_500);
            push(&mut out, Temple, 1);
            push(&mut out, GuardPost, 1);
            push(&mut out, Smithy, 1);
            push(&mut out, Healer, 1);
            push(&mut out, Well, (population / 600).max(1));
            push(&mut out, Granary, 1);
            push(&mut out, Stable, 1);
            push(&mut out, PostOffice, 1);
        }
        SettlementTier::Village => {
            push(&mut out, Well, 1);
            push(&mut out, Granary, 1);
            push(&mut out, Shrine, 1);
            if population >= 150 {
                push(&mut out, Smithy, 1);
            }
            if has_water {
                push(&mut out, Mill, 1);
            }
            if economy == ResourceKind::Fish {
                push(&mut out, FishingDock, 1);
            }
        }
        SettlementTier::PostStation => {
            push(&mut out, Inn, 1);
            push(&mut out, Stable, 1);
            push(&mut out, Well, 1);
            push(&mut out, PostOffice, 1);
            push(&mut out, Smithy, 1);
        }
        SettlementTier::Camp => {
            push(&mut out, Campfire, 1);
            push(&mut out, Tent, 2 + population / 6);
            push(
                &mut out,
                match economy {
                    ResourceKind::Timber => Lumberyard,
                    ResourceKind::Ore => Mine,
                    ResourceKind::Stone => Quarry,
                    ResourceKind::Fish => FishingDock,
                    _ => HuntingLodge,
                },
                1,
            );
        }
    }
    if let Some(sig) = signature {
        push(&mut out, sig, 1);
    }
    out.sort();
    out
}

pub fn supply_hook(id: &str, tier: SettlementTier, population: u32, produces: &[ResourceKind]) -> SupplyHook {
    let (storage_days, garrison) = match tier {
        SettlementTier::Capital => (30, population / 40),
        SettlementTier::Town => (20, population / 60),
        SettlementTier::Village => (14, 0),
        SettlementTier::PostStation => (10, 4),
        SettlementTier::Camp => (5, 0),
    };
    let mut produces = produces.to_vec();
    produces.sort();
    produces.dedup();
    SupplyHook {
        market_region_id: format!("settlement:{id}"),
        produces,
        food_demand_per_day: population * 2,
        storage_capacity: population * 2 * storage_days,
        garrison,
    }
}
