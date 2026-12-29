//! Terrain suitability survey on the shared atlas terrain query.
//!
//! Every probe reads [`atlas::sample`], the same continuous height / water / cliff /
//! biome field used by the map, the relief stencils and the habitat stream, so procedural
//! settlements and corridors respect exactly the terrain the player walks on. An optional
//! [`LandformField`] (the world landform plan) adds hard exclusion discs for volcanic
//! calderas, impact craters, karst sinks and hydrothermal vents.

use serde::Serialize;

use crate::world_gen::atlas::{self, WorldAtlas};
use crate::world_gen::landforms::{LandformField, LandformGenerator};
use crate::world_gen::{MultiBiomeId, SEA_LEVEL_M};

/// Directions used for footprint rings (every 45 degrees).
const RING: [[f64; 2]; 8] = [
    [1.0, 0.0],
    [std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2],
    [0.0, 1.0],
    [-std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2],
    [-1.0, 0.0],
    [-std::f64::consts::FRAC_1_SQRT_2, -std::f64::consts::FRAC_1_SQRT_2],
    [0.0, -1.0],
    [std::f64::consts::FRAC_1_SQRT_2, -std::f64::consts::FRAC_1_SQRT_2],
];

/// Distance of the outer water-proximity ring beyond the footprint edge.
pub const WATER_PROXIMITY_M: f64 = 320.0;

/// Canonical generator label for an exclusion supplied by id string.
pub fn exclusion_generator_label(name: &str) -> &'static str {
    use LandformGenerator::*;
    [Impact, Volcanic, Erosion, Karst, Glacial, Coastal, Hydrothermal]
        .into_iter()
        .map(LandformGenerator::id_str)
        .find(|id| *id == name.trim())
        .unwrap_or("external")
}

/// Hard exclusion disc derived from one world landform instance.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct LandformExclusion {
    pub id: String,
    pub generator: &'static str,
    pub center: [f64; 2],
    pub radius_m: f64,
}

/// Terrain facts for one candidate footprint (center + 8 rim + 8 mid-radius samples).
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct TerrainProbe {
    pub x: f64,
    pub z: f64,
    pub footprint_m: f64,
    pub height_m: f64,
    /// Central-difference ground grade at the center (rise over run).
    pub center_grade: f64,
    /// Steepest rim-to-center or mid-to-center grade across the footprint.
    pub footprint_grade: f64,
    /// Highest minus lowest sample across the footprint.
    pub relief_m: f64,
    pub max_cliff: f64,
    /// Any footprint sample lies in open water, a lake or a river channel.
    pub wet: bool,
    /// Any footprint sample lies below sea level in open water.
    pub ocean: bool,
    /// Fresh or salt water within [`WATER_PROXIMITY_M`] of the footprint edge.
    pub near_water: bool,
    /// Salt water (below sea level) within the proximity ring.
    pub coastal: bool,
    pub river_distance_m: f64,
    pub road_distance_m: f64,
    /// Footprint touches a surveyed site landmark pad.
    pub on_site_pad: bool,
    #[serde(serialize_with = "ser_biome")]
    pub biome: MultiBiomeId,
    pub temperature_c: f64,
    pub humidity: f64,
}

fn ser_biome<S: serde::Serializer>(b: &MultiBiomeId, s: S) -> Result<S::Ok, S::Error> {
    s.serialize_str(b.id_str())
}

struct Point {
    height: f64,
    wet: bool,
    ocean: bool,
    cliff: f64,
    site: bool,
}

/// Seeded terrain surveyor shared by placement and corridor routing.
#[derive(Clone, Debug)]
pub struct TerrainSurveyor {
    seed: u64,
    exclusions: Vec<LandformExclusion>,
}

