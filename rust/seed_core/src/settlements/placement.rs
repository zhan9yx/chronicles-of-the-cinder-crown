//! Deterministic procedural villages, post stations and camps.
//!
//! Candidates come from a fixed world lattice of [`PROCEDURAL_CELL_M`] cells (anchored at
//! the atlas origin, independent of tile size) plus periodic roadside slots along every
//! surveyed trunk. Each candidate is a pure function of `(seed, cell or road slot)`.
//! Acceptance is a single-pass local-priority rule: a feasible candidate survives iff no
//! feasible competitor within the pairwise spacing invariant outranks it. Because the rule
//! only looks [`MAX_PROCEDURAL_SPACING_M`] around each candidate, any region resolved with
//! that halo reproduces the global solution bit-for-bit.

use serde::Serialize;

use super::layout::HamletArchetype;
use super::terrain::{TerrainProbe, TerrainSurveyor};
use super::{dist, hash_str, hash_words, unit, RegionRect, ResourceKind, SettlementTier};
use crate::world_gen::MultiBiomeId;

/// Edge length of the procedural candidate lattice in atlas meters.
pub const PROCEDURAL_CELL_M: f64 = 1000.0;
/// Candidate slots per lattice cell (slot 0 prefers a village, slot 1 a camp).
pub const SLOTS_PER_CELL: i64 = 2;
/// Jittered siting attempts per slot and tier; the best feasible attempt is kept.
pub const fn tries_per_slot(tier: SettlementTier) -> i64 {
    match tier {
        SettlementTier::Village => 12,
        _ => 6,
    }
}
/// Nominal spacing of roadside post-station slots along a surveyed trunk.
pub const POST_INTERVAL_M: f64 = 2_300.0;
/// Jittered siting attempts per roadside slot (spread over the whole slot interval).
pub const POST_TRIES: i64 = 12;
/// Steepest footprint grade a terraced relay yard may be cut into.
pub const POST_MAX_FOOTPRINT_GRADE: f64 = 0.40;
/// Largest pairwise spacing invariant (the acceptance halo).
pub const MAX_PROCEDURAL_SPACING_M: f64 = 1_800.0;
/// Keep every procedural footprint this far inside the chart edge.
pub const BOUNDS_MARGIN_M: f64 = 60.0;

const SALT_CELL: u64 = 0x5E77_1E00_0000_0001;
const SALT_POST: u64 = 0x5E77_1E00_0000_0002;
const SALT_RADIUS: u64 = 0x5E77_1E00_0000_0003;
const SALT_NAME: u64 = 0x5E77_1E00_0000_0004;

/// Minimum center distance between two procedural settlements.
pub const fn spacing_m(a: SettlementTier, b: SettlementTier) -> f64 {
    use SettlementTier::*;
    match (a, b) {
        (Village, Village) => 1_500.0,
        (PostStation, PostStation) => 1_800.0,
        (Camp, Camp) => 1_100.0,
        (Village, PostStation) | (PostStation, Village) => 900.0,
        (Village, Camp) | (Camp, Village) => 900.0,
        (PostStation, Camp) | (Camp, PostStation) => 800.0,
        _ => 0.0,
    }
}

/// Extra clearance between a procedural footprint and a fixed settlement footprint.
/// Roadside relays belong on the approach to a town or capital, so post stations only
/// keep a short clearance; villages and camps stay out of the fixed hinterland.
pub const fn fixed_clearance_m(fixed: SettlementTier, tier: SettlementTier) -> f64 {
    match (fixed, tier) {
        (SettlementTier::Capital, SettlementTier::PostStation) => 450.0,
        (_, SettlementTier::PostStation) => 220.0,
        (SettlementTier::Capital, _) => 900.0,
        _ => 500.0,
    }
}

/// Authoritative minimum center-to-highway clearance padding for a procedural settlement.
/// Keeps post stations tightly alongside trunks while keeping village built cores and
/// camps clear of highway carriageways.
pub const fn road_clearance_m(tier: SettlementTier, radius_m: f64) -> f64 {
    match tier {
        SettlementTier::PostStation => radius_m + 4.0,
        _ => radius_m * 0.6 + 12.0,
    }
}

