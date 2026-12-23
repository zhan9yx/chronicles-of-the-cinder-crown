//! Authored geography in Godot meters. The chart is shared by the legacy biome
//! query, relief stencils, streamed habitat and map. No tile owns a feature.

use super::{mix_region_seed, natural_terrain, rank_biomes, MultiBiomeId, MultiNoiseSample};
use crate::terrain_blend::smootherstep;
use serde::Deserialize;
use std::sync::OnceLock;

pub const ATLAS_JSON: &str = include_str!("../../../godot/data/world_atlas_v1.json");

#[derive(Debug, Deserialize)]
pub struct WorldAtlas {
    /// Chooses lots, not weather, inhabitants, site revision or encounter RNG.
    pub freeport_survey_seed: u64,
    pub sites: Vec<Site>,
    pub roads: Vec<Route>,
    pub rivers: Vec<Route>,
    pub belts: Vec<Belt>,
}

#[derive(Debug, Deserialize)]
pub struct Site {
    pub id: String,
    pub kind: String,
    pub x: f64,
    pub z: f64,
    pub radius_m: f64,
    pub elevation_m: f64,
    #[serde(deserialize_with = "biome")]
    pub biome_id: MultiBiomeId,
}

#[derive(Debug, Deserialize)]
pub struct Route {
    pub id: String,
    pub points: Vec<[f64; 2]>,
    pub width_m: f64,
    pub elevations_m: Vec<f64>,
    pub axis: char,
}

#[derive(Debug, Deserialize)]
pub struct Belt {
    pub id: String,
    pub width_m: f64,
    pub points: Vec<[f64; 2]>,
    #[serde(deserialize_with = "biome")]
    pub biome_id: MultiBiomeId,
}

fn biome<'de, D: serde::Deserializer<'de>>(d: D) -> Result<MultiBiomeId, D::Error> {
    let name = String::deserialize(d)?;
    MultiBiomeId::ALL
        .into_iter()
        .find(|b| b.id_str() == name)
        .ok_or_else(|| serde::de::Error::custom(format!("unknown atlas biome {name}")))
}

pub fn atlas() -> &'static WorldAtlas {
    static DATA: OnceLock<WorldAtlas> = OnceLock::new();
    DATA.get_or_init(|| serde_json::from_str(ATLAS_JSON).expect("invalid bundled world atlas"))
}

