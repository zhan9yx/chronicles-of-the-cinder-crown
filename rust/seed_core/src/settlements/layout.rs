//! Per-settlement layouts, service facilities and supply hooks.
//!
//! Fixed content (districts, landmarks, arterials, waterways, quest anchors) is a pure
//! function of the atlas and the frozen catalog. Seeded content (secondary lanes, shop
//! mix, blocks, cottages, fields, stalls, dressing and interior seeds) is a pure function
//! of `(world seed, settlement id)`.

use serde::Serialize;

use super::catalog::{CityBlueprint, TownBlueprint, TownIdentity};
use super::terrain::{
    build_terraced_site_plan, riser_kind_for_biome, sample_macro_gradient, TerracePadInput,
    TerracePadRole, TerracedSitePlan, TerrainSurveyor,
};
use super::{
    bearing_deg, dist, hash_str, hash_words, polar, unit, FacilityKind, ResourceKind,
    SettlementTier,
};
use crate::relief::road_detail::RoadGrade;
use crate::relief::street_section::StreetCrossSectionProfile;
use crate::urban_grammar::district_profile::{settlement_district_profile, WorldBiomeGrammar};
use crate::urban_grammar::DistrictArchetype;
use crate::world_gen::atlas::{Site, WorldAtlas};
use crate::world_gen::MultiBiomeId;

const SALT_LANES: u64 = 0x1A70_0000_0000_0001;
const SALT_SHOPS: u64 = 0x1A70_0000_0000_0002;
const SALT_PLOTS: u64 = 0x1A70_0000_0000_0003;
const SALT_DRESS: u64 = 0x1A70_0000_0000_0004;
const SALT_INTERIOR: u64 = 0x1A70_0000_0000_0005;
const SALT_HAMLET: u64 = 0x1A70_0000_0000_0006;

/// Spec-first settlement scale tier controlling height ceilings, story caps,
/// street widths, architectural style families, and oriented compound parcels.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum SettlementScaleTier {
    CampLair,
    Hamlet,
    Village,
    MarketTown,
    FortifiedTown,
    CapitalDistrict,
}

impl SettlementScaleTier {
    pub const ALL: [Self; 6] = [
        Self::CampLair,
        Self::Hamlet,
        Self::Village,
        Self::MarketTown,
        Self::FortifiedTown,
        Self::CapitalDistrict,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::CampLair => "camp_lair",
            Self::Hamlet => "hamlet",
            Self::Village => "village",
            Self::MarketTown => "market_town",
            Self::FortifiedTown => "fortified_town",
            Self::CapitalDistrict => "capital_district",
        }
    }

    pub const fn max_building_height_m(self) -> f64 {
        match self {
            Self::CampLair => 6.5,
            Self::Hamlet => 8.5,
            Self::Village => 10.5,
            Self::MarketTown => 12.5,
            Self::FortifiedTown => 15.0,
            Self::CapitalDistrict => 48.0,
        }
    }

    pub const fn max_stories(self) -> u8 {
        match self {
            Self::CampLair | Self::Hamlet => 1,
            Self::Village | Self::MarketTown => 2,
            Self::FortifiedTown => 3,
            Self::CapitalDistrict => 5,
        }
    }

    pub const fn road_width_m(self) -> f64 {
        match self {
            Self::CampLair => 2.4,
            Self::Hamlet => 4.2,
            Self::Village => 5.4,
            Self::MarketTown => 6.4,
            Self::FortifiedTown => 7.2,
            Self::CapitalDistrict => 8.5,
        }
    }

    /// Parse any canonical streaming tier key or alias (`camp_lair`, `hamlet`, `village`,
    /// `market_town`, `fortified_town`, `capital_district`, plus legacy `post_station`,
    /// `solo_outpost_shrine`, `town`, `camp`, `capital`).
    pub fn parse(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "camp_lair" | "camp" => Some(Self::CampLair),
            "hamlet" | "post_station" | "solo_outpost_shrine" | "outpost" => Some(Self::Hamlet),
            "village" => Some(Self::Village),
            "market_town" | "town" => Some(Self::MarketTown),
            "fortified_town" => Some(Self::FortifiedTown),
            "capital_district" | "capital" => Some(Self::CapitalDistrict),
            _ => None,
        }
    }

    /// Default primary urban/settlement district archetype for this streaming scale tier.
    pub const fn default_archetype(self) -> DistrictArchetype {
        match self {
            Self::CampLair | Self::Hamlet => DistrictArchetype::Outskirts,
            Self::Village => DistrictArchetype::Village,
            Self::MarketTown => DistrictArchetype::Market,
            Self::FortifiedTown | Self::CapitalDistrict => DistrictArchetype::Citadel,
        }
    }

    /// Wilderness & regional streaming tiers outside fixed capitals.
    pub const fn is_wilderness_tier(self) -> bool {
        matches!(
            self,
            Self::Hamlet | Self::Village | Self::MarketTown | Self::FortifiedTown
        )
    }
}

/// Oriented walled parcel / compound specification (residential compound, sanctuary
/// precinct, market block, cottage yard, or bounded monster/bandit `camp_lair_ring`).
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct CompoundParcelSpec {
    pub id: String,
    pub kind: &'static str,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    /// Radians aligned strictly orthogonally (`<= 5 deg`) to the nearest road/lane tangent.
    pub yaw_rad: f64,
    /// Closed perimeter enclosure polygon (stone compound wall, hedge, or palisade/totem ring).
    pub enclosure_bounds: Vec<[f64; 2]>,
    pub gate_position: Option<[f64; 2]>,
    pub max_structure_height_m: f64,
}

/// Spec-first scale, architectural coherence, and oriented compound parcel contract
/// attached to every resolved settlement layout.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct SettlementScaleSpec {
    pub scale_tier: SettlementScaleTier,
    pub biome: WorldBiomeGrammar,
    pub max_building_height_m: f64,
    pub max_stories: u8,
    pub road_width_m: f64,
    pub style_family: &'static str,
    pub biome_palette_tag: &'static str,
    pub enclosure_style: &'static str,
    pub enclosure_height_m: f64,
    pub front_setback_m: f64,
    pub verge_ratio: f64,
    pub wall_material_tag: &'static str,
    pub roof_material_tag: &'static str,
    pub paving_material_tag: &'static str,
    pub exclusion_radius_m: f64,
    pub compound_parcels: Vec<CompoundParcelSpec>,
}

/// Neutral semantic archetype for procedural villages and hamlets.
/// Strictly decoupled from any provisional city or lore names.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum HamletArchetype {
    HamletAgrarian,
    TimberCrossroads,
    RiverMillVillage,
    AlpineOutpost,
    OasisCaravanserai,
    CoastalFishingVillage,
    ForestClearingHamlet,
    VolcanicSlagSettlement,
    MistfenStiltVillage,
    SteppeHearthSettlement,
}

impl HamletArchetype {
    pub const ALL: [Self; 10] = [
        Self::HamletAgrarian,
        Self::TimberCrossroads,
        Self::RiverMillVillage,
        Self::AlpineOutpost,
        Self::OasisCaravanserai,
        Self::CoastalFishingVillage,
        Self::ForestClearingHamlet,
        Self::VolcanicSlagSettlement,
        Self::MistfenStiltVillage,
        Self::SteppeHearthSettlement,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::HamletAgrarian => "hamlet_agrarian",
            Self::TimberCrossroads => "timber_crossroads",
            Self::RiverMillVillage => "river_mill_village",
            Self::AlpineOutpost => "alpine_outpost",
            Self::OasisCaravanserai => "oasis_caravanserai",
            Self::CoastalFishingVillage => "coastal_fishing_village",
            Self::ForestClearingHamlet => "forest_clearing_hamlet",
            Self::VolcanicSlagSettlement => "volcanic_slag_settlement",
            Self::MistfenStiltVillage => "mistfen_stilt_village",
            Self::SteppeHearthSettlement => "steppe_hearth_settlement",
        }
    }

    pub const fn default_biome(self) -> MultiBiomeId {
        match self {
            Self::HamletAgrarian | Self::TimberCrossroads | Self::RiverMillVillage => {
                MultiBiomeId::WildflowerMeadow
            }
            Self::AlpineOutpost => MultiBiomeId::AlpineSnowpeak,
            Self::OasisCaravanserai => MultiBiomeId::TerracottaCanyon,
            Self::CoastalFishingVillage => MultiBiomeId::CoastalBay,
            Self::ForestClearingHamlet => MultiBiomeId::WhisperingForest,
            Self::VolcanicSlagSettlement => MultiBiomeId::BasaltGorge,
            Self::MistfenStiltVillage => MultiBiomeId::MarshFen,
            Self::SteppeHearthSettlement => MultiBiomeId::HighlandSteppe,
        }
    }

    const fn heart_landmark_kind(self) -> &'static str {
        match self {
            Self::OasisCaravanserai => "caravanserai_well",
            Self::ForestClearingHamlet | Self::AlpineOutpost => "shrine",
            Self::VolcanicSlagSettlement => "slag_brazier_cairn",
            Self::MistfenStiltVillage => "fen_lantern_post",
            Self::SteppeHearthSettlement => "steppe_hearth_stone",
            _ => "well",
        }
    }

    const fn anchor_kinds(self) -> [&'static str; 3] {
        match self {
            Self::HamletAgrarian => ["inn", "granary", "smithy"],
            Self::TimberCrossroads => ["inn", "smithy", "stable"],
            Self::RiverMillVillage => ["mill", "inn", "granary"],
            Self::AlpineOutpost => ["lodge", "smithy", "storehouse"],
            Self::OasisCaravanserai => ["caravanserai", "granary", "smithy"],
            Self::CoastalFishingVillage => ["smokehouse", "inn", "boathouse"],
            Self::ForestClearingHamlet => ["lodge", "woodshop", "granary"],
            Self::VolcanicSlagSettlement => ["smelter", "smithy", "slag_storehouse"],
            Self::MistfenStiltVillage => ["stilt_hall", "apothecary", "boathouse"],
            Self::SteppeHearthSettlement => ["hearth_lodge", "stable", "granary"],
        }
    }

    const fn footpath_surface(self) -> &'static str {
        match self {
            Self::AlpineOutpost | Self::OasisCaravanserai | Self::CoastalFishingVillage => {
                "stepping_stone"
            }
            Self::VolcanicSlagSettlement => "crushed_basalt_slag",
            Self::MistfenStiltVillage => "elevated_timber_duckboard",
            Self::SteppeHearthSettlement => "compacted_loess_track",
            Self::RiverMillVillage => "gravel_path",
            Self::HamletAgrarian | Self::TimberCrossroads | Self::ForestClearingHamlet => {
                "packed_dirt"
            }
        }
    }

    const fn courtyard_surface(self) -> &'static str {
        match self {
            Self::AlpineOutpost | Self::OasisCaravanserai => "flagstone_court",
            Self::VolcanicSlagSettlement => "hex_basalt_slag_sett",
            Self::MistfenStiltVillage => "elevated_timber_boardwalk",
            Self::SteppeHearthSettlement => "compacted_sunstone_court",
            Self::CoastalFishingVillage | Self::RiverMillVillage => "gravel_yard",
            _ => "cobble_and_clover",
        }
    }

    const fn fence_style(self) -> &'static str {
        match self {
            Self::AlpineOutpost => "larch_snow_crib_dry_wall",
            Self::CoastalFishingVillage => "dry_saltstone_windwall",
            Self::OasisCaravanserai => "low_adobe_mudbrick_courtyard_wall",
            Self::VolcanicSlagSettlement => "stacked_slag_basalt_berm",
            Self::MistfenStiltVillage => "stilt_willow_wattle_barrier",
            Self::SteppeHearthSettlement => "steppe_corral_post_and_rail",
            Self::RiverMillVillage => "wattle_hurdle",
            Self::ForestClearingHamlet => "woven_cedar_wattle_hurdle",
            Self::HamletAgrarian | Self::TimberCrossroads => "split_rail_fence",
        }
    }

    const fn crop_kinds(self) -> [&'static str; 3] {
        match self {
            Self::HamletAgrarian => ["wheat_strip", "barley_terrace", "vegetable_beds"],
            Self::TimberCrossroads => ["oat_strip", "root_crop_rows", "vegetable_beds"],
            Self::RiverMillVillage => ["flax_patch", "wheat_strip", "herb_terrace"],
            Self::AlpineOutpost => ["rye_terrace", "root_crop_rows", "herb_terrace"],
            Self::OasisCaravanserai => ["date_irrigation_bed", "barley_terrace", "herb_terrace"],
            Self::CoastalFishingVillage => ["sea_kale_bed", "root_crop_rows", "barley_terrace"],
            Self::ForestClearingHamlet => ["herb_terrace", "vegetable_beds", "root_crop_rows"],
            Self::VolcanicSlagSettlement => ["ash_barley_terrace", "cinder_root_bed", "mineral_herb_plot"],
            Self::MistfenStiltVillage => ["bog_cranberry_bed", "reed_flax_patch", "fen_herb_terrace"],
            Self::SteppeHearthSettlement => ["millet_strip", "oat_strip", "steppe_herb_plot"],
        }
    }

    const fn orchard_kinds(self) -> [&'static str; 2] {
        match self {
            Self::HamletAgrarian | Self::TimberCrossroads => ["apple_orchard", "pear_grove"],
            Self::RiverMillVillage => ["willow_osier_bed", "pear_grove"],
            Self::AlpineOutpost => ["pine_nut_grove", "hardy_plum_grove"],
            Self::OasisCaravanserai => ["date_palm_grove", "fig_terrace_grove"],
            Self::CoastalFishingVillage => ["olive_terrace", "windbreak_fig_grove"],
            Self::ForestClearingHamlet => ["berry_coppice", "hazelnut_grove"],
            Self::VolcanicSlagSettlement => ["charred_fig_terrace", "ash_pomegranate_grove"],
            Self::MistfenStiltVillage => ["fen_willow_coppice", "bog_alder_grove"],
            Self::SteppeHearthSettlement => ["apricot_windbreak", "hardy_plum_grove"],
        }
    }

    const fn hedgerow_kind(self) -> &'static str {
        match self {
            Self::AlpineOutpost => "dry_stone_boundary",
            Self::OasisCaravanserai => "adobe_windbreak_hedge",
            Self::CoastalFishingVillage => "coastal_tamarisk",
            Self::ForestClearingHamlet => "bramble_border",
            Self::RiverMillVillage => "willow_hedgerow",
            Self::VolcanicSlagSettlement => "basalt_slag_windwall",
            Self::MistfenStiltVillage => "fen_reed_willow_hedge",
            Self::SteppeHearthSettlement => "steppe_thorn_windbreak",
            Self::HamletAgrarian | Self::TimberCrossroads => "hawthorn_hedgerow",
        }
    }
}