/// Authoritative minimum center-to-center separation between any two settlements
/// (guaranteed non-overlapping across capitals, towns, villages, post stations, and camps).
pub fn min_center_separation_m(
    a_tier: SettlementTier,
    a_radius_m: f64,
    b_tier: SettlementTier,
    b_radius_m: f64,
) -> f64 {
    let base_sum = a_radius_m.max(0.0) + b_radius_m.max(0.0);
    match (a_tier.is_fixed(), b_tier.is_fixed()) {
        (true, true) => base_sum,
        (true, false) => base_sum + fixed_clearance_m(a_tier, b_tier),
        (false, true) => base_sum + fixed_clearance_m(b_tier, a_tier),
        (false, false) => base_sum.max(spacing_m(a_tier, b_tier)),
    }
}

/// One feasible procedural siting decision (before or after acceptance).
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct ProceduralCandidate {
    pub id: String,
    pub tier: SettlementTier,
    pub x: f64,
    pub z: f64,
    pub radius_m: f64,
    pub score: f64,
    pub economy: ResourceKind,
    /// Surveyed trunk carrying a post station.
    pub road_id: Option<String>,
    pub probe: TerrainProbe,
    #[serde(skip)]
    pub hash: u64,
}

impl ProceduralCandidate {
    /// Villages and post stations anchor the hierarchy, so they outrank camps; within a
    /// class the higher terrain score wins and the candidate hash breaks ties.
    fn rank(&self) -> (i64, u64) {
        let class = match self.tier {
            SettlementTier::Camp => 0.0,
            _ => 1.0,
        };
        (((class + self.score) * 1.0e6).round() as i64, self.hash)
    }

    /// Strict total order used by the local-priority acceptance rule.
    pub fn outranks(&self, other: &Self) -> bool {
        match self.rank().cmp(&other.rank()) {
            std::cmp::Ordering::Equal => self.id < other.id,
            ord => ord == std::cmp::Ordering::Greater,
        }
    }

    pub fn center(&self) -> [f64; 2] {
        [self.x, self.z]
    }
}

struct FixedDisc {
    tier: SettlementTier,
    center: [f64; 2],
    radius: f64,
}

fn fixed_discs(surveyor: &TerrainSurveyor) -> Vec<FixedDisc> {
    surveyor
        .chart()
        .sites
        .iter()
        .map(|s| FixedDisc {
            tier: if s.is_capital() {
                SettlementTier::Capital
            } else {
                SettlementTier::Town
            },
            center: [s.x, s.z],
            radius: s.radius_m,
        })
        .collect()
}

fn signed(v: i64) -> String {
    if v < 0 {
        format!("m{}", v.unsigned_abs())
    } else {
        format!("p{v}")
    }
}

fn village_fertility(b: MultiBiomeId) -> f64 {
    match b {
        MultiBiomeId::WildflowerMeadow => 1.0,
        MultiBiomeId::CoastalBay => 0.8,
        MultiBiomeId::HighlandSteppe => 0.75,
        MultiBiomeId::WhisperingForest => 0.7,
        MultiBiomeId::MarshFen => 0.6,
        MultiBiomeId::TerracottaCanyon => 0.45,
        MultiBiomeId::BasaltGorge => 0.3,
        MultiBiomeId::AlpineSnowpeak => 0.25,
    }
}

fn village_economy(p: &TerrainProbe) -> ResourceKind {
    if p.coastal {
        return ResourceKind::Fish;
    }
    match p.biome {
        MultiBiomeId::WildflowerMeadow | MultiBiomeId::CoastalBay => ResourceKind::Grain,
        MultiBiomeId::WhisperingForest => ResourceKind::Timber,
        MultiBiomeId::HighlandSteppe | MultiBiomeId::AlpineSnowpeak => ResourceKind::Livestock,
        MultiBiomeId::MarshFen => ResourceKind::Peat,
        MultiBiomeId::TerracottaCanyon => ResourceKind::Livestock,
        MultiBiomeId::BasaltGorge => ResourceKind::Stone,
    }
}