/// Reject segments outside their expanded boxes before projecting. This stays
/// allocation-free inside all five/nine-point normal stencils.
fn distance(x: f64, z: f64, points: &[[f64; 2]], reach: f64) -> f64 {
    let mut best = f64::INFINITY;
    for pair in points.windows(2) {
        let [ax, az] = pair[0];
        let [bx, bz] = pair[1];
        if x < ax.min(bx) - reach
            || x > ax.max(bx) + reach
            || z < az.min(bz) - reach
            || z > az.max(bz) + reach
        {
            continue;
        }
        let (dx, dz) = (bx - ax, bz - az);
        let t = (((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)).clamp(0.0, 1.0);
        best = best.min((x - ax - t * dx).powi(2) + (z - az - t * dz).powi(2));
    }
    best.sqrt()
}

impl Route {
    /// Each profile has a strictly monotone survey axis. Nearest-segment
    /// interpolation would jump on the angle bisector inside every bend.
    fn grade(&self, x: f64, z: f64) -> f64 {
        let axis = usize::from(self.axis == 'z');
        let p = [x, z][axis];
        for (i, pair) in self.points.windows(2).enumerate() {
            let (a, b) = (pair[0][axis], pair[1][axis]);
            let t = (p - a) / (b - a);
            if t <= 1.0 {
                return blend(self.elevations_m[i], self.elevations_m[i + 1], t.max(0.0));
            }
        }
        self.elevations_m[self.elevations_m.len() - 1]
    }
}

#[inline]
fn blend(base: f64, target: f64, weight: f64) -> f64 {
    base * (1.0 - weight) + target * weight
}

/// Fixed, spatially continuous cut/fill transforms. Procedural detail is
/// attenuated at verges and vanishes on landmark pads and surveyed channels.
#[derive(Clone, Copy, Debug)]
pub struct Influence {
    pub site_id: &'static str,
    pub road_id: &'static str,
    pub river_id: &'static str,
    pub belt_id: &'static str,
    pub road_weight: f64,
    pub scatter_scale: f64,
    pub channel: f64,
    pub water_m: f64,
    pub dry: f64,
    natural: f64,
    offset_m: f64,
    biome: Option<MultiBiomeId>,
    biome_weight: f64,
    belt_wetness: f64,
}

impl Influence {
    fn grade(&mut self, target: f64, weight: f64) {
        self.natural *= 1.0 - weight;
        self.offset_m = blend(self.offset_m, target, weight);
    }

    pub fn height(&self, base_m: f64) -> f64 {
        self.natural * base_m + self.offset_m
    }

    pub fn wetness(&self, base: f64) -> f64 {
        blend(base, self.belt_wetness, self.biome_weight).max(self.channel)
            * (1.0 - 0.75 * self.dry)
    }

    pub(super) fn apply(&self, s: &mut MultiNoiseSample) {
        if self.natural == 1.0 && self.biome.is_none() {
            return;
        }
        s.height_m = self.height(f64::from(s.height_m)) as f32;
        s.cliff_factor *= self.natural as f32;
        s.river_factor = (s.river_factor * (1.0 - self.dry as f32)).max(self.channel as f32);
        s.water_surface_y_m = blend(
            f64::from(s.water_surface_y_m) * (1.0 - self.dry),
            self.water_m,
            self.channel,
        ) as f32;
        if let Some(id) = self.biome {
            for w in &mut s.biome_weights {
                *w *= (1.0 - self.biome_weight) as f32;
            }
            s.biome_weights[id.code() as usize] += self.biome_weight as f32;
            (_, s.primary_biome, s.secondary_biome, s.secondary_weight) =
                rank_biomes(s.biome_weights);
            s.channels.humidity = blend(
                s.channels.humidity,
                2.0 * self.belt_wetness - 1.0,
                self.biome_weight,
            );
            if id == MultiBiomeId::AlpineSnowpeak {
                s.channels.temperature = blend(s.channels.temperature, -1.0, self.biome_weight);
                s.temperature_c = blend(f64::from(s.temperature_c), -7.0, self.biome_weight) as f32;
            }
        }
    }
}

/// Protect the harbor, the mill, all six terraces and their northern skyline.
/// Only the *new* roadbeds fade out at the original gate approaches.
fn apron(x: f64, z: f64) -> f64 {
    smootherstep(1100.0, 1340.0, x.abs()).max(smootherstep(3500.0, 3820.0, -z))
}

pub fn influence(x: f64, z: f64) -> Influence {
    let mut f = Influence {
        site_id: "",
        road_id: "",
        river_id: "",
        belt_id: "",
        road_weight: 0.0,
        scatter_scale: 1.0,
        channel: 0.0,
        water_m: 0.0,
        dry: 0.0,
        natural: 1.0,
        offset_m: 0.0,
        biome: None,
        biome_weight: 0.0,
        belt_wetness: 0.0,
    };
    let envelope = apron(x, z);
    if envelope == 0.0 {
        return f;
    }
    let chart = atlas();
    for belt in &chart.belts {
        let radius = belt.width_m * 0.5;
        let d = distance(x, z, &belt.points, radius);
        if d >= radius {
            continue;
        }
        let w = (1.0 - smootherstep(0.22 * radius, radius, d)) * envelope;
        // Target elevation, relief attenuation, soil moisture and vegetation density.
        let (base, strength, wet, density) = match belt.biome_id {
            MultiBiomeId::WhisperingForest => (62.0, 0.46, 0.72, 1.42),
            MultiBiomeId::HighlandSteppe => (118.0, 0.58, 0.28, 0.61),
            MultiBiomeId::AlpineSnowpeak => (362.0, 0.68, 0.20, 0.24),
            MultiBiomeId::TerracottaCanyon => (105.0, 0.42, 0.12, 0.32),
            MultiBiomeId::MarshFen => (7.0, 0.92, 0.92, 0.84),
            _ => (16.0, 0.81, 0.48, 0.66),
        };
        f.grade(base, w * strength);
        f.scatter_scale = blend(f.scatter_scale, density, w);
        if w > f.biome_weight {
            f.biome = Some(belt.biome_id);
            f.biome_weight = w;
            f.belt_id = &belt.id;
            f.belt_wetness = wet;
        }
    }

    for river in &chart.rivers {
        let radius = river.width_m * 0.5;
        let d = distance(x, z, &river.points, radius + 140.0);
        if d >= radius + 140.0 {
            continue;
        }
        f.water_m = river.grade(x, z);
        f.channel = 1.0 - smootherstep(radius, radius + 12.0, d);
        let depth = 3.5 * (1.0 - smootherstep(0.40 * radius, radius, d));
        let bank = 4.0 * smootherstep(radius, radius + 17.0, d);
        f.grade(
            f.water_m - depth + bank,
            1.0 - smootherstep(radius + 20.0, radius + 140.0, d),
        );
        f.scatter_scale *= 1.0 - f.channel;
        if d <= radius {
            f.river_id = &river.id;
        }
    }

    for road in &chart.roads {
        let radius = road.width_m * 0.5;
        let d = distance(x, z, &road.points, radius + 115.0);
        if d >= radius + 115.0 {
            continue;
        }
        let weight = envelope * (1.0 - smootherstep(radius, radius + 2.0, d));
        f.grade(
            road.grade(x, z),
            envelope * (1.0 - smootherstep(radius + 2.0, radius + 115.0, d)),
        );
        f.road_weight = f.road_weight.max(weight);
        f.dry = f.dry.max(weight);
        f.scatter_scale *= 1.0 - weight;
        if d <= radius {
            f.road_id = &road.id;
        }
    }

    for site in chart.sites.iter().skip(1) {
        let d = ((x - site.x).powi(2) + (z - site.z).powi(2)).sqrt();
        if d >= site.radius_m + 185.0 {
            continue;
        }
        let w = 1.0 - smootherstep(site.radius_m, site.radius_m + 185.0, d);
        f.grade(site.elevation_m, w);
        f.dry = f.dry.max(w);
        f.scatter_scale *= smootherstep(site.radius_m, site.radius_m + 26.0, d);
        if d <= site.radius_m {
            f.site_id = &site.id;
        }
        if w >= f.biome_weight {
            f.biome = Some(site.biome_id);
            f.biome_weight = w;
        }
    }
    f
}

/// Radius-aware exclusion for actual tree crowns and rock footprints.
pub(crate) fn occupied(x: f64, z: f64, r: f64) -> bool {
    if apron(x, z) == 0.0 {
        return false;
    }
    let a = atlas();
    a.sites
        .iter()
        .skip(1)
        .any(|s| (x - s.x).powi(2) + (z - s.z).powi(2) <= (s.radius_m + r).powi(2))
        || a.roads.iter().chain(&a.rivers).any(|path| {
            let pad = path.width_m * 0.5 + r;
            distance(x, z, &path.points, pad) <= pad
        })
}

/// Independent 64 m population stream. Never use this discontinuous seed for
/// surface heights: neighboring tiles must agree even at negative coordinates.
pub fn sample(seed: u64, x: f64, z: f64) -> (Influence, MultiNoiseSample, u64) {
    let mut f = influence(x, z);
    let mut s = natural_terrain(seed, x, z);
    f.apply(&mut s);
    let pilot = &atlas().sites[0];
    if (x - pilot.x).powi(2) + (z - pilot.z).powi(2) <= pilot.radius_m.powi(2) {
        f.site_id = &pilot.id;
    }
    let region_seed = mix_region_seed(seed, (x / 64.0).floor() as i32, (z / 64.0).floor() as i32);
    (f, s, region_seed)
}