/// One named ring of the 5-ring organic hamlet grammar.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct SettlementRingSpec {
    pub ring_index: u8,
    pub id: &'static str,
    pub inner_m: f64,
    pub outer_m: f64,
}

/// Compact central square, well court or relay yard (never a giant plateau).
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct CourtyardGreen {
    pub id: String,
    pub kind: &'static str,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
    pub surface_kind: &'static str,
}

/// Deterministic door-to-road footpath connecting a building/stall entrance cleanly to a
/// village lane or courtyard square.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct FootpathSegment {
    pub id: String,
    pub target_id: String,
    pub connected_lane_id: String,
    pub surface_kind: &'static str,
    pub width_m: f64,
    pub points: Vec<[f64; 2]>,
    pub length_m: f64,
}

/// Gate break aligned along a closed yard enclosure where a footpath enters.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct GateOpening {
    pub position: [f64; 2],
    pub width_m: f64,
    pub edge_index: usize,
}

/// Continuous closed polygon fence or low stone wall wrapping a cottage yard or paddock.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct YardEnclosure {
    pub id: String,
    pub owner_plot_id: String,
    pub kind: &'static str,
    pub fence_style: &'static str,
    pub vertices: Vec<[f64; 2]>,
    pub closed: bool,
    pub gate: Option<GateOpening>,
}

/// Contour-aligned terraced crop strip in the outer working agricultural ring.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct FarmPlot {
    pub id: String,
    pub crop_kind: &'static str,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
    pub terrace_elevation_m: f64,
    pub has_retaining_riser: bool,
    pub adjacent_cottage_id: Option<String>,
}

/// Working orchard or coppice grove hugging the agricultural ring.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct OrchardGrove {
    pub id: String,
    pub tree_kind: &'static str,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
    pub tree_positions: Vec<[f64; 2]>,
}

/// Continuous perimeter hedgerow or windbreak wall framing the village into surrounding hills.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct HedgerowSpan {
    pub id: String,
    pub foliage_kind: &'static str,
    pub width_m: f64,
    pub points: Vec<[f64; 2]>,
}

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
    /// Neutral semantic archetype for organic hamlets/villages (`None` for fixed capitals/towns).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub hamlet_archetype: Option<HamletArchetype>,
    /// Explicit 5-ring concentric grammar metadata for terraced organic settlements.
    pub rings: Vec<SettlementRingSpec>,
    /// Compact central square, well court or relay yard pads.
    pub courtyard_greens: Vec<CourtyardGreen>,
    /// Deterministic door-to-road footpaths connecting every building/stall to lanes or squares.
    pub footpaths: Vec<FootpathSegment>,
    /// Continuous closed garden and livestock paddock fence polygons.
    pub enclosures: Vec<YardEnclosure>,
    /// Contour-aligned terraced agricultural plots hugging the rear of cottage yards.
    pub farm_plots: Vec<FarmPlot>,
    /// Working orchard and coppice groves in the outer agricultural transition belt.
    pub orchard_groves: Vec<OrchardGrove>,
    /// Perimeter hedgerows and windbreaks framing the hamlet into surrounding hills.
    pub perimeter_hedgerows: Vec<HedgerowSpan>,
    /// Per-plot terraced grading plan preserving natural hillside slope (no giant pancakes).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub terracing: Option<TerracedSitePlan>,
    /// Spec-first scale, height/story caps, style family, and road-aligned compound parcels.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub scale_spec: Option<SettlementScaleSpec>,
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
    let mut layout = SettlementLayout {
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
        ..SettlementLayout::default()
    };
    let capital_biome = WorldBiomeGrammar::parse(bp.region_biome)
        .unwrap_or_else(|| WorldBiomeGrammar::from_multi_biome(site.biome_id));
    layout.scale_spec = Some(build_scale_spec_for_biome(
        bp.site_id,
        SettlementScaleTier::CapitalDistrict,
        capital_biome,
        style_family_for_biome(site.biome_id),
        center,
        r,
        &layout,
        0.0,
    ));
    layout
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