fn camp_resource(p: &TerrainProbe) -> (ResourceKind, f64) {
    match p.biome {
        MultiBiomeId::WhisperingForest => (ResourceKind::Timber, 1.0),
        MultiBiomeId::TerracottaCanyon => (ResourceKind::Ore, 1.0),
        MultiBiomeId::AlpineSnowpeak => (ResourceKind::Stone, 0.9),
        MultiBiomeId::BasaltGorge => (ResourceKind::Ore, 0.8),
        MultiBiomeId::HighlandSteppe => (ResourceKind::Game, 0.7),
        MultiBiomeId::MarshFen => (ResourceKind::Peat, 0.7),
        MultiBiomeId::CoastalBay if p.coastal => (ResourceKind::Fish, 0.65),
        MultiBiomeId::CoastalBay => (ResourceKind::Salt, 0.45),
        MultiBiomeId::WildflowerMeadow => (ResourceKind::Game, 0.4),
    }
}

/// Hard constraints shared by every procedural tier. Returns `false` on any violation.
fn common_ok(
    surveyor: &TerrainSurveyor,
    fixed: &[FixedDisc],
    tier: SettlementTier,
    x: f64,
    z: f64,
    r: f64,
    p: &TerrainProbe,
) -> bool {
    let [min_x, min_z, max_x, max_z] = surveyor.chart().bounds;
    if x - r < min_x + BOUNDS_MARGIN_M
        || x + r > max_x - BOUNDS_MARGIN_M
        || z - r < min_z + BOUNDS_MARGIN_M
        || z + r > max_z - BOUNDS_MARGIN_M
    {
        return false;
    }
    if p.wet || p.ocean || p.on_site_pad {
        return false;
    }
    if fixed
        .iter()
        .any(|f| dist(f.center, [x, z]) < f.radius + r + fixed_clearance_m(f.tier, tier))
    {
        return false;
    }
    if surveyor.landform_conflict(x, z, r).is_some() {
        return false;
    }
    let chart = surveyor.chart();
    if let Some((river, d)) = chart.nearest_river(x, z, r + 400.0) {
        if d < river.width_m * 0.5 + r + 15.0 {
            return false;
        }
    }
    let road_pad = road_clearance_m(tier, r);
    if let Some((road, d)) = chart.nearest_road(x, z, road_pad + 20.0) {
        if d < road.width_m * 0.5 + road_pad {
            return false;
        }
    }
    true
}

/// Classify a procedural settlement into a neutral, biome/terrain-driven hamlet archetype
/// without relying on provisional city or lore names.
pub fn hamlet_archetype_for_probe(
    tier: SettlementTier,
    p: &TerrainProbe,
    economy: ResourceKind,
) -> HamletArchetype {
    if p.biome == MultiBiomeId::BasaltGorge {
        return HamletArchetype::VolcanicSlagSettlement;
    }
    if p.biome == MultiBiomeId::MarshFen {
        return HamletArchetype::MistfenStiltVillage;
    }
    if p.coastal || economy == ResourceKind::Fish || p.biome == MultiBiomeId::CoastalBay {
        return HamletArchetype::CoastalFishingVillage;
    }
    if p.biome == MultiBiomeId::AlpineSnowpeak || p.height_m >= 210.0 {
        return HamletArchetype::AlpineOutpost;
    }
    if p.biome == MultiBiomeId::TerracottaCanyon || (p.humidity < 0.25 && p.temperature_c > 18.0) {
        return HamletArchetype::OasisCaravanserai;
    }
    if p.biome == MultiBiomeId::WhisperingForest || economy == ResourceKind::Timber {
        return HamletArchetype::ForestClearingHamlet;
    }
    if p.near_water || p.river_distance_m <= 420.0 {
        return HamletArchetype::RiverMillVillage;
    }
    if p.biome == MultiBiomeId::HighlandSteppe {
        return HamletArchetype::SteppeHearthSettlement;
    }
    if tier == SettlementTier::PostStation || p.road_distance_m <= 650.0 {
        return HamletArchetype::TimberCrossroads;
    }
    HamletArchetype::HamletAgrarian
}