impl TerrainSurveyor {
    pub fn new(seed: u64, landforms: Option<&LandformField>) -> Self {
        let mut exclusions = Vec::new();
        if let Some(field) = landforms {
            for instance in field.instances() {
                let generator = instance.generator();
                let margin = match generator {
                    LandformGenerator::Volcanic => 1.25,
                    LandformGenerator::Impact => 1.20,
                    LandformGenerator::Karst | LandformGenerator::Hydrothermal => 1.10,
                    _ => continue,
                };
                exclusions.push(LandformExclusion {
                    id: instance.id().to_string(),
                    generator: generator.id_str(),
                    center: instance.center_xz_m(),
                    radius_m: instance.diameter_m() * 0.5 * margin + 40.0,
                });
            }
        }
        exclusions.sort_by(|a, b| a.id.cmp(&b.id));
        Self { seed, exclusions }
    }

    /// Add externally supplied exclusion discs (for example Godot-side landform plans).
    /// Non-finite or non-positive discs are ignored; output order stays canonical.
    pub fn with_exclusions(mut self, extra: impl IntoIterator<Item = LandformExclusion>) -> Self {
        self.exclusions.extend(extra.into_iter().filter(|e| {
            e.center[0].is_finite() && e.center[1].is_finite() && e.radius_m.is_finite() && e.radius_m > 0.0
        }));
        self.exclusions.sort_by(|a, b| a.id.cmp(&b.id));
        self.exclusions.dedup_by(|a, b| a.id == b.id);
        self
    }

    pub const fn seed(&self) -> u64 {
        self.seed
    }