/// Oriented rectangular plot scatter for town layouts that strictly clears reserved
/// discs, the central square, all street/arterial corridors, and an optional outer
/// curtain-wall apothem ceiling (storing `pad_m` expanded radius in `reserved` so
/// derived compound enclosures never overlap).
#[allow(clippy::too_many_arguments)]
fn scatter_town_plots(
    seed: u64,
    owner: &str,
    kind: &'static str,
    center: [f64; 2],
    count: usize,
    r_range: (f64, f64),
    half: ([f64; 2], [f64; 2]),
    enclosure_pad_m: f64,
    max_outer_r_m: f64,
    min_inner_r_m: f64,
    lanes: &[Lane],
    square_clear_r: f64,
    reserved: &mut Vec<([f64; 2], f64)>,
) -> Vec<Plot> {
    let salt = hash_str(owner) as i64 ^ hash_str(kind) as i64;
    let mut out = Vec::new();
    for k in 0..count as i64 {
        for t in 0..28_i64 {
            let h = hash_words(seed, SALT_PLOTS, &[salt, k, t]);
            let b = 360.0 * unit(h);
            let r = r_range.0 + (r_range.1 - r_range.0) * unit(h.rotate_left(17));
            let hx = half.0[0] + (half.1[0] - half.0[0]) * unit(h.rotate_left(31));
            let hz = half.0[1] + (half.1[1] - half.0[1]) * unit(h.rotate_left(47));
            let position = polar(center, b, r);
            let enc_br = (hx + enclosure_pad_m).hypot(hz + enclosure_pad_m);
            let d_center = dist(center, position);
            if d_center + enc_br > max_outer_r_m {
                continue;
            }
            if d_center - enc_br < min_inner_r_m.max(square_clear_r) {
                continue;
            }
            if lane_edge_clearance(position, lanes) < enc_br + 0.6 {
                continue;
            }
            if reserved
                .iter()
                .any(|&(p, pr)| dist(p, position) < pr + enc_br + 1.2)
            {
                continue;
            }
            reserved.push((position, enc_br));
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

/// Town layout: frozen quest anchors and arterials; seeded lanes, squares, blocks,
/// cottages, fields, stalls, and biome-authentic enclosures with strict zero-overlap geometry.
pub fn town_layout(seed: u64, chart: &WorldAtlas, site: &Site, bp: &TownBlueprint) -> SettlementLayout {
    const TOWN_BLOCK_ENCLOSURE_PAD_M: f64 = 0.70;

    let center = [site.x, site.z];
    let r = site.radius_m;
    let id = bp.site_id;
    let quest_anchors: Vec<QuestAnchor> = bp
        .quest_anchors
        .iter()
        .map(|a| QuestAnchor {
            id: a.id.to_string(),
            position: polar(center, a.bearing_deg, a.radius_frac * r),
        })
        .collect();
    let (dressing_seed, interior_seed) = seeds(seed, id);
    let has_fortified_pool = bp
        .layout_variant_pool
        .iter()
        .any(|v| v.starts_with("fortified_town_"));
    let town_scale_tier = if has_fortified_pool
        || matches!(
            bp.identity,
            TownIdentity::PassMonastery
                | TownIdentity::HotSpringSmelting
                | TownIdentity::SilverMining
                | TownIdentity::Observatory
        ) {
        SettlementScaleTier::FortifiedTown
    } else if bp.population >= 900 {
        SettlementScaleTier::MarketTown
    } else {
        SettlementScaleTier::Village
    };
    let town_biome = WorldBiomeGrammar::parse(bp.region_biome)
        .unwrap_or_else(|| WorldBiomeGrammar::from_multi_biome(site.biome_id));
    let town_profile =
        settlement_district_profile(town_scale_tier, town_biome, town_scale_tier.default_archetype());

    let fixed_arterials = arterials(chart, site, RoadGrade::Commercial);
    let primary_arterial_deg = fixed_arterials
        .first()
        .and_then(|a| {
            let p0 = *a.points.first()?;
            let p1 = *a.points.last()?;
            Some(bearing_deg(p0, p1))
        })
        .unwrap_or(0.0);

    let town_rings = if town_scale_tier == SettlementScaleTier::FortifiedTown {
        vec![
            SettlementRingSpec {
                ring_index: 1,
                id: "citadel_bailey",
                inner_m: 0.0,
                outer_m: 0.28 * r,
            },
            SettlementRingSpec {
                ring_index: 2,
                id: "garrison_market_ward",
                inner_m: 0.28 * r,
                outer_m: 0.62 * r,
            },
            SettlementRingSpec {
                ring_index: 3,
                id: "curtain_wall_ring",
                inner_m: 0.62 * r,
                outer_m: 0.78 * r,
            },
            SettlementRingSpec {
                ring_index: 4,
                id: "outer_farmland",
                inner_m: 0.78 * r,
                outer_m: r,
            },
        ]
    } else {
        vec![
            SettlementRingSpec {
                ring_index: 1,
                id: "market_square",
                inner_m: 0.0,
                outer_m: 0.26 * r,
            },
            SettlementRingSpec {
                ring_index: 2,
                id: "merchant_arcade_belt",
                inner_m: 0.26 * r,
                outer_m: 0.56 * r,
            },
            SettlementRingSpec {
                ring_index: 3,
                id: "craft_residential_blocks",
                inner_m: 0.56 * r,
                outer_m: 0.76 * r,
            },
            SettlementRingSpec {
                ring_index: 4,
                id: "outskirt_fields",
                inner_m: 0.76 * r,
                outer_m: r,
            },
        ]
    };

    // 1. Construct central square and internal streets BEFORE scattering any plots so
    //    no house, compound block, or market stall ever overlaps a lane or square.
    let square_hx = if town_scale_tier == SettlementScaleTier::FortifiedTown {
        (0.11 * r).clamp(9.0, 15.0)
    } else {
        (0.13 * r).clamp(10.0, 17.0)
    };
    let square_hz = square_hx * 0.85;
    let square_br = square_hx.hypot(square_hz);
    let courtyard_greens = vec![CourtyardGreen {
        id: format!("{id}_central_square"),
        kind: if town_scale_tier == SettlementScaleTier::FortifiedTown {
            "fortified_bailey_square"
        } else {
            "market_town_square"
        },
        center,
        half_extent: [square_hx, square_hz],
        yaw_deg: primary_arterial_deg,
        surface_kind: town_profile.paving_material_tag,
    }];

    // Curtain wall geometry (12-gon offset by half a step so gate_pos lands strictly on
    // edge 0 midpoint, never on a vertex).
    let wall_sides: usize = 12;
    let wall_r = r * 0.76;
    let half_step_deg = 180.0 / wall_sides as f64;
    let wall_apothem_m = wall_r * half_step_deg.to_radians().cos();

    let salt = hash_str(id) as i64;
    let h_lane = hash_words(seed, SALT_LANES, &[salt]);
    let ring_r = r * (0.40 + 0.04 * unit(h_lane));
    let mut town_lanes = vec![Lane {
        id: format!("{id}_ring_street"),
        grade: town_profile.road_grade,
        width_m: town_profile.road_width_m,
        points: arc(center, ring_r, 0.0, 360.0),
        fixed: false,
    }];
    let cross_deg =
        normalize_deg(primary_arterial_deg + 90.0 + (unit(h_lane.rotate_left(17)) - 0.5) * 16.0);
    let cross_reach_m = if town_scale_tier == SettlementScaleTier::FortifiedTown {
        (wall_apothem_m - 1.5).max(ring_r + 6.0)
    } else {
        r * 0.72
    };
    town_lanes.push(Lane {
        id: format!("{id}_cross_street"),
        grade: RoadGrade::Residential,
        width_m: (town_profile.road_width_m - 1.2).max(4.0),
        points: vec![
            polar(center, cross_deg, cross_reach_m),
            center,
            polar(center, normalize_deg(cross_deg + 180.0), cross_reach_m),
        ],
        fixed: false,
    });

    // Combine internal town lanes + fixed arterials for strict plot-vs-corridor clearance.
    let mut corridor_lanes = town_lanes.clone();
    corridor_lanes.extend(fixed_arterials.iter().cloned());

    // 2. Scatter plots with strict clearance from central square, lanes, curtain wall, and each other.
    let mut reserved: Vec<([f64; 2], f64)> =
        quest_anchors.iter().map(|a| (a.position, 8.5)).collect();
    let max_built_r = if town_scale_tier == SettlementScaleTier::FortifiedTown {
        wall_apothem_m - 1.5
    } else {
        0.74 * r
    };

    let blocks = scatter_town_plots(
        seed,
        id,
        "block",
        center,
        count_in(seed, id, "block", 6, 10),
        (ring_r + town_profile.road_width_m * 0.5 + 8.0, (max_built_r - 8.5).max(ring_r + 12.0)),
        ([6.5, 5.0], [9.5, 7.5]),
        TOWN_BLOCK_ENCLOSURE_PAD_M,
        max_built_r,
        square_br + 2.0,
        &corridor_lanes,
        square_br + 1.5,
        &mut reserved,
    );
    let cottages = scatter_town_plots(
        seed,
        id,
        "cottage",
        center,
        count_in(seed, id, "cottage", 14, 30),
        (square_br + 6.0, (max_built_r - 6.0).max(square_br + 14.0)),
        ([3.5, 3.0], [5.5, 4.5]),
        0.0,
        max_built_r,
        square_br + 1.5,
        &corridor_lanes,
        square_br + 1.2,
        &mut reserved,
    );
    let field_min_r = if town_scale_tier == SettlementScaleTier::FortifiedTown {
        wall_r + 1.5
    } else {
        0.76 * r
    };
    let fields = scatter_town_plots(
        seed,
        id,
        "field",
        center,
        count_in(seed, id, "field", 3, 7),
        ((field_min_r + 6.5).min(0.89 * r), 0.90 * r),
        ([5.0, 4.0], [7.5, 5.5]),
        0.0,
        r - 1.0,
        field_min_r,
        &corridor_lanes,
        square_br + 1.5,
        &mut reserved,
    );
    let stalls = scatter_town_plots(
        seed,
        id,
        "stall",
        center,
        count_in(seed, id, "stall", 4, 10),
        (square_br + 2.6, (ring_r - town_profile.road_width_m * 0.5 - 3.0).max(square_br + 5.0)),
        ([1.4, 1.1], [2.2, 1.8]),
        0.0,
        max_built_r,
        square_br + 0.8,
        &corridor_lanes,
        square_br + 0.8,
        &mut reserved,
    );

    // 3. Biome-authentic closed block enclosures and fortified perimeter bastion wall.
    let mut town_enclosures = Vec::new();
    for (bi, blk) in blocks.iter().enumerate() {
        let he = [
            blk.half_extent[0] + TOWN_BLOCK_ENCLOSURE_PAD_M,
            blk.half_extent[1] + TOWN_BLOCK_ENCLOSURE_PAD_M,
        ];
        let yaw_rad = blk.yaw_deg.to_radians();
        let verts = oriented_rect_bounds(blk.position, he, yaw_rad);
        let gate_pos = [
            blk.position[0] + yaw_rad.sin() * he[1],
            blk.position[1] + yaw_rad.cos() * he[1],
        ];
        town_enclosures.push(YardEnclosure {
            id: format!("{id}_block_enclosure_{bi}"),
            owner_plot_id: blk.id.clone(),
            kind: if bi == 0 { "market_block" } else { "town_compound" },
            fence_style: town_profile.enclosure_style,
            vertices: verts,
            closed: true,
            gate: Some(GateOpening {
                position: gate_pos,
                width_m: 2.8,
                edge_index: 2,
            }),
        });
    }
    if town_scale_tier == SettlementScaleTier::FortifiedTown {
        let step_deg = 360.0 / wall_sides as f64;
        let wall_verts: Vec<[f64; 2]> = (0..wall_sides)
            .map(|i| {
                let deg = normalize_deg(primary_arterial_deg - half_step_deg + i as f64 * step_deg);
                polar(center, deg, wall_r)
            })
            .collect();
        // Exact midpoint of edge 0 (connecting vertex 0 at -half_step to vertex 1 at +half_step).
        let gate_pos = [
            0.5 * (wall_verts[0][0] + wall_verts[1][0]),
            0.5 * (wall_verts[0][1] + wall_verts[1][1]),
        ];
        town_enclosures.push(YardEnclosure {
            id: format!("{id}_curtain_wall"),
            owner_plot_id: format!("{id}_signature"),
            kind: "fortified_curtain_wall",
            fence_style: town_profile.enclosure_style,
            vertices: wall_verts,
            closed: true,
            gate: Some(GateOpening {
                position: gate_pos,
                width_m: town_profile.road_width_m.max(4.8),
                edge_index: 0,
            }),
        });
    }

    let mut town_footpaths = Vec::new();
    for (si, st) in stalls.iter().enumerate() {
        let (_, v) = axes_from_yaw(st.yaw_deg);
        let door = [
            st.position[0] + v[0] * (st.half_extent[1] + 0.25),
            st.position[1] + v[1] * (st.half_extent[1] + 0.25),
        ];
        town_footpaths.push(build_footpath(
            &st.id,
            si,
            door,
            None,
            town_profile.paving_material_tag,
            1.4,
            &town_lanes,
            &courtyard_greens,
        ));
    }

    let mut layout = SettlementLayout {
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
        arterials: fixed_arterials,
        lanes: town_lanes,
        waterways: Vec::new(),
        quest_anchors,
        blocks,
        cottages,
        fields,
        stalls,
        shop_mix: shop_mix(seed, id, bp.population),
        dressing_seed,
        interior_seed,
        rings: town_rings,
        courtyard_greens,
        footpaths: town_footpaths,
        enclosures: town_enclosures,
        ..SettlementLayout::default()
    };
    layout.scale_spec = Some(build_scale_spec_for_biome(
        id,
        town_scale_tier,
        town_biome,
        town_profile.style_family,
        center,
        r,
        &layout,
        primary_arterial_deg,
    ));
    layout
}

// ---------------------------------------------------------------------------
// 5-Ring Organic Terraced Hamlet / Village / Post Station / Camp Grammar
// ---------------------------------------------------------------------------

#[inline]
fn normalize_deg(d: f64) -> f64 {
    d.rem_euclid(360.0)
}

#[inline]
fn angle_diff_deg(a: f64, b: f64) -> f64 {
    ((a - b + 540.0).rem_euclid(360.0) - 180.0).abs()
}

/// Yaw angle (degrees) whose local `+v = [-sin(yaw), cos(yaw)]` points along `front`.
#[inline]
fn yaw_from_front(front: [f64; 2]) -> f64 {
    let len = front[0].hypot(front[1]).max(1e-9);
    let (fx, fz) = (front[0] / len, front[1] / len);
    (-fx).atan2(fz).to_degrees().rem_euclid(360.0)
}

#[inline]
fn axes_from_yaw(yaw_deg: f64) -> ([f64; 2], [f64; 2]) {
    let a = yaw_deg.to_radians();
    ([a.cos(), a.sin()], [-a.sin(), a.cos()])
}

/// Closest point on segment `a..b` to `p`, returning `(point, distance_m, unit_tangent)`.
fn project_to_segment(p: [f64; 2], a: [f64; 2], b: [f64; 2]) -> ([f64; 2], f64, [f64; 2]) {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len2 = dx * dx + dz * dz;
    if len2 <= 1e-12 {
        return (a, dist(p, a), [1.0, 0.0]);
    }
    let t = (((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2).clamp(0.0, 1.0);
    let foot = [a[0] + dx * t, a[1] + dz * t];
    let len = len2.sqrt();
    (foot, dist(p, foot), [dx / len, dz / len])
}

/// Nearest point along a polyline `points`, returning `(point, distance_m, unit_tangent)`.
fn project_to_polyline(p: [f64; 2], points: &[[f64; 2]]) -> ([f64; 2], f64, [f64; 2]) {
    let mut best_pt = points.first().copied().unwrap_or(p);
    let mut best_d = f64::INFINITY;
    let mut best_tan = [1.0, 0.0];
    for seg in points.windows(2) {
        let (pt, d, tan) = project_to_segment(p, seg[0], seg[1]);
        if d < best_d {
            best_pt = pt;
            best_d = d;
            best_tan = tan;
        }
    }
    (best_pt, best_d, best_tan)
}

/// Sample a point and unit tangent at arc-length `s_m` along a polyline.
fn sample_polyline_at(points: &[[f64; 2]], s_m: f64) -> Option<([f64; 2], [f64; 2])> {
    if points.len() < 2 {
        return None;
    }
    let mut acc = 0.0_f64;
    for seg in points.windows(2) {
        let len = dist(seg[0], seg[1]);
        if len <= 1e-9 {
            continue;
        }
        if s_m <= acc + len {
            let t = ((s_m - acc) / len).clamp(0.0, 1.0);
            let pt = [
                seg[0][0] + (seg[1][0] - seg[0][0]) * t,
                seg[0][1] + (seg[1][1] - seg[0][1]) * t,
            ];
            let tan = [(seg[1][0] - seg[0][0]) / len, (seg[1][1] - seg[0][1]) / len];
            return Some((pt, tan));
        }
        acc += len;
    }
    let last = points.len() - 1;
    let len = dist(points[last - 1], points[last]).max(1e-9);
    Some((
        points[last],
        [
            (points[last][0] - points[last - 1][0]) / len,
            (points[last][1] - points[last - 1][1]) / len,
        ],
    ))
}

fn polyline_length(points: &[[f64; 2]]) -> f64 {
    points.windows(2).map(|s| dist(s[0], s[1])).sum()
}

/// Nearest point on any lane carriageway edge or courtyard green perimeter.
fn nearest_lane_connection(
    p: [f64; 2],
    lanes: &[Lane],
    greens: &[CourtyardGreen],
) -> (String, [f64; 2], f64) {
    let mut best_id = String::new();
    let mut best_pt = p;
    let mut best_d = f64::INFINITY;
    for l in lanes {
        let (pt, d, _) = project_to_polyline(p, &l.points);
        let edge_d = (d - l.width_m * 0.5).max(0.0);
        if edge_d < best_d {
            best_d = edge_d;
            best_id = l.id.clone();
            // Anchor cleanly onto the lane centerline/verge point so graph connectivity is exact.
            best_pt = pt;
        }
    }
    for g in greens {
        let d = dist(p, g.center);
        let r = g.half_extent[0].min(g.half_extent[1]);
        let edge_d = (d - r).max(0.0);
        if edge_d < best_d {
            best_d = edge_d;
            best_id = g.id.clone();
            if d > 1e-6 && d > r {
                let scale = r / d;
                best_pt = [
                    g.center[0] + (p[0] - g.center[0]) * scale,
                    g.center[1] + (p[1] - g.center[1]) * scale,
                ];
            } else {
                best_pt = p;
            }
        }
    }
    (best_id, best_pt, best_d)
}

/// Minimum clearance from `p` to any lane carriageway edge (negative if inside road).
fn lane_edge_clearance(p: [f64; 2], lanes: &[Lane]) -> f64 {
    let mut best = f64::INFINITY;
    for l in lanes {
        let (_, d, _) = project_to_polyline(p, &l.points);
        best = best.min(d - l.width_m * 0.5);
    }
    best
}

/// Build a gentle curved lane arm starting at `center` and extending along `bearing_deg`
/// out to `length_m`, with organic lateral sway so villages avoid rigid ruler-straight grids.
fn curved_arm(
    center: [f64; 2],
    bearing: f64,
    length_m: f64,
    sway_m: f64,
    steps: usize,
) -> Vec<[f64; 2]> {
    let n = steps.max(3);
    let a = bearing.to_radians();
    let dir = [a.cos(), a.sin()];
    let perp = [-a.sin(), a.cos()];
    (0..=n)
        .map(|i| {
            let t = i as f64 / n as f64;
            let s = length_m * t;
            // Smooth S-curve: zero offset at square center & far approach endpoint.
            let lat = sway_m * (t * std::f64::consts::PI).sin();
            [
                center[0] + dir[0] * s + perp[0] * lat,
                center[1] + dir[1] * s + perp[1] * lat,
            ]
        })
        .collect()
}

/// Build an organic closed garden enclosure around a cottage plot with an explicit gate
/// opening aligned to its street-facing front door footpath.
fn build_cottage_enclosure(
    plot: &Plot,
    idx: usize,
    fence_style: &'static str,
    lanes: &[Lane],
    seed: u64,
    salt: i64,
) -> YardEnclosure {
    let (u, v) = axes_from_yaw(plot.yaw_deg);
    let h = hash_words(seed, SALT_HAMLET ^ 0x33, &[salt, idx as i64]);
    let side_pad = 1.6 + 1.2 * unit(h);
    let back_pad = 4.2 + 2.8 * unit(h.rotate_left(17));
    let raw_front = 1.0 + 0.5 * unit(h.rotate_left(31));
    let lane_clear = lane_edge_clearance(plot.position, lanes);
    let front_pad = raw_front.min((lane_clear - plot.half_extent[1] - 0.35).max(0.45));
    let w = plot.half_extent[0] + side_pad;
    let b = plot.half_extent[1] + back_pad;
    let f = plot.half_extent[1] + front_pad;
    let pt = |lu: f64, lv: f64| {
        [
            plot.position[0] + lu * u[0] + lv * v[0],
            plot.position[1] + lu * u[1] + lv * v[1],
        ]
    };
    let vertices = vec![pt(-w, -b), pt(w, -b), pt(w, f), pt(-w, f)];
    let gate_pos = pt(0.0, f);
    YardEnclosure {
        id: format!("{}_yard", plot.id),
        owner_plot_id: plot.id.clone(),
        kind: "cottage_garden",
        fence_style,
        vertices,
        closed: true,
        gate: Some(GateOpening {
            position: gate_pos,
            width_m: 1.6,
            edge_index: 2,
        }),
    }
}

/// Build a closed rectangular paddock enclosure (for livestock or post-station horses).
#[allow(clippy::too_many_arguments)]
fn build_paddock_enclosure(
    id: String,
    owner_plot_id: String,
    kind: &'static str,
    fence_style: &'static str,
    center: [f64; 2],
    half_extent: [f64; 2],
    yaw_deg: f64,
) -> YardEnclosure {
    let (u, v) = axes_from_yaw(yaw_deg);
    let [hx, hz] = half_extent;
    let pt = |lu: f64, lv: f64| [center[0] + lu * u[0] + lv * v[0], center[1] + lu * u[1] + lv * v[1]];
    let vertices = vec![pt(-hx, -hz), pt(hx, -hz), pt(hx, hz), pt(-hx, hz)];
    YardEnclosure {
        id,
        owner_plot_id,
        kind,
        fence_style,
        vertices,
        closed: true,
        gate: Some(GateOpening {
            position: pt(0.0, hz),
            width_m: 2.4,
            edge_index: 2,
        }),
    }
}

/// Build a door-to-road footpath for a building/stall, routing through its yard gate when present.
fn build_footpath(
    target_id: &str,
    idx: usize,
    door: [f64; 2],
    gate: Option<[f64; 2]>,
    surface_kind: &'static str,
    width_m: f64,
    lanes: &[Lane],
    greens: &[CourtyardGreen],
) -> FootpathSegment {
    let (lane_id, lane_pt, _) = nearest_lane_connection(gate.unwrap_or(door), lanes, greens);
    let mut points = vec![door];
    if let Some(g) = gate {
        if dist(door, g) > 0.15 {
            points.push(g);
        }
    }
    if points.last().is_none_or(|&last| dist(last, lane_pt) > 0.1) {
        points.push(lane_pt);
    }
    if points.len() < 2 {
        points.push(lane_pt);
    }
    let length_m = polyline_length(&points);
    FootpathSegment {
        id: format!("{target_id}_path_{idx}"),
        target_id: target_id.to_string(),
        connected_lane_id: lane_id,
        surface_kind,
        width_m,
        points,
        length_m,
    }
}

/// Procedural village / post station / camp layout (backward-compatible entry point).
///
/// Uses the full 5-ring organic hamlet grammar and per-plot terracing solver with a
/// gentle default hillside profile when no live [`TerrainSurveyor`] is provided.
pub fn procedural_layout(
    seed: u64,
    id: &str,
    tier: SettlementTier,
    center: [f64; 2],
    r: f64,
) -> SettlementLayout {
    let salt = hash_str(id) as i64;
    let h = hash_words(seed, SALT_HAMLET, &[salt]);
    let archetype = match tier {
        SettlementTier::PostStation => HamletArchetype::TimberCrossroads,
        SettlementTier::Camp => HamletArchetype::ForestClearingHamlet,
        _ => HamletArchetype::ALL[(h % HamletArchetype::ALL.len() as u64) as usize],
    };
    let slope_dir = 360.0 * unit(h.rotate_left(19));
    let slope_grade = 0.055;
    let a = slope_dir.to_radians();
    let (gx, gz) = (-a.cos() * slope_grade, -a.sin() * slope_grade);
    procedural_layout_with_sampler(
        seed,
        id,
        tier,
        center,
        r,
        archetype,
        archetype.default_biome(),
        &[],
        move |x, z| 40.0 + (x - center[0]) * gx + (z - center[1]) * gz,
    )
}

/// Procedural settlement layout resolved directly against the live [`TerrainSurveyor`]
/// and regional corridor approach bearings.
#[allow(clippy::too_many_arguments)]
pub fn procedural_layout_on_terrain(
    seed: u64,
    id: &str,
    tier: SettlementTier,
    center: [f64; 2],
    r: f64,
    archetype: HamletArchetype,
    biome: MultiBiomeId,
    approach_bearings: &[f64],
    surveyor: &TerrainSurveyor,
) -> SettlementLayout {
    procedural_layout_with_sampler(
        seed,
        id,
        tier,
        center,
        r,
        archetype,
        biome,
        approach_bearings,
        |x, z| surveyor.height_m(x, z),
    )
}

/// Core deterministic organic 5-ring settlement generator parameterized by any height
/// sampler `height_at(x, z)` so both live atlas terrain and synthetic hillsides/valleys
/// can be solved and verified identically.
#[allow(clippy::too_many_arguments)]
pub fn procedural_layout_with_sampler<F: Fn(f64, f64) -> f64>(
    seed: u64,
    id: &str,
    tier: SettlementTier,
    center: [f64; 2],
    r: f64,
    archetype: HamletArchetype,
    biome: MultiBiomeId,
    approach_bearings: &[f64],
    height_at: F,
) -> SettlementLayout {
    let salt = hash_str(id) as i64;
    let h0 = hash_words(seed, SALT_HAMLET, &[salt]);
    let (slope_grade, downhill_deg) = sample_macro_gradient(center, r * 0.75, &height_at);
    // Contour runs perpendicular to the downhill slope azimuth so streets and farm terraces
    // hug the hillside naturally instead of plunging straight downhill.
    let contour_deg = if slope_grade > 1e-4 {
        normalize_deg(downhill_deg + 90.0)
    } else {
        360.0 * unit(h0.rotate_left(11))
    };
    let primary_bearing = approach_bearings
        .first()
        .copied()
        .map(normalize_deg)
        .unwrap_or(contour_deg);

    let mut layout = SettlementLayout {
        hamlet_archetype: Some(archetype),
        ..SettlementLayout::default()
    };
    let mut pad_inputs: Vec<TerracePadInput> = Vec::new();
    let mut reserved: Vec<([f64; 2], f64)> = Vec::new();

    match tier {
        SettlementTier::Village => {
            // Preserve the 2-district outer contract (`village_core` + `village_fields`)
            // while publishing explicit 5-ring organic hamlet geometry in `layout.rings`.
            layout.districts = concentric(
                r,
                &[
                    ("village_core", DistrictArchetype::Village, 0.0, 0.48),
                    ("village_fields", DistrictArchetype::Outskirts, 0.48, 1.0),
                ],
            );
            layout.rings = vec![
                SettlementRingSpec {
                    ring_index: 1,
                    id: "core_square",
                    inner_m: 0.0,
                    outer_m: (0.16 * r).clamp(9.5, 13.5),
                },
                SettlementRingSpec {
                    ring_index: 2,
                    id: "inner_craft_cluster",
                    inner_m: (0.16 * r).clamp(9.5, 13.5),
                    outer_m: (0.34 * r).clamp(21.0, 29.0),
                },
                SettlementRingSpec {
                    ring_index: 3,
                    id: "cottage_yards",
                    inner_m: (0.28 * r).clamp(18.0, 24.0),
                    outer_m: (0.54 * r).clamp(34.0, 50.0),
                },
                SettlementRingSpec {
                    ring_index: 4,
                    id: "agricultural_belt",
                    inner_m: (0.48 * r).clamp(32.0, 46.0),
                    outer_m: (0.82 * r).clamp(54.0, 82.0),
                },
                SettlementRingSpec {
                    ring_index: 5,
                    id: "perimeter_hedgerow",
                    inner_m: (0.78 * r).clamp(52.0, 76.0),
                    outer_m: 0.96 * r,
                },
            ];

            // --- Ring 1: Village Square, Well/Shrine & Organic Lane Network ---
            let green_hx = 6.2 + 1.6 * unit(h0.rotate_left(7));
            let green_hz = 5.4 + 1.4 * unit(h0.rotate_left(13));
            let green_id = format!("{id}_village_green");
            layout.courtyard_greens.push(CourtyardGreen {
                id: green_id.clone(),
                kind: if archetype == HamletArchetype::OasisCaravanserai {
                    "caravanserai_court"
                } else {
                    "village_green"
                },
                center,
                half_extent: [green_hx, green_hz],
                yaw_deg: primary_bearing,
                surface_kind: archetype.courtyard_surface(),
            });
            pad_inputs.push(TerracePadInput {
                id: green_id.clone(),
                role: TerracePadRole::CourtyardGreen,
                center,
                half_extent: [green_hx, green_hz],
                yaw_deg: primary_bearing,
                blend_margin_m: 3.0,
                riser_kind: riser_kind_for_biome(biome, TerracePadRole::CourtyardGreen),
            });

            // Place central well/shrine neatly off-axis inside the green so traffic passes cleanly.
            let heart_pos = polar(center, normalize_deg(primary_bearing + 90.0), 1.8);
            layout.landmarks.push(Landmark {
                id: format!("{id}_heart"),
                kind: archetype.heart_landmark_kind().to_string(),
                position: heart_pos,
                narrative: false,
            });
            reserved.push((center, green_hx.max(green_hz) + 1.5));

            // Main spine lane (two curved arms meeting at the village square).
            let sway_main = (unit(h0.rotate_left(23)) - 0.5) * 6.5;
            let exit_bearing = normalize_deg(
                primary_bearing + 180.0 + (unit(h0.rotate_left(29)) - 0.5) * 26.0,
            );
            let arm_in = curved_arm(center, primary_bearing, r * 0.96, sway_main, 6);
            let arm_out = curved_arm(center, exit_bearing, r * 0.66, -sway_main * 0.7, 5);
            let mut main_pts: Vec<[f64; 2]> = arm_in.iter().copied().rev().collect();
            main_pts.extend(arm_out.iter().copied().skip(1));
            layout.lanes.push(Lane {
                id: format!("{id}_lane_main"),
                grade: RoadGrade::Rural,
                width_m: 4.0,
                points: main_pts,
                fixed: false,
            });

            // Cross / contour pedestrian lane branching off the village square.
            let branch_left_deg = normalize_deg(primary_bearing + 88.0 + (unit(h0.rotate_left(37)) - 0.5) * 18.0);
            let branch_right_deg = normalize_deg(primary_bearing - 88.0 + (unit(h0.rotate_left(41)) - 0.5) * 18.0);
            let branch_len = (r * 0.44).clamp(26.0, 42.0);
            let arm_left = curved_arm(center, branch_left_deg, branch_len, sway_main * 0.5, 4);
            let arm_right = curved_arm(center, branch_right_deg, branch_len, -sway_main * 0.45, 4);
            let mut cross_pts: Vec<[f64; 2]> = arm_left.iter().copied().rev().collect();
            cross_pts.extend(arm_right.iter().copied().skip(1));
            layout.lanes.push(Lane {
                id: format!("{id}_lane_contour"),
                grade: RoadGrade::Trail,
                width_m: 2.8,
                points: cross_pts,
                fixed: false,
            });

            // Extra regional corridor approaches get their own dedicated spur lane into the square.
            let mut gateway_bearings: Vec<f64> = vec![primary_bearing, exit_bearing];
            for (ai, &ab) in approach_bearings.iter().skip(1).enumerate() {
                let nb = normalize_deg(ab);
                if gateway_bearings.iter().all(|&g| angle_diff_deg(g, nb) > 18.0) {
                    gateway_bearings.push(nb);
                    let spur_arm = curved_arm(center, nb, r * 0.96, 0.0, 5);
                    layout.lanes.push(Lane {
                        id: format!("{id}_lane_approach_{ai}"),
                        grade: RoadGrade::Rural,
                        width_m: 3.6,
                        points: spur_arm,
                        fixed: false,
                    });
                }
            }

            // Market stalls tightly tucked on the rim of the village green facing inward.
            let stall_target = count_in(seed, id, "stall", 2, 4);
            let mut stall_idx = 0usize;
            for k in 0..12_i64 {
                if layout.stalls.len() >= stall_target {
                    break;
                }
                let sh = hash_words(seed, SALT_HAMLET ^ 0x11, &[salt, k]);
                let b = normalize_deg(primary_bearing + 38.0 + k as f64 * 72.0 + (unit(sh) - 0.5) * 24.0);
                let sr = (green_hx.max(green_hz) + 1.8).max(7.2) + 2.2 * unit(sh.rotate_left(13));
                let pos = polar(center, b, sr);
                let hx = 1.4 + 0.5 * unit(sh.rotate_left(23));
                let hz = 1.1 + 0.4 * unit(sh.rotate_left(31));
                let br = hx.hypot(hz);
                if lane_edge_clearance(pos, &layout.lanes) < br + 0.4 {
                    continue;
                }
                if reserved
                    .iter()
                    .skip(1)
                    .any(|&(p, pr)| dist(p, pos) < pr + br + 1.4)
                {
                    continue;
                }
                let front = [center[0] - pos[0], center[1] - pos[1]];
                let yaw = yaw_from_front(front);
                let stall_id = format!("{id}_stall_{stall_idx}");
                reserved.push((pos, br));
                let (_, v) = axes_from_yaw(yaw);
                let door = [pos[0] + v[0] * (hz + 0.25), pos[1] + v[1] * (hz + 0.25)];
                layout.stalls.push(Plot {
                    id: stall_id.clone(),
                    kind: "stall",
                    position: pos,
                    half_extent: [hx, hz],
                    yaw_deg: yaw,
                });
                layout.footpaths.push(build_footpath(
                    &stall_id,
                    stall_idx,
                    door,
                    None,
                    archetype.footpath_surface(),
                    1.2,
                    &layout.lanes,
                    &layout.courtyard_greens,
                ));
                stall_idx += 1;
            }

            // --- Ring 2 & 3: Tight Human-Scale Inner Core + Cottage Yards (4-10m spacing) ---
            let anchor_kinds = archetype.anchor_kinds();
            let target_buildings = count_in(seed, id, "cottage", 7, 11);
            let arms: [&Vec<[f64; 2]>; 4] = [&arm_in, &arm_out, &arm_left, &arm_right];
            let arm_lane_half_w = [2.0_f64, 2.0, 1.4, 1.4];

            // Track per-(arm, side) cursor distance `s_m` along the arm so consecutive
            // cottages step along the street with cozy 4.0-9.0m yard gaps.
            let mut cursor_s = [[10.5_f64; 2]; 4];
            let mut placed_idx = 0usize;

            for slot in 0..(target_buildings * 6) {
                if layout.cottages.len() >= target_buildings {
                    break;
                }
                let arm_i = slot % 4;
                let side_i = (slot / 4) % 2;
                let side_sign = if side_i == 0 { 1.0 } else { -1.0 };
                let s_cur = cursor_s[arm_i][side_i];
                let arm_max = polyline_length(arms[arm_i]) - 6.0;
                if s_cur > arm_max.min(r * 0.50) {
                    continue;
                }
                let bh = hash_words(seed, SALT_HAMLET ^ 0x22, &[salt, slot as i64]);
                let is_anchor = placed_idx < anchor_kinds.len();
                let kind = if is_anchor {
                    anchor_kinds[placed_idx]
                } else {
                    "cottage"
                };
                let (hx, hz) = if is_anchor {
                    (
                        4.2 + 0.8 * unit(bh),
                        3.4 + 0.6 * unit(bh.rotate_left(13)),
                    )
                } else {
                    (
                        3.4 + 0.9 * unit(bh),
                        2.8 + 0.7 * unit(bh.rotate_left(13)),
                    )
                };
                let Some((pt_on_lane, tan)) = sample_polyline_at(arms[arm_i], s_cur) else {
                    continue;
                };
                let normal = [-tan[1] * side_sign, tan[0] * side_sign];
                let setback = 1.6 + 1.0 * unit(bh.rotate_left(23));
                let offset = arm_lane_half_w[arm_i] + hz + setback;
                let pos = [
                    pt_on_lane[0] + normal[0] * offset,
                    pt_on_lane[1] + normal[1] * offset,
                ];
                let br = hx.hypot(hz);

                if dist(center, pos) + br > r * 0.58
                    || lane_edge_clearance(pos, &layout.lanes) < hz + 0.85
                    || reserved
                        .iter()
                        .any(|&(p, pr)| dist(p, pos) < pr + br + 1.6)
                {
                    // Nudge only slightly past local obstacle instead of creating a huge gap.
                    cursor_s[arm_i][side_i] = s_cur + 2.4;
                    continue;
                }
                let gap_m = 3.8 + 3.0 * unit(bh.rotate_left(37));
                cursor_s[arm_i][side_i] = s_cur + hx * 2.0 + gap_m;
                let front = [-normal[0], -normal[1]];
                let jitter_yaw = (unit(bh.rotate_left(47)) - 0.5) * 10.0;
                let yaw = normalize_deg(yaw_from_front(front) + jitter_yaw);
                let plot_id = format!("{id}_{kind}_{placed_idx}");
                reserved.push((pos, br));
                let plot = Plot {
                    id: plot_id.clone(),
                    kind,
                    position: pos,
                    half_extent: [hx, hz],
                    yaw_deg: yaw,
                };
                // Tight individual building pad (never macro pancake flattening).
                pad_inputs.push(TerracePadInput {
                    id: plot_id.clone(),
                    role: TerracePadRole::BuildingPad,
                    center: pos,
                    half_extent: [hx + 1.0, hz + 1.0],
                    yaw_deg: yaw,
                    blend_margin_m: 2.4,
                    riser_kind: riser_kind_for_biome(biome, TerracePadRole::BuildingPad),
                });

                // Attach a continuous closed yard garden polygon to every cottage/house.
                let enclosure = build_cottage_enclosure(
                    &plot,
                    placed_idx,
                    archetype.fence_style(),
                    &layout.lanes,
                    seed,
                    salt,
                );
                let gate_pos = enclosure.gate.as_ref().map(|g| g.position);
                layout.enclosures.push(enclosure);

                // Connect front door -> yard gate -> village lane via deterministic footpath.
                let (_, v) = axes_from_yaw(yaw);
                let door = [pos[0] + v[0] * (hz + 0.3), pos[1] + v[1] * (hz + 0.3)];
                layout.footpaths.push(build_footpath(
                    &plot_id,
                    placed_idx,
                    door,
                    gate_pos,
                    archetype.footpath_surface(),
                    1.45,
                    &layout.lanes,
                    &layout.courtyard_greens,
                ));

                layout.cottages.push(plot);
                placed_idx += 1;
            }

            // Add 1-2 closed shared livestock paddocks tucked behind the first anchor buildings.
            let paddock_target = count_in(seed, id, "paddock", 1, 2);
            let mut paddocks_placed = 0usize;
            for (ci, cottage) in layout.cottages.iter().enumerate() {
                if paddocks_placed >= paddock_target {
                    break;
                }
                let (_, v) = axes_from_yaw(cottage.yaw_deg);
                let phx = 5.5 + 1.5 * unit(hash_words(seed, SALT_HAMLET ^ 0x44, &[salt, ci as i64]));
                let phz = 4.2 + 1.2 * unit(hash_words(seed, SALT_HAMLET ^ 0x45, &[salt, ci as i64]));
                let back_offset = cottage.half_extent[1] + 7.5 + phz;
                let p_center = [
                    cottage.position[0] - v[0] * back_offset,
                    cottage.position[1] - v[1] * back_offset,
                ];
                let p_br = phx.hypot(phz);
                if dist(center, p_center) + p_br > r * 0.78 {
                    continue;
                }
                if lane_edge_clearance(p_center, &layout.lanes) < p_br + 1.0 {
                    continue;
                }
                if reserved
                    .iter()
                    .any(|&(p, pr)| dist(p, p_center) < pr + p_br + 1.2)
                {
                    continue;
                }
                reserved.push((p_center, p_br));
                layout.enclosures.push(build_paddock_enclosure(
                    format!("{id}_paddock_{paddocks_placed}"),
                    cottage.id.clone(),
                    "livestock_paddock",
                    archetype.fence_style(),
                    p_center,
                    [phx, phz],
                    contour_deg,
                ));
                paddocks_placed += 1;
            }

            // --- Ring 4: Contour-Aligned Terraced Crop Fields & Orchard Groves ---
            // Place orchard groves and crop strips across 24 fine angular sectors x 2 rings
            // so compact hamlets with multiple incoming lanes always populate both rings.
            let crop_kinds = archetype.crop_kinds();
            let farm_target = count_in(seed, id, "field", 3, 6);
            let mut farm_idx = 0usize;
            for pass in 0..2_i64 {
                for sector in 0..24_i64 {
                    if layout.farm_plots.len() >= farm_target {
                        break;
                    }
                    let fh = hash_words(seed, SALT_HAMLET ^ 0x55, &[salt, pass, sector]);
                    let b = normalize_deg(
                        primary_bearing
                            + 18.0
                            + sector as f64 * (360.0 / 24.0)
                            + (unit(fh) - 0.5) * 10.0,
                    );
                    let fr = if pass == 0 {
                        r * (0.58 + 0.16 * unit(fh.rotate_left(13)))
                    } else {
                        r * (0.64 + 0.14 * unit(fh.rotate_left(13)))
                    };
                    let f_center = polar(center, b, fr);
                    let (hx, hz) = if pass == 0 {
                        (
                            6.8 + 3.4 * unit(fh.rotate_left(23)),
                            3.8 + 1.8 * unit(fh.rotate_left(31)),
                        )
                    } else {
                        (
                            5.4 + 2.0 * unit(fh.rotate_left(23)),
                            3.4 + 1.2 * unit(fh.rotate_left(31)),
                        )
                    };
                    let br = hx.hypot(hz);
                    if dist(center, f_center) + br > r * 0.89 {
                        continue;
                    }
                    if lane_edge_clearance(f_center, &layout.lanes) < br + 1.0 {
                        continue;
                    }
                    if reserved
                        .iter()
                        .any(|&(p, pr)| dist(p, f_center) < pr + br + 1.0)
                    {
                        continue;
                    }
                    // Align long axis of terraced crop strip parallel to hillside contours.
                    let yaw = normalize_deg(contour_deg + (unit(fh.rotate_left(41)) - 0.5) * 12.0);
                    let fid = format!("{id}_field_{farm_idx}");
                    let crop_kind = crop_kinds[farm_idx % crop_kinds.len()];
                    let adjacent_cottage_id = layout
                        .cottages
                        .iter()
                        .min_by(|a, b| {
                            dist(a.position, f_center).total_cmp(&dist(b.position, f_center))
                        })
                        .map(|c| c.id.clone());
                    reserved.push((f_center, br));
                    layout.fields.push(Plot {
                        id: fid.clone(),
                        kind: "field",
                        position: f_center,
                        half_extent: [hx, hz],
                        yaw_deg: yaw,
                    });
                    layout.farm_plots.push(FarmPlot {
                        id: fid.clone(),
                        crop_kind,
                        center: f_center,
                        half_extent: [hx, hz],
                        yaw_deg: yaw,
                        terrace_elevation_m: height_at(f_center[0], f_center[1]),
                        has_retaining_riser: false,
                        adjacent_cottage_id,
                    });
                    pad_inputs.push(TerracePadInput {
                        id: fid,
                        role: TerracePadRole::FarmTerrace,
                        center: f_center,
                        half_extent: [hx, hz],
                        yaw_deg: yaw,
                        blend_margin_m: 3.4,
                        riser_kind: riser_kind_for_biome(biome, TerracePadRole::FarmTerrace),
                    });
                    farm_idx += 1;
                }
            }

            // Orchard groves flanking the terraced crop strips.
            let orchard_kinds = archetype.orchard_kinds();
            let orchard_target = count_in(seed, id, "orchard", 1, 3);
            let mut orchard_idx = 0usize;
            for pass in 0..2_i64 {
                for sector in 0..24_i64 {
                    if layout.orchard_groves.len() >= orchard_target {
                        break;
                    }
                    let oh = hash_words(seed, SALT_HAMLET ^ 0x66, &[salt, pass, sector]);
                    let b = normalize_deg(
                        primary_bearing
                            + 32.0
                            + sector as f64 * (360.0 / 24.0)
                            + (unit(oh) - 0.5) * 12.0,
                    );
                    let or_r = if pass == 0 {
                        r * (0.56 + 0.18 * unit(oh.rotate_left(13)))
                    } else {
                        r * (0.68 + 0.12 * unit(oh.rotate_left(13)))
                    };
                    let o_center = polar(center, b, or_r);
                    let (hx, hz) = if pass == 0 {
                        (
                            5.4 + 2.4 * unit(oh.rotate_left(21)),
                            4.0 + 1.8 * unit(oh.rotate_left(29)),
                        )
                    } else {
                        (4.4, 3.4)
                    };
                    let br = hx.hypot(hz);
                    if dist(center, o_center) + br > r * 0.90 {
                        continue;
                    }
                    if lane_edge_clearance(o_center, &layout.lanes) < br + 0.8 {
                        continue;
                    }
                    if reserved
                        .iter()
                        .any(|&(p, pr)| dist(p, o_center) < pr + br + 0.8)
                    {
                        continue;
                    }
                    let yaw = normalize_deg(contour_deg + (unit(oh.rotate_left(37)) - 0.5) * 14.0);
                    let (u, v) = axes_from_yaw(yaw);
                    let mut tree_positions = Vec::new();
                    let cols = ((hx * 2.0 / 4.2).floor() as i32).clamp(2, 4);
                    let rows = ((hz * 2.0 / 4.0).floor() as i32).clamp(2, 3);
                    for ri in 0..rows {
                        for ci in 0..cols {
                            let th = hash_words(
                                seed,
                                SALT_HAMLET ^ 0x67,
                                &[salt, pass, sector, ri as i64, ci as i64],
                            );
                            let lu = -hx
                                + 1.2
                                + (ci as f64 + 0.5) * ((hx * 2.0 - 2.4) / cols as f64)
                                + (unit(th) - 0.5) * 0.6;
                            let lv = -hz
                                + 1.1
                                + (ri as f64 + 0.5) * ((hz * 2.0 - 2.2) / rows as f64)
                                + (unit(th.rotate_left(17)) - 0.5) * 0.6;
                            let tp = [
                                o_center[0] + lu * u[0] + lv * v[0],
                                o_center[1] + lu * u[1] + lv * v[1],
                            ];
                            if lane_edge_clearance(tp, &layout.lanes) > 1.2 {
                                tree_positions.push(tp);
                            }
                        }
                    }
                    if tree_positions.len() < 4 {
                        continue;
                    }
                    let oid = format!("{id}_orchard_{orchard_idx}");
                    reserved.push((o_center, br));
                    layout.orchard_groves.push(OrchardGrove {
                        id: oid.clone(),
                        tree_kind: orchard_kinds[orchard_idx % orchard_kinds.len()],
                        center: o_center,
                        half_extent: [hx, hz],
                        yaw_deg: yaw,
                        tree_positions,
                    });
                    pad_inputs.push(TerracePadInput {
                        id: oid,
                        role: TerracePadRole::OrchardTerrace,
                        center: o_center,
                        half_extent: [hx, hz],
                        yaw_deg: yaw,
                        blend_margin_m: 3.2,
                        riser_kind: riser_kind_for_biome(biome, TerracePadRole::OrchardTerrace),
                    });
                    orchard_idx += 1;
                }
            }

            // --- Ring 5: Perimeter Hedgerows & Windbreaks with Clean Road Gateways ---
            let hedge_r = r * 0.89;
            let hedge_kind = archetype.hedgerow_kind();
            let mut span_pts: Vec<[f64; 2]> = Vec::new();
            let mut span_idx = 0usize;
            let samples = 48usize;
            for k in 0..=samples {
                let deg = k as f64 * (360.0 / samples as f64);
                let near_gate = gateway_bearings.iter().any(|&g| angle_diff_deg(deg, g) < 13.0);
                let hh = hash_words(seed, SALT_HAMLET ^ 0x77, &[salt, k as i64]);
                let rad = hedge_r * (0.96 + 0.06 * unit(hh));
                let pt = polar(center, deg, rad);
                let on_lane = lane_edge_clearance(pt, &layout.lanes) < 2.2;
                if near_gate || on_lane {
                    if span_pts.len() >= 3 {
                        layout.perimeter_hedgerows.push(HedgerowSpan {
                            id: format!("{id}_hedgerow_{span_idx}"),
                            foliage_kind: hedge_kind,
                            width_m: 2.2,
                            points: std::mem::take(&mut span_pts),
                        });
                        span_idx += 1;
                    } else {
                        span_pts.clear();
                    }
                } else {
                    span_pts.push(pt);
                }
            }
            if span_pts.len() >= 3 {
                layout.perimeter_hedgerows.push(HedgerowSpan {
                    id: format!("{id}_hedgerow_{span_idx}"),
                    foliage_kind: hedge_kind,
                    width_m: 2.2,
                    points: span_pts,
                });
            }
        }
        SettlementTier::PostStation => {
            layout.districts = concentric(
                r,
                &[("post_yard", DistrictArchetype::Outskirts, 0.0, 1.0)],
            );
            layout.rings = vec![
                SettlementRingSpec {
                    ring_index: 1,
                    id: "relay_yard",
                    inner_m: 0.0,
                    outer_m: 0.30 * r,
                },
                SettlementRingSpec {
                    ring_index: 2,
                    id: "relay_buildings",
                    inner_m: 0.30 * r,
                    outer_m: 0.68 * r,
                },
                SettlementRingSpec {
                    ring_index: 3,
                    id: "corral_and_windbreak",
                    inner_m: 0.68 * r,
                    outer_m: 0.96 * r,
                },
            ];
            let post_profile = settlement_district_profile(
                SettlementScaleTier::Hamlet,
                WorldBiomeGrammar::from_multi_biome(biome),
                DistrictArchetype::Outskirts,
            );
            let yard_id = format!("{id}_relay_yard");
            layout.courtyard_greens.push(CourtyardGreen {
                id: yard_id.clone(),
                kind: "relay_yard",
                center,
                half_extent: [6.5, 5.5],
                yaw_deg: primary_bearing,
                surface_kind: post_profile.paving_material_tag,
            });
            pad_inputs.push(TerracePadInput {
                id: yard_id,
                role: TerracePadRole::CourtyardGreen,
                center,
                half_extent: [6.5, 5.5],
                yaw_deg: primary_bearing,
                blend_margin_m: 2.6,
                riser_kind: riser_kind_for_biome(biome, TerracePadRole::CourtyardGreen),
            });
            layout.landmarks.push(Landmark {
                id: format!("{id}_heart"),
                kind: archetype.heart_landmark_kind().to_string(),
                position: polar(center, normalize_deg(primary_bearing + 90.0), 1.6),
                narrative: false,
            });
            let spur_pts = curved_arm(center, primary_bearing, r * 0.94, 0.0, 4);
            layout.lanes.push(Lane {
                id: format!("{id}_lane_entry"),
                grade: post_profile.road_grade,
                width_m: post_profile.road_width_m,
                points: spur_pts,
                fixed: false,
            });
            let relay_specs: [(&str, f64, [f64; 2]); 3] = [
                ("relay_stable", 115.0, [5.8, 4.2]),
                ("relay_inn", 215.0, [5.4, 4.0]),
                ("relay_watch", 300.0, [3.6, 3.6]),
            ];
            for (i, &(kind, rel_deg, half_extent)) in relay_specs.iter().enumerate() {
                let b = normalize_deg(primary_bearing + rel_deg);
                let pos = polar(center, b, (0.36 * r).clamp(13.0, 17.5));
                let front = [center[0] - pos[0], center[1] - pos[1]];
                let yaw = yaw_from_front(front);
                let pid = format!("{id}_{kind}_{i}");
                let plot = Plot {
                    id: pid.clone(),
                    kind,
                    position: pos,
                    half_extent,
                    yaw_deg: yaw,
                };
                pad_inputs.push(TerracePadInput {
                    id: pid.clone(),
                    role: TerracePadRole::RelayPad,
                    center: pos,
                    half_extent: [half_extent[0] + 0.9, half_extent[1] + 0.9],
                    yaw_deg: yaw,
                    blend_margin_m: 2.2,
                    riser_kind: riser_kind_for_biome(biome, TerracePadRole::RelayPad),
                });
                let (_, v) = axes_from_yaw(yaw);
                let door = [
                    pos[0] + v[0] * (half_extent[1] + 0.3),
                    pos[1] + v[1] * (half_extent[1] + 0.3),
                ];
                layout.footpaths.push(build_footpath(
                    &pid,
                    i,
                    door,
                    None,
                    post_profile.paving_material_tag,
                    1.5,
                    &layout.lanes,
                    &layout.courtyard_greens,
                ));
                layout.cottages.push(plot);
            }
            // Horse corral attached behind the stable.
            if let Some(stable) = layout.cottages.first() {
                let (_, v) = axes_from_yaw(stable.yaw_deg);
                let corral_center = [
                    stable.position[0] - v[0] * (stable.half_extent[1] + 6.5),
                    stable.position[1] - v[1] * (stable.half_extent[1] + 6.5),
                ];
                layout.enclosures.push(build_paddock_enclosure(
                    format!("{id}_horse_corral"),
                    stable.id.clone(),
                    "corral",
                    post_profile.enclosure_style,
                    corral_center,
                    [6.0, 4.5],
                    stable.yaw_deg,
                ));
            }
            // Perimeter windbreak around back of relay yard.
            let back_arc: Vec<[f64; 2]> = (0..=10)
                .map(|k| {
                    let deg = normalize_deg(primary_bearing + 50.0 + k as f64 * 26.0);
                    polar(center, deg, r * 0.88)
                })
                .collect();
            layout.perimeter_hedgerows.push(HedgerowSpan {
                id: format!("{id}_windbreak_0"),
                foliage_kind: archetype.hedgerow_kind(),
                width_m: 2.0,
                points: back_arc,
            });
        }
        _ => {
            layout.districts = concentric(
                r,
                &[("camp_ground", DistrictArchetype::Outskirts, 0.0, 1.0)],
            );
            layout.rings = vec![
                SettlementRingSpec {
                    ring_index: 1,
                    id: "camp_hearth",
                    inner_m: 0.0,
                    outer_m: 0.25 * r,
                },
                SettlementRingSpec {
                    ring_index: 2,
                    id: "tent_ring",
                    inner_m: 0.25 * r,
                    outer_m: 0.72 * r,
                },
            ];
            let hearth_id = format!("{id}_hearth_ring");
            layout.courtyard_greens.push(CourtyardGreen {
                id: hearth_id.clone(),
                kind: "camp_hearth_ring",
                center,
                half_extent: [4.2, 4.2],
                yaw_deg: primary_bearing,
                surface_kind: "packed_earth",
            });
            pad_inputs.push(TerracePadInput {
                id: hearth_id,
                role: TerracePadRole::CampClearing,
                center,
                half_extent: [4.2, 4.2],
                yaw_deg: primary_bearing,
                blend_margin_m: 1.6,
                riser_kind: riser_kind_for_biome(biome, TerracePadRole::CampClearing),
            });
            layout.landmarks.push(Landmark {
                id: format!("{id}_heart"),
                kind: "campfire".to_string(),
                position: center,
                narrative: false,
            });
            layout.lanes.push(Lane {
                id: format!("{id}_camp_trail"),
                grade: RoadGrade::Trail,
                width_m: 2.2,
                points: curved_arm(center, primary_bearing, r * 0.90, 0.0, 3),
                fixed: false,
            });
            let tent_count = count_in(seed, id, "tent", 3, 7);
            for k in 0..tent_count {
                let th = hash_words(seed, SALT_HAMLET ^ 0x88, &[salt, k as i64]);
                let b = normalize_deg(
                    primary_bearing + 40.0 + k as f64 * (280.0 / tent_count.max(1) as f64),
                );
                let tr = (8.5 + 4.5 * unit(th)).min(r * 0.56);
                let pos = polar(center, b, tr);
                let hx = 1.8 + 0.7 * unit(th.rotate_left(13));
                let hz = 1.5 + 0.5 * unit(th.rotate_left(27));
                let front = [center[0] - pos[0], center[1] - pos[1]];
                let yaw = yaw_from_front(front);
                let tid = format!("{id}_tent_{k}");
                layout.cottages.push(Plot {
                    id: tid.clone(),
                    kind: "tent",
                    position: pos,
                    half_extent: [hx, hz],
                    yaw_deg: yaw,
                });
                pad_inputs.push(TerracePadInput {
                    id: tid.clone(),
                    role: TerracePadRole::CampClearing,
                    center: pos,
                    half_extent: [hx + 0.5, hz + 0.5],
                    yaw_deg: yaw,
                    blend_margin_m: 1.2,
                    riser_kind: riser_kind_for_biome(biome, TerracePadRole::CampClearing),
                });
                let (_, v) = axes_from_yaw(yaw);
                let door = [pos[0] + v[0] * (hz + 0.2), pos[1] + v[1] * (hz + 0.2)];
                layout.footpaths.push(build_footpath(
                    &tid,
                    k,
                    door,
                    None,
                    "packed_dirt",
                    1.0,
                    &layout.lanes,
                    &layout.courtyard_greens,
                ));
            }
            // Bounded perimeter palisade / totem enclosure ring with clear approach gateway!
            let palisade_r = (r * 0.68).clamp(13.5, 22.0);
            let ring_sides = 8usize;
            let ring_verts: Vec<[f64; 2]> = (0..ring_sides)
                .map(|i| {
                    let deg = normalize_deg(
                        primary_bearing + 22.5 + i as f64 * (360.0 / ring_sides as f64),
                    );
                    polar(center, deg, palisade_r)
                })
                .collect();
            let gate_pos = polar(center, primary_bearing, palisade_r);
            layout.enclosures.push(YardEnclosure {
                id: format!("{id}_lair_palisade"),
                owner_plot_id: format!("{id}_heart"),
                kind: "camp_lair_ring",
                fence_style: "palisade_totem_ring",
                vertices: ring_verts,
                closed: true,
                gate: Some(GateOpening {
                    position: gate_pos,
                    width_m: 3.2,
                    edge_index: ring_sides - 1,
                }),
            });
        }
    }

    // Solve per-plot terraced stepping against the natural terrain sampler (NO macro pancakes).
    let terracing = build_terraced_site_plan(id, center, r, biome, &pad_inputs, height_at);
    for fp in &mut layout.farm_plots {
        if let Some(pad) = terracing.pad(&fp.id) {
            fp.terrace_elevation_m = pad.pad_elevation_m;
            fp.has_retaining_riser = pad.needs_retaining_riser;
        }
    }
    layout.terracing = Some(terracing);

    let (dressing_seed, interior_seed) = seeds(seed, id);
    layout.dressing_seed = dressing_seed;
    layout.interior_seed = interior_seed;

    let proc_scale_tier = match tier {
        SettlementTier::Camp => SettlementScaleTier::CampLair,
        SettlementTier::PostStation => SettlementScaleTier::Hamlet,
        SettlementTier::Village => {
            if r < 68.0 {
                SettlementScaleTier::Hamlet
            } else {
                SettlementScaleTier::Village
            }
        }
        SettlementTier::Town => SettlementScaleTier::MarketTown,
        SettlementTier::Capital => SettlementScaleTier::CapitalDistrict,
    };
    let proc_biome = WorldBiomeGrammar::from_multi_biome(biome);
    layout.scale_spec = Some(build_scale_spec_for_biome(
        id,
        proc_scale_tier,
        proc_biome,
        style_family_for_biome(biome),
        center,
        r,
        &layout,
        primary_bearing,
    ));
    layout
}

/// Canonical architectural style family keyed from biome.
pub const fn style_family_for_biome(biome: MultiBiomeId) -> &'static str {
    match biome {
        MultiBiomeId::CoastalBay => "maritime_timber_stone",
        MultiBiomeId::WhisperingForest => "sylvan_half_timber",
        MultiBiomeId::HighlandSteppe => "steppe_hearth_timber",
        MultiBiomeId::AlpineSnowpeak => "alpine_larch_masonry",
        MultiBiomeId::TerracottaCanyon => "canyon_adobe_terracotta",
        MultiBiomeId::MarshFen => "fenland_stilt_slate",
        MultiBiomeId::WildflowerMeadow => "meadow_rural_half_timber",
        MultiBiomeId::BasaltGorge => "basalt_forge_stone",
    }
}

/// Nearest road/lane horizontal tangent yaw (radians) to `pt` across arterials and lanes.
fn nearest_road_tangent_yaw_rad(
    pt: [f64; 2],
    arterials: &[Lane],
    lanes: &[Lane],
    fallback_deg: f64,
) -> f64 {
    let mut best_d = f64::INFINITY;
    let mut best_tan = [
        fallback_deg.to_radians().cos(),
        fallback_deg.to_radians().sin(),
    ];
    for l in arterials.iter().chain(lanes.iter()) {
        if l.points.len() < 2 {
            continue;
        }
        let (_, d, tan) = project_to_polyline(pt, &l.points);
        if d < best_d {
            best_d = d;
            best_tan = tan;
        }
    }
    best_tan[0].atan2(best_tan[1])
}

/// Constructs a closed 4-corner oriented enclosure polygon from center, half extents, and `yaw_rad`.
fn oriented_rect_bounds(center: [f64; 2], half_extent: [f64; 2], yaw_rad: f64) -> Vec<[f64; 2]> {
    let (s, c) = yaw_rad.sin_cos();
    let right = [c, -s];
    let fwd = [s, c];
    let [hx, hz] = half_extent;
    let pt = |lx: f64, lz: f64| {
        [
            center[0] + lx * right[0] + lz * fwd[0],
            center[1] + lx * right[1] + lz * fwd[1],
        ]
    };
    vec![pt(-hx, -hz), pt(hx, -hz), pt(hx, hz), pt(-hx, hz)]
}

/// Builds the spec-first [`SettlementScaleSpec`] with tangent-aligned [`CompoundParcelSpec`]
/// blocks for any settlement tier (including bounded `CampLair` palisade/totem enclosures).
pub fn build_scale_spec_for_layout(
    id: &str,
    scale_tier: SettlementScaleTier,
    style_family: &'static str,
    center: [f64; 2],
    r: f64,
    layout: &SettlementLayout,
    primary_bearing_deg: f64,
) -> SettlementScaleSpec {
    build_scale_spec_for_biome(
        id,
        scale_tier,
        WorldBiomeGrammar::from_style_family(style_family),
        style_family,
        center,
        r,
        layout,
        primary_bearing_deg,
    )
}

/// Builds a biome-calibrated [`SettlementScaleSpec`] sourcing height/story/road/setback/verge/
/// enclosure/palette parameters directly from [`settlement_district_profile`].
#[allow(clippy::too_many_arguments)]
pub fn build_scale_spec_for_biome(
    id: &str,
    scale_tier: SettlementScaleTier,
    biome: WorldBiomeGrammar,
    style_family: &'static str,
    center: [f64; 2],
    r: f64,
    layout: &SettlementLayout,
    primary_bearing_deg: f64,
) -> SettlementScaleSpec {
    let primary_arch = layout
        .districts
        .first()
        .map_or_else(|| scale_tier.default_archetype(), |d| d.archetype);
    let profile = settlement_district_profile(scale_tier, biome, primary_arch);
    let max_h = profile.max_building_height_m;
    let mut parcels: Vec<CompoundParcelSpec> = Vec::new();

    if scale_tier == SettlementScaleTier::CampLair {
        // Prefer the layout's camp_lair_ring enclosure when already built, otherwise synthesize one.
        if let Some(enc) = layout.enclosures.iter().find(|e| e.kind == "camp_lair_ring") {
            let yaw_rad = nearest_road_tangent_yaw_rad(
                center,
                &layout.arterials,
                &layout.lanes,
                primary_bearing_deg,
            );
            let ring_r = (r * 0.68).clamp(13.5, 22.0);
            parcels.push(CompoundParcelSpec {
                id: enc.id.clone(),
                kind: "camp_lair_ring",
                center,
                half_extent: [ring_r, ring_r],
                yaw_rad,
                enclosure_bounds: enc.vertices.clone(),
                gate_position: enc.gate.as_ref().map(|g| g.position),
                max_structure_height_m: max_h,
            });
        } else {
            let ring_r = (r * 0.68).clamp(13.5, 22.0);
            let yaw_rad = primary_bearing_deg.to_radians();
            let ring_verts: Vec<[f64; 2]> = (0..8)
                .map(|i| polar(center, normalize_deg(primary_bearing_deg + 22.5 + i as f64 * 45.0), ring_r))
                .collect();
            parcels.push(CompoundParcelSpec {
                id: format!("{id}_lair_palisade"),
                kind: "camp_lair_ring",
                center,
                half_extent: [ring_r, ring_r],
                yaw_rad,
                enclosure_bounds: ring_verts,
                gate_position: Some(polar(center, primary_bearing_deg, ring_r)),
                max_structure_height_m: max_h,
            });
        }
    } else if !layout.enclosures.is_empty() {
        for enc in &layout.enclosures {
            if enc.vertices.len() < 3 {
                continue;
            }
            let n = enc.vertices.len() as f64;
            let cx = enc.vertices.iter().map(|v| v[0]).sum::<f64>() / n;
            let cz = enc.vertices.iter().map(|v| v[1]).sum::<f64>() / n;
            let c_pt = [cx, cz];
            let mut max_dx = 2.0_f64;
            let mut max_dz = 2.0_f64;
            for v in &enc.vertices {
                max_dx = max_dx.max((v[0] - cx).abs());
                max_dz = max_dz.max((v[1] - cz).abs());
            }
            let yaw_rad = nearest_road_tangent_yaw_rad(
                c_pt,
                &layout.arterials,
                &layout.lanes,
                primary_bearing_deg,
            );
            parcels.push(CompoundParcelSpec {
                id: enc.id.clone(),
                kind: enc.kind,
                center: c_pt,
                half_extent: [max_dx, max_dz],
                yaw_rad,
                enclosure_bounds: enc.vertices.clone(),
                gate_position: enc.gate.as_ref().map(|g| g.position),
                max_structure_height_m: max_h,
            });
        }
    } else if !layout.blocks.is_empty() {
        for (bi, blk) in layout.blocks.iter().take(6).enumerate() {
            let yaw_rad = nearest_road_tangent_yaw_rad(
                blk.position,
                &layout.arterials,
                &layout.lanes,
                blk.yaw_deg,
            );
            let he = [blk.half_extent[0] + 1.5, blk.half_extent[1] + 1.5];
            let kind = if bi == 0 {
                "market_block"
            } else {
                "residential_compound"
            };
            let bounds = oriented_rect_bounds(blk.position, he, yaw_rad);
            let gate = Some([
                blk.position[0] + yaw_rad.sin() * he[1],
                blk.position[1] + yaw_rad.cos() * he[1],
            ]);
            parcels.push(CompoundParcelSpec {
                id: format!("{id}_compound_{bi}"),
                kind,
                center: blk.position,
                half_extent: he,
                yaw_rad,
                enclosure_bounds: bounds,
                gate_position: gate,
                max_structure_height_m: max_h,
            });
        }
    } else {
        // Capital district compound blocks anchored cleanly along district mid-radii.
        for (di, d) in layout.districts.iter().filter(|d| d.inner_m > 0.0).take(6).enumerate() {
            let mid_deg = 0.5 * (d.start_deg + d.end_deg);
            let mid_r = 0.5 * (d.inner_m + d.outer_m);
            let c_pt = polar(center, mid_deg, mid_r);
            let yaw_rad = nearest_road_tangent_yaw_rad(
                c_pt,
                &layout.arterials,
                &layout.lanes,
                mid_deg + 90.0,
            );
            let he = [14.0, 11.0];
            let kind = match d.archetype {
                DistrictArchetype::Market => "market_block",
                DistrictArchetype::Citadel => "sanctuary_precinct",
                _ => "residential_compound",
            };
            let bounds = oriented_rect_bounds(c_pt, he, yaw_rad);
            let gate = Some([
                c_pt[0] + yaw_rad.sin() * he[1],
                c_pt[1] + yaw_rad.cos() * he[1],
            ]);
            parcels.push(CompoundParcelSpec {
                id: format!("{id}_{}_compound_{di}", d.id),
                kind,
                center: c_pt,
                half_extent: he,
                yaw_rad,
                enclosure_bounds: bounds,
                gate_position: gate,
                max_structure_height_m: max_h,
            });
        }
    }

    SettlementScaleSpec {
        scale_tier,
        biome,
        max_building_height_m: profile.max_building_height_m,
        max_stories: profile.max_stories,
        road_width_m: profile.road_width_m,
        style_family,
        biome_palette_tag: profile.biome_palette_tag,
        enclosure_style: profile.enclosure_style,
        enclosure_height_m: profile.enclosure_height_m,
        front_setback_m: profile.front_setback_m,
        verge_ratio: profile.verge_ratio,
        wall_material_tag: profile.wall_material_tag,
        roof_material_tag: profile.roof_material_tag,
        paving_material_tag: profile.paving_material_tag,
        exclusion_radius_m: profile.exclusion_radius_m,
        compound_parcels: parcels,
    }
}

/// Dedicated spec-first Monster / Bandit `CampLair` ring layout generator:
/// central den & campfire + inward-facing tent/den ring + bounded perimeter
/// palisade/totem ring enclosure strictly capped to `CampLair` scale (`<= 6.5m`).
#[allow(clippy::too_many_arguments)]
pub fn camp_lair_layout<F: Fn(f64, f64) -> f64>(
    seed: u64,
    id: &str,
    center: [f64; 2],
    r: f64,
    biome: MultiBiomeId,
    approach_bearings: &[f64],
    height_at: F,
) -> SettlementLayout {
    procedural_layout_with_sampler(
        seed,
        id,
        SettlementTier::Camp,
        center,
        r.clamp(22.0, 48.0),
        HamletArchetype::ForestClearingHamlet,
        biome,
        approach_bearings,
        height_at,
    )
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

#[cfg(test)]
mod scale_spec_tests {
    use super::*;

    #[test]
    fn scale_tiers_enforce_monotonic_height_story_and_road_budgets() {
        let tiers = SettlementScaleTier::ALL;
        for w in tiers.windows(2) {
            assert!(w[0].max_building_height_m() < w[1].max_building_height_m());
            assert!(w[0].max_stories() <= w[1].max_stories());
            assert!(w[0].road_width_m() < w[1].road_width_m());
        }
        assert!(SettlementScaleTier::CampLair.max_building_height_m() <= 6.5);
        assert!(SettlementScaleTier::Hamlet.max_building_height_m() <= 8.5);
        assert!(SettlementScaleTier::Village.max_building_height_m() <= 10.5);
    }

    #[test]
    fn camp_lair_layout_builds_bounded_palisade_totem_ring_and_central_den() {
        let center = [240.0, -320.0];
        let lair = camp_lair_layout(
            20261221,
            "lair_wolf_hollow",
            center,
            34.0,
            MultiBiomeId::WhisperingForest,
            &[42.0],
            |x, z| 38.0 + 0.04 * (x - center[0]) - 0.03 * (z - center[1]),
        );
        let spec = lair.scale_spec.as_ref().expect("camp lair scale_spec");
        assert_eq!(spec.scale_tier, SettlementScaleTier::CampLair);
        assert!(spec.max_building_height_m <= 6.5);
        assert_eq!(spec.max_stories, 1);
        assert_eq!(spec.compound_parcels.len(), 1);
        let ring = &spec.compound_parcels[0];
        assert_eq!(ring.kind, "camp_lair_ring");
        assert!(ring.enclosure_bounds.len() >= 6);
        assert!(ring.gate_position.is_some());
        assert!(lair.landmarks.iter().any(|l| l.kind == "campfire"));
        assert!(lair
            .enclosures
            .iter()
            .any(|e| e.closed && e.kind == "camp_lair_ring" && e.fence_style == "palisade_totem_ring"));
        assert!(lair.cottages.len() >= 3);
    }

    #[test]
    fn village_and_hamlet_scale_specs_emit_tangent_aligned_compound_parcels() {
        let center = [-680.0, 410.0];
        let village = procedural_layout_with_sampler(
            77,
            "hamlet_caravan_test",
            SettlementTier::Village,
            center,
            82.0,
            HamletArchetype::TimberCrossroads,
            MultiBiomeId::WildflowerMeadow,
            &[25.0],
            |x, _z| 44.0 + 0.05 * (x - center[0]),
        );
        let spec = village.scale_spec.as_ref().expect("village scale_spec");
        assert_eq!(spec.scale_tier, SettlementScaleTier::Village);
        assert!(spec.max_building_height_m <= 10.5);
        assert_eq!(spec.style_family, "meadow_rural_half_timber");
        assert!(!spec.compound_parcels.is_empty());
        for parcel in &spec.compound_parcels {
            assert!(parcel.enclosure_bounds.len() >= 4);
            assert!(parcel.max_structure_height_m <= 10.5);
            // Verify yaw_rad matches nearest lane tangent within 5 degrees
            let expected = nearest_road_tangent_yaw_rad(
                parcel.center,
                &village.arterials,
                &village.lanes,
                25.0,
            );
            let diff_deg = ((parcel.yaw_rad - expected).to_degrees() + 540.0).rem_euclid(360.0) - 180.0;
            assert!(
                diff_deg.abs() <= 5.0,
                "parcel {} yaw error {:.2} deg > 5 deg",
                parcel.id,
                diff_deg.abs()
            );
        }
    }
}