fn score_village(p: &TerrainProbe) -> Option<f64> {
    if p.footprint_grade > 0.18
        || p.center_grade > 0.14
        || p.max_cliff > 0.42
        || p.temperature_c < -4.0
        || p.height_m > 380.0
    {
        return None;
    }
    if p.biome == MultiBiomeId::BasaltGorge && p.max_cliff > 0.36 {
        return None;
    }
    if p.biome != MultiBiomeId::BasaltGorge
        && !p.near_water
        && p.humidity < 0.05
        && p.river_distance_m > 1_500.0
    {
        return None;
    }
    // Reward gentle rolling/terraceable hillsides (~2.5-8.5% grade) just as warmly as
    // flat basins so villages hug real terraced hills instead of hunting dead-flat pans.
    let terrace_fit = if p.footprint_grade <= 0.085 {
        0.92 + 0.08 * (1.0 - ((p.footprint_grade - 0.045).abs() / 0.045).min(1.0))
    } else {
        0.92 * (1.0 - (p.footprint_grade - 0.085) / 0.095).max(0.0)
    };
    let water = if p.near_water {
        1.0
    } else if p.river_distance_m < 1_500.0 {
        0.6
    } else {
        0.3
    };
    let road = 1.0 - p.road_distance_m.min(4_000.0) / 4_000.0;
    Some(0.35 * terrace_fit + 0.25 * water + 0.25 * village_fertility(p.biome) + 0.15 * road)
}

fn score_camp(p: &TerrainProbe) -> Option<f64> {
    if p.footprint_grade > 0.26 || p.center_grade > 0.20 || p.max_cliff > 0.45 {
        return None;
    }
    let flat = 1.0 - p.footprint_grade / 0.26;
    let (_, resource) = camp_resource(p);
    let remote = p.road_distance_m.min(3_000.0) / 3_000.0;
    Some(0.30 * flat + 0.50 * resource + 0.20 * remote)
}

/// Post stations sit on a terraced relay yard cut beside the trunk; the footprint ring
/// also samples the carved road bed, so the grade allowance is wider than for villages.
fn score_post(p: &TerrainProbe) -> Option<f64> {
    if p.footprint_grade > POST_MAX_FOOTPRINT_GRADE || p.center_grade > 0.32 || p.max_cliff > 0.50 {
        return None;
    }
    Some(
        0.6 * (1.0 - p.footprint_grade / POST_MAX_FOOTPRINT_GRADE)
            + 0.4 * (1.0 - p.max_cliff / 0.50),
    )
}

/// Canonical far-west volcanic basalt gorge & cinder badlands zone aligned with
/// `seed_ecotone_layout.gd` (`(-6450, -1950)`..`(-8650, -2850)`),
/// `full_catalog_biome_rules.json` (`cinder_charred_thicket -> copper_uplands`),
/// and `district_profile.rs` (`copper_uplands -> WorldBiomeGrammar::VolcanicAsh`).
///
/// Pure function of `(x, z)` so tile-local halo resolution reproduces the global
/// solution bit-for-bit without mutating the byte-frozen `world_atlas_v1.json`.
pub(crate) fn is_volcanic_basalt_gorge_zone(x: f64, z: f64) -> bool {
    let inf = crate::world_gen::atlas::influence(x, z);
    if inf.envelope() < 0.99 || !inf.site_id.is_empty() || inf.belt_id == "red_mesa" {
        return false;
    }
    if inf.belt_id == "copper_uplands" {
        return true;
    }
    let d_a = (x + 6_450.0).hypot(z + 1_950.0);
    let d_b = (x + 8_650.0).hypot(z + 2_850.0);
    d_a <= 1_280.0 || d_b <= 1_320.0
}