    pub fn chart(&self) -> &'static WorldAtlas {
        atlas::atlas()
    }

    pub fn exclusions(&self) -> &[LandformExclusion] {
        &self.exclusions
    }

    /// First landform exclusion disc touched by a footprint, if any.
    pub fn landform_conflict(&self, x: f64, z: f64, r: f64) -> Option<&LandformExclusion> {
        self.exclusions
            .iter()
            .find(|e| (x - e.center[0]).hypot(z - e.center[1]) < e.radius_m + r)
    }

    fn point(&self, x: f64, z: f64) -> Point {
        let (f, s, _) = atlas::sample(self.seed, x, z);
        let height = f64::from(s.height_m);
        let water = f64::from(s.water_surface_y_m);
        let submerged = height < water - 0.05;
        let ocean = submerged && water <= SEA_LEVEL_M + 0.5 || height < SEA_LEVEL_M - 0.5;
        Point {
            height,
            wet: submerged || ocean || s.river_factor > 0.55 || !f.river_id.is_empty(),
            ocean,
            cliff: f64::from(s.cliff_factor),
            site: !f.site_id.is_empty(),
        }
    }

    /// Open water (sea, lake or river channel) at a single point.
    pub fn is_water(&self, x: f64, z: f64) -> bool {
        self.point(x, z).wet
    }

    /// Salt water below the sea datum at a single point.
    pub fn is_ocean(&self, x: f64, z: f64) -> bool {
        self.point(x, z).ocean
    }

    pub fn height_m(&self, x: f64, z: f64) -> f64 {
        self.point(x, z).height
    }

    /// Full footprint survey. Pure function of `(seed, x, z, footprint_m)`.
    pub fn probe(&self, x: f64, z: f64, footprint_m: f64) -> TerrainProbe {
        let r = footprint_m.max(8.0);
        let (_, s, _) = atlas::sample(self.seed, x, z);
        let c = self.point(x, z);
        let (mut lo, mut hi) = (c.height, c.height);
        let (mut wet, mut ocean, mut site) = (c.wet, c.ocean, c.site);
        let mut max_cliff = c.cliff;
        let mut footprint_grade: f64 = 0.0;
        for dir in RING {
            for (frac, run) in [(1.0, r), (0.5, r * 0.5)] {
                let p = self.point(x + dir[0] * r * frac, z + dir[1] * r * frac);
                lo = lo.min(p.height);
                hi = hi.max(p.height);
                wet |= p.wet;
                ocean |= p.ocean;
                site |= p.site;
                max_cliff = max_cliff.max(p.cliff);
                footprint_grade = footprint_grade.max((p.height - c.height).abs() / run);
            }
        }
        let step = 8.0;
        let gx = (self.point(x + step, z).height - self.point(x - step, z).height) / (2.0 * step);
        let gz = (self.point(x, z + step).height - self.point(x, z - step).height) / (2.0 * step);
        let (mut near_water, mut coastal) = (false, false);
        for k in 0..16 {
            let a = f64::from(k) * std::f64::consts::TAU / 16.0;
            let rr = r + WATER_PROXIMITY_M;
            let p = self.point(x + a.cos() * rr, z + a.sin() * rr);
            near_water |= p.wet;
            coastal |= p.ocean;
        }
        let chart = self.chart();
        let river_distance_m = chart
            .nearest_river(x, z, 5_000.0)
            .map_or(f64::INFINITY, |(_, d)| d);
        let road_distance_m = chart
            .nearest_road(x, z, 8_000.0)
            .map_or(f64::INFINITY, |(_, d)| d);
        near_water |= river_distance_m <= r + WATER_PROXIMITY_M;
        TerrainProbe {
            x,
            z,
            footprint_m: r,
            height_m: c.height,
            center_grade: gx.hypot(gz),
            footprint_grade,
            relief_m: hi - lo,
            max_cliff,
            wet,
            ocean,
            near_water,
            coastal,
            river_distance_m,
            road_distance_m,
            on_site_pad: site,
            biome: s.primary_biome,
            temperature_c: f64::from(s.temperature_c),
            humidity: s.channels.humidity,
        }
    }

    /// Sample a straight corridor every `pitch_m`. Every contiguous wet run (river, lake
    /// or sea inlet) is one crossing; runs no longer than [`MAX_BRIDGE_SPAN_M`] are
    /// bridgeable, longer runs are open water and count toward `open_water_samples`.
    pub fn survey_segment(&self, a: [f64; 2], b: [f64; 2], pitch_m: f64) -> SegmentSurvey {
        let len = (b[0] - a[0]).hypot(b[1] - a[1]);
        let n = ((len / pitch_m.max(1.0)).ceil() as usize).max(1);
        let step = len / n as f64;
        let mut out = SegmentSurvey {
            samples: n + 1,
            ..SegmentSurvey::default()
        };
        let mut run = 0_usize;
        let mut prev_h: Option<f64> = None;
        let mut climb = 0.0;
        let close_run = |run: &mut usize, out: &mut SegmentSurvey| {
            if *run > 0 {
                let span = *run as f64 * step;
                out.water_crossings += 1;
                out.max_wet_run_m = out.max_wet_run_m.max(span);
                if span > MAX_BRIDGE_SPAN_M {
                    out.open_water_samples += *run;
                }
            }
            *run = 0;
        };
        for i in 0..=n {
            let t = i as f64 / n as f64;
            let p = self.point(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
            if p.ocean {
                out.ocean_samples += 1;
            }
            if p.wet {
                run += 1;
            } else {
                close_run(&mut run, &mut out);
            }
            if p.cliff > 0.45 {
                out.cliff_samples += 1;
            }
            if let Some(h) = prev_h {
                let rise = (p.height - h).abs();
                climb += rise;
                out.max_grade = out.max_grade.max(rise / step.max(1e-6));
            }
            prev_h = Some(p.height);
        }
        close_run(&mut run, &mut out);
        out.climb_m = climb;
        out
    }
}

/// Longest contiguous wet run a corridor may bridge or causeway.
pub const MAX_BRIDGE_SPAN_M: f64 = 240.0;

/// Straight-corridor terrain summary used for routing cost and bridge flags.
#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize)]
pub struct SegmentSurvey {
    pub samples: usize,
    /// Samples below the sea datum (sea inlets and sea-level lakes).
    pub ocean_samples: usize,
    /// Contiguous wet runs crossed (bridges or causeways).
    pub water_crossings: usize,
    /// Samples inside wet runs longer than [`MAX_BRIDGE_SPAN_M`] (unbridgeable).
    pub open_water_samples: usize,
    pub max_wet_run_m: f64,
    pub cliff_samples: usize,
    pub max_grade: f64,
    pub climb_m: f64,
}

