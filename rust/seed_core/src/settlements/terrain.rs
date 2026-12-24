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