fn cell_candidates(
    surveyor: &TerrainSurveyor,
    fixed: &[FixedDisc],
    cx: i64,
    cz: i64,
) -> Vec<ProceduralCandidate> {
    let seed = surveyor.seed();
    let margin = 90.0;
    let span = PROCEDURAL_CELL_M - 2.0 * margin;
    let mut out = Vec::new();
    for slot in 0..SLOTS_PER_CELL {
        let prefs: &[SettlementTier] = if slot == 0 {
            &[SettlementTier::Village, SettlementTier::Camp]
        } else {
            &[SettlementTier::Camp]
        };
        let mut best: Option<ProceduralCandidate> = None;
        for &tier in prefs {
            for t in 0..tries_per_slot(tier) {
                let h = hash_words(seed, SALT_CELL, &[cx, cz, slot, t, tier as i64]);
                let x = cx as f64 * PROCEDURAL_CELL_M + margin + span * unit(h);
                let z = cz as f64 * PROCEDURAL_CELL_M + margin + span * unit(h.rotate_left(29) ^ 0xA5A5);
                let ru = unit(hash_words(seed, SALT_RADIUS, &[cx, cz, slot, tier as i64]));
                let r = match tier {
                    SettlementTier::Village => 68.0 + 34.0 * ru,
                    _ => 40.0 + 20.0 * ru,
                };
                let mut p = surveyor.probe(x, z, r);
                if is_volcanic_basalt_gorge_zone(x, z) {
                    p.biome = MultiBiomeId::BasaltGorge;
                }
                if !common_ok(surveyor, fixed, tier, x, z, r, &p) {
                    continue;
                }
                let (score, economy) = match tier {
                    SettlementTier::Village => match score_village(&p) {
                        Some(s) => (s, village_economy(&p)),
                        None => continue,
                    },
                    _ => match score_camp(&p) {
                        Some(s) => (s, camp_resource(&p).0),
                        None => continue,
                    },
                };
                if best.as_ref().is_none_or(|b| score > b.score) {
                    best = Some(ProceduralCandidate {
                        id: format!("{}_{}_{}_{slot}", tier.as_str(), signed(cx), signed(cz)),
                        tier,
                        x,
                        z,
                        radius_m: r,
                        score,
                        economy,
                        road_id: None,
                        probe: p,
                        hash: hash_words(seed, SALT_CELL ^ 0xFF, &[cx, cz, slot]),
                    });
                }
            }
            if best.is_some() {
                break;
            }
        }
        out.extend(best);
    }
    out
}

fn post_candidates(surveyor: &TerrainSurveyor, fixed: &[FixedDisc]) -> Vec<ProceduralCandidate> {
    let seed = surveyor.seed();
    let mut out = Vec::new();
    for road in &surveyor.chart().roads {
        let road_salt = hash_str(&road.id) as i64;
        let length = road.length_m();
        let phase = POST_INTERVAL_M * (0.35 + 0.5 * unit(hash_words(seed, SALT_POST, &[road_salt])));
        let mut k: i64 = 0;
        loop {
            let s0 = phase + k as f64 * POST_INTERVAL_M;
            if s0 >= length {
                break;
            }
            let r = 40.0;
            let mut best: Option<ProceduralCandidate> = None;
            for t in 0..POST_TRIES {
                let h = hash_words(seed, SALT_POST, &[road_salt, k, t]);
                let s = (s0 + (unit(h) - 0.5) * POST_INTERVAL_M * 0.9).clamp(0.0, length);
                let side = if (h >> 7) & 1 == 0 { 1.0 } else { -1.0 };
                let c = road.point_at(s);
                let tan = road.tangent_at(s);
                let off = road.width_m * 0.5 + r + 8.0;
                let x = c[0] - tan[1] * off * side;
                let z = c[1] + tan[0] * off * side;
                let mut p = surveyor.probe(x, z, r);
                if is_volcanic_basalt_gorge_zone(x, z) {
                    p.biome = MultiBiomeId::BasaltGorge;
                }
                if !common_ok(surveyor, fixed, SettlementTier::PostStation, x, z, r, &p) {
                    continue;
                }
                let Some(score) = score_post(&p) else {
                    continue;
                };
                if best.as_ref().is_none_or(|b| score > b.score) {
                    best = Some(ProceduralCandidate {
                        id: format!("post_station_{}_{k}", road.id),
                        tier: SettlementTier::PostStation,
                        x,
                        z,
                        radius_m: r,
                        score,
                        economy: ResourceKind::Livestock,
                        road_id: Some(road.id.clone()),
                        probe: p,
                        hash: hash_words(seed, SALT_POST ^ 0xFF, &[road_salt, k]),
                    });
                }
            }
            out.extend(best);
            k += 1;
        }
    }
    out
}