// ---------------------------------------------------------------------------
// Per-plot terraced stepping & natural contour-blending (no macro pancakes).
// ---------------------------------------------------------------------------

/// Maximum single retaining-wall riser height in meters before stepping down.
pub const MAX_SINGLE_RISER_HEIGHT_M: f64 = 2.4;
/// Minimum vertical cut/fill drop on a building or courtyard edge that requires a riser.
pub const MIN_BUILDING_RISER_M: f64 = 0.45;
/// Minimum vertical drop across an outer terraced farm/orchard edge that requires a riser.
pub const MIN_FARM_RISER_M: f64 = 0.35;

/// Semantic role of one individually graded terrace pad inside a settlement.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum TerracePadRole {
    BuildingPad,
    CourtyardGreen,
    MarketGreen,
    FarmTerrace,
    OrchardTerrace,
    RelayPad,
    CampClearing,
}

impl TerracePadRole {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::BuildingPad => "building_pad",
            Self::CourtyardGreen => "courtyard_green",
            Self::MarketGreen => "market_green",
            Self::FarmTerrace => "farm_terrace",
            Self::OrchardTerrace => "orchard_terrace",
            Self::RelayPad => "relay_pad",
            Self::CampClearing => "camp_clearing",
        }
    }

    pub const fn is_agricultural(self) -> bool {
        matches!(self, Self::FarmTerrace | Self::OrchardTerrace)
    }
}

/// Neutral architectural material family for a terrace retaining riser.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum RetainingRiserKind {
    DryStoneWall,
    FieldstoneStep,
    TimberCrib,
    TerracedBank,
}

impl RetainingRiserKind {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::DryStoneWall => "dry_stone_wall",
            Self::FieldstoneStep => "fieldstone_step",
            Self::TimberCrib => "timber_crib",
            Self::TerracedBank => "terraced_bank",
        }
    }
}

/// Input specification for one individually leveled pad (never settlement-wide flattening).
#[derive(Clone, Debug, PartialEq)]
pub struct TerracePadInput {
    pub id: String,
    pub role: TerracePadRole,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
    pub blend_margin_m: f64,
    pub riser_kind: RetainingRiserKind,
}

/// One tight, individually terraced building pad, courtyard green or agricultural step.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct TerracePad {
    pub id: String,
    pub role: TerracePadRole,
    pub center: [f64; 2],
    pub half_extent: [f64; 2],
    pub yaw_deg: f64,
    pub natural_elevation_m: f64,
    pub pad_elevation_m: f64,
    pub blend_margin_m: f64,
    pub cut_depth_m: f64,
    pub fill_height_m: f64,
    pub needs_retaining_riser: bool,
}

impl TerracePad {
    pub fn bounding_radius(&self) -> f64 {
        self.half_extent[0].hypot(self.half_extent[1])
    }

    /// Exact Euclidean signed distance in XZ to the oriented rectangular pad core.
    /// Negative or zero inside the level pad; positive outside.
    pub fn signed_distance_m(&self, x: f64, z: f64) -> f64 {
        let a = self.yaw_deg.to_radians();
        let (ca, sa) = (a.cos(), a.sin());
        let dx = x - self.center[0];
        let dz = z - self.center[1];
        let lx = dx * ca + dz * sa;
        let lz = -dx * sa + dz * ca;
        let qx = lx.abs() - self.half_extent[0];
        let qz = lz.abs() - self.half_extent[1];
        qx.max(0.0).hypot(qz.max(0.0)) + qx.max(qz).min(0.0)
    }

    /// Quintic contour-blending weight in `[0, 1]`. Strictly `1.0` inside the level pad
    /// and strictly `0.0` beyond `blend_margin_m`, leaving surrounding hills untouched.
    pub fn blend_weight(&self, x: f64, z: f64) -> f64 {
        let d = self.signed_distance_m(x, z);
        if d <= 0.0 {
            1.0
        } else if d >= self.blend_margin_m {
            0.0
        } else {
            1.0 - smootherstep(0.0, self.blend_margin_m, d)
        }
    }
}

/// Retaining stone wall, timber crib or stepped earth riser backing a sloped terrace edge.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct RetainingRiser {
    pub id: String,
    pub pad_id: String,
    pub kind: RetainingRiserKind,
    pub start: [f64; 2],
    pub end: [f64; 2],
    pub base_elevation_m: f64,
    pub top_elevation_m: f64,
    pub height_m: f64,
    pub is_downhill: bool,
}

/// Per-plot terraced grading plan for a settlement.
///
/// Replaces giant settlement-wide flat plateaus with tight individual pads that step
/// organically down the macro hillside/valley gradient and blend smoothly into surrounding
/// contours.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct TerracedSitePlan {
    pub settlement_id: String,
    /// Explicitly disables giant settlement-wide plateau bulldozing.
    pub macro_flattening_disabled: bool,
    pub center_elevation_m: f64,
    pub macro_slope_grade: f64,
    pub macro_slope_azimuth_deg: f64,
    pub terrace_step_m: f64,
    pub min_pad_elevation_m: f64,
    pub max_pad_elevation_m: f64,
    pub elevation_span_m: f64,
    pub max_flat_pad_radius_m: f64,
    pub pads: Vec<TerracePad>,
    pub retaining_risers: Vec<RetainingRiser>,
}

impl TerracedSitePlan {
    /// Blend `natural_height_m` at `(x, z)` only where an individual pad or its narrow
    /// contour skirt applies. Everywhere else returns `natural_height_m` verbatim.
    pub fn sample_terraced_elevation(&self, natural_height_m: f64, x: f64, z: f64) -> f64 {
        if !natural_height_m.is_finite() || !x.is_finite() || !z.is_finite() {
            return natural_height_m;
        }
        let mut w_sum = 0.0_f64;
        let mut h_sum = 0.0_f64;
        let mut w_max = 0.0_f64;
        for pad in &self.pads {
            let max_reach = pad.bounding_radius() + pad.blend_margin_m;
            if (x - pad.center[0]).abs() > max_reach || (z - pad.center[1]).abs() > max_reach {
                continue;
            }
            let w = pad.blend_weight(x, z);
            if w > 0.0 {
                w_sum += w;
                h_sum += w * pad.pad_elevation_m;
                if w > w_max {
                    w_max = w;
                }
            }
        }
        if w_max <= 0.0 || w_sum <= 0.0 {
            return natural_height_m;
        }
        let target = h_sum / w_sum;
        natural_height_m + (target - natural_height_m) * w_max
    }

    pub fn pad(&self, id: &str) -> Option<&TerracePad> {
        self.pads.iter().find(|p| p.id == id)
    }
}