/// All feasible candidates whose lattice cell overlaps `area`, plus every roadside slot
/// whose final position lies in `area`. Pure function of `(seed, landforms, area)`.
pub fn enumerate_candidates(surveyor: &TerrainSurveyor, area: RegionRect) -> Vec<ProceduralCandidate> {
    let fixed = fixed_discs(surveyor);
    let [bmin_x, bmin_z, bmax_x, bmax_z] = surveyor.chart().bounds;
    let cell = |v: f64| (v / PROCEDURAL_CELL_M).floor() as i64;
    let (x0, x1) = (cell(area.min_x).max(cell(bmin_x)), cell(area.max_x).min(cell(bmax_x)));
    let (z0, z1) = (cell(area.min_z).max(cell(bmin_z)), cell(area.max_z).min(cell(bmax_z)));
    let mut out = Vec::new();
    for cz in z0..=z1 {
        for cx in x0..=x1 {
            out.extend(cell_candidates(surveyor, &fixed, cx, cz));
        }
    }
    out.extend(
        post_candidates(surveyor, &fixed)
            .into_iter()
            .filter(|c| area.contains(c.x, c.z)),
    );
    out
}

/// Accepted procedural settlements whose centers lie in the half-open `region`.
/// Identical to filtering the global solution by `region` (tile-local halo resolution).
pub fn resolve_procedural_in_region(
    surveyor: &TerrainSurveyor,
    region: RegionRect,
) -> Vec<ProceduralCandidate> {
    if !region.is_valid() {
        return Vec::new();
    }
    let pool = enumerate_candidates(surveyor, region.expanded(MAX_PROCEDURAL_SPACING_M));
    let mut accepted: Vec<ProceduralCandidate> = pool
        .iter()
        .filter(|c| region.contains(c.x, c.z))
        .filter(|c| {
            !pool.iter().any(|o| {
                o.id != c.id && dist(o.center(), c.center()) < spacing_m(o.tier, c.tier) && o.outranks(c)
            })
        })
        .cloned()
        .collect();
    accepted.sort_by(|a, b| a.id.cmp(&b.id));
    accepted
}

const NAME_HEADS: [&str; 24] = [
    "Ash", "Bram", "Cold", "Dun", "Elder", "Fern", "Gale", "Hollow", "Iron", "Juniper", "Kestrel",
    "Lark", "Moss", "Nettle", "Oat", "Pine", "Quarry", "Reed", "Stone", "Thorn", "Umber", "Vale",
    "Willow", "Yew",
];
const NAME_TAILS_VILLAGE: [&str; 10] = [
    "ford", "stead", "wick", "holm", "by", "ham", "thorpe", "field", "brook", "ley",
];
const NAME_TAILS_POST: [&str; 4] = [" Post", " Relay", " Waystop", " Stage"];
const NAME_TAILS_CAMP: [&str; 4] = [" Camp", " Diggings", " Lodge", " Bivouac"];

/// Deterministic ASCII display name for a procedural settlement.
pub fn procedural_name(seed: u64, id: &str, tier: SettlementTier) -> String {
    let h = hash_words(seed, SALT_NAME, &[hash_str(id) as i64]);
    let head = NAME_HEADS[(h % NAME_HEADS.len() as u64) as usize];
    let tails: &[&str] = match tier {
        SettlementTier::PostStation => &NAME_TAILS_POST,
        SettlementTier::Camp => &NAME_TAILS_CAMP,
        _ => &NAME_TAILS_VILLAGE,
    };
    let tail = tails[((h >> 20) % tails.len() as u64) as usize];
    format!("{head}{tail}")
}