#[inline]
fn smootherstep(edge0: f64, edge1: f64, x: f64) -> f64 {
    let span = (edge1 - edge0).max(1e-9);
    let t = ((x - edge0) / span).clamp(0.0, 1.0);
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

/// Select a neutral retaining riser material family suited to biome and pad role.
pub fn riser_kind_for_biome(biome: MultiBiomeId, role: TerracePadRole) -> RetainingRiserKind {
    match biome {
        MultiBiomeId::AlpineSnowpeak | MultiBiomeId::BasaltGorge => RetainingRiserKind::DryStoneWall,
        MultiBiomeId::TerracottaCanyon => {
            if role.is_agricultural() {
                RetainingRiserKind::FieldstoneStep
            } else {
                RetainingRiserKind::DryStoneWall
            }
        }
        MultiBiomeId::WhisperingForest | MultiBiomeId::MarshFen => {
            if role.is_agricultural() {
                RetainingRiserKind::TerracedBank
            } else {
                RetainingRiserKind::TimberCrib
            }
        }
        MultiBiomeId::WildflowerMeadow | MultiBiomeId::HighlandSteppe | MultiBiomeId::CoastalBay => {
            if role.is_agricultural() {
                RetainingRiserKind::TerracedBank
            } else {
                RetainingRiserKind::FieldstoneStep
            }
        }
    }
}

/// Measure macro hillside gradient `(grade, downhill_azimuth_deg)` across a settlement disc.
pub fn sample_macro_gradient<F: Fn(f64, f64) -> f64>(
    center: [f64; 2],
    sample_radius_m: f64,
    height_at: &F,
) -> (f64, f64) {
    let r = sample_radius_m.max(12.0);
    let mut gx = 0.0_f64;
    let mut gz = 0.0_f64;
    let mut weight = 0.0_f64;
    for frac in [0.35_f64, 0.70_f64] {
        let step = (r * frac).max(6.0);
        let hx_p = height_at(center[0] + step, center[1]);
        let hx_m = height_at(center[0] - step, center[1]);
        let hz_p = height_at(center[0], center[1] + step);
        let hz_m = height_at(center[0], center[1] - step);
        gx += (hx_p - hx_m) / (2.0 * step);
        gz += (hz_p - hz_m) / (2.0 * step);
        weight += 1.0;
    }
    gx /= weight;
    gz /= weight;
    let grade = gx.hypot(gz);
    // Downhill direction points along `(-gx, -gz)`.
    let downhill_azimuth_deg = if grade > 1e-6 {
        (-gz).atan2(-gx).to_degrees().rem_euclid(360.0)
    } else {
        0.0
    };
    (grade, downhill_azimuth_deg)
}

/// Build a deterministic per-plot terraced grading plan without macro plateau flattening.
pub fn build_terraced_site_plan<F: Fn(f64, f64) -> f64>(
    settlement_id: &str,
    center: [f64; 2],
    radius_m: f64,
    biome: MultiBiomeId,
    inputs: &[TerracePadInput],
    height_at: F,
) -> TerracedSitePlan {
    let center_elevation_m = height_at(center[0], center[1]);
    let (macro_slope_grade, macro_slope_azimuth_deg) =
        sample_macro_gradient(center, radius_m * 0.75, &height_at);
    let base_step = match biome {
        MultiBiomeId::AlpineSnowpeak | MultiBiomeId::BasaltGorge | MultiBiomeId::TerracottaCanyon => {
            1.15
        }
        _ => 0.75,
    };
    let terrace_step_m = (base_step + macro_slope_grade * 2.5).clamp(0.60, 1.40);

    let mut pads = Vec::with_capacity(inputs.len());
    let mut retaining_risers = Vec::new();
    let mut min_pad = f64::INFINITY;
    let mut max_pad = f64::NEG_INFINITY;
    let mut max_flat_pad_radius_m = 0.0_f64;

    for input in inputs {
        let a = input.yaw_deg.to_radians();
        let u = [a.cos(), a.sin()];
        let v = [-a.sin(), a.cos()];
        let [hx, hz] = input.half_extent;
        let corners = [
            [
                input.center[0] - hx * u[0] - hz * v[0],
                input.center[1] - hx * u[1] - hz * v[1],
            ],
            [
                input.center[0] + hx * u[0] - hz * v[0],
                input.center[1] + hx * u[1] - hz * v[1],
            ],
            [
                input.center[0] + hx * u[0] + hz * v[0],
                input.center[1] + hx * u[1] + hz * v[1],
            ],
            [
                input.center[0] - hx * u[0] + hz * v[0],
                input.center[1] - hx * u[1] + hz * v[1],
            ],
        ];
        let h_center = height_at(input.center[0], input.center[1]);
        let mut h_min = h_center;
        let mut h_max = h_center;
        let mut h_corner_sum = 0.0_f64;
        for c in corners {
            let hc = height_at(c[0], c[1]);
            h_min = h_min.min(hc);
            h_max = h_max.max(hc);
            h_corner_sum += hc;
        }
        let local_mean = 0.55 * h_center + 0.45 * (h_corner_sum * 0.25);
        // Step onto the local terrace contour anchored at center_elevation_m, while staying
        // close to local_mean so plots always preserve the hillside elevation gradient.
        let quantized = center_elevation_m
            + ((local_mean - center_elevation_m) / terrace_step_m).round() * terrace_step_m;
        let pad_elevation_m = quantized.clamp(
            local_mean - 0.50 * terrace_step_m,
            local_mean + 0.50 * terrace_step_m,
        );

        let cut_depth_m = (h_max - pad_elevation_m).max(0.0);
        let fill_height_m = (pad_elevation_m - h_min).max(0.0);
        let threshold = if input.role.is_agricultural() {
            MIN_FARM_RISER_M
        } else {
            MIN_BUILDING_RISER_M
        };

        let edge_normals = [
            [-v[0], -v[1]],
            [u[0], u[1]],
            [v[0], v[1]],
            [-u[0], -u[1]],
        ];
        let mut pad_has_riser = false;
        for edge_idx in 0..4 {
            let p0 = corners[edge_idx];
            let p1 = corners[(edge_idx + 1) % 4];
            let n_out = edge_normals[edge_idx];
            let mid = [0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])];
            let probe_out = [mid[0] + n_out[0] * 1.2, mid[1] + n_out[1] * 1.2];
            let h_out = height_at(probe_out[0], probe_out[1]);
            let drop = pad_elevation_m - h_out;
            if drop.abs() < threshold {
                continue;
            }
            pad_has_riser = true;
            let is_downhill = drop > 0.0;
            let total_h = drop.abs();
            let tiers = ((total_h / MAX_SINGLE_RISER_HEIGHT_M).ceil() as usize).clamp(1, 3);
            let tier_h = total_h / tiers as f64;
            for tier in 0..tiers {
                let shift = tier as f64 * 1.3;
                let s = [p0[0] + n_out[0] * shift, p0[1] + n_out[1] * shift];
                let e = [p1[0] + n_out[0] * shift, p1[1] + n_out[1] * shift];
                let (base_elevation_m, top_elevation_m) = if is_downhill {
                    let top = pad_elevation_m - tier as f64 * tier_h;
                    (top - tier_h, top)
                } else {
                    let base = pad_elevation_m + tier as f64 * tier_h;
                    (base, base + tier_h)
                };
                retaining_risers.push(RetainingRiser {
                    id: format!("{}_riser_{edge_idx}_{tier}", input.id),
                    pad_id: input.id.clone(),
                    kind: input.riser_kind,
                    start: s,
                    end: e,
                    base_elevation_m,
                    top_elevation_m,
                    height_m: tier_h,
                    is_downhill,
                });
            }
        }

        let pad = TerracePad {
            id: input.id.clone(),
            role: input.role,
            center: input.center,
            half_extent: input.half_extent,
            yaw_deg: input.yaw_deg,
            natural_elevation_m: h_center,
            pad_elevation_m,
            blend_margin_m: input.blend_margin_m.clamp(1.0, 5.5),
            cut_depth_m,
            fill_height_m,
            needs_retaining_riser: pad_has_riser,
        };
        min_pad = min_pad.min(pad.pad_elevation_m);
        max_pad = max_pad.max(pad.pad_elevation_m);
        max_flat_pad_radius_m = max_flat_pad_radius_m.max(pad.bounding_radius());
        pads.push(pad);
    }

    if !min_pad.is_finite() {
        min_pad = center_elevation_m;
        max_pad = center_elevation_m;
    }

    TerracedSitePlan {
        settlement_id: settlement_id.to_string(),
        macro_flattening_disabled: true,
        center_elevation_m,
        macro_slope_grade,
        macro_slope_azimuth_deg,
        terrace_step_m,
        min_pad_elevation_m: min_pad,
        max_pad_elevation_m: max_pad,
        elevation_span_m: (max_pad - min_pad).max(0.0),
        max_flat_pad_radius_m,
        pads,
        retaining_risers,
    }
}
