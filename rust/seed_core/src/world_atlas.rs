//! Authored geography in Godot meters. The chart is shared by the legacy biome
//! query, relief stencils, streamed habitat and map. No tile owns a feature.

use super::{
    mix_region_seed, natural_terrain, rank_biomes, MultiBiomeId, MultiNoiseSample,
    MULTI_BIOME_COUNT,
};
use crate::terrain_blend::smootherstep;
use serde::Deserialize;
use std::sync::OnceLock;

pub const ATLAS_JSON: &str = include_str!("../../../godot/data/world_atlas_v1.json");

#[derive(Debug, Deserialize)]
pub struct WorldAtlas {
    /// Chooses lots, not weather, inhabitants, site revision or encounter RNG.
    pub freeport_survey_seed: u64,
    pub bounds: [f64; 4],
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
    terrain: Option<SiteTerrain>,
}

#[derive(Debug, Deserialize)]
pub struct Route {
    pub id: String,
    pub points: Vec<[f64; 2]>,
    pub width_m: f64,
    pub elevations_m: Vec<f64>,
    pub axis: char,
    #[serde(skip)]
    bounds: Bounds,
}

#[derive(Debug, Deserialize)]
pub struct Belt {
    pub id: String,
    pub width_m: f64,
    pub points: Vec<[f64; 2]>,
    #[serde(deserialize_with = "biome")]
    pub biome_id: MultiBiomeId,
    #[serde(skip)]
    bounds: Bounds,
}

/// Surveyed local X/Z coordinates use the first connected road's tangent.
#[derive(Debug, Deserialize)]
struct SiteTerrain {
    reach_m: f64,
    /// [along, across, radius, signed height offset] in meters.
    landforms: Vec<[f64; 4]>,
    /// [along, across, half length, half width] in meters.
    foundations: Vec<[f64; 4]>,
    #[serde(skip)]
    tangent: [f64; 2],
}

#[derive(Debug, Default)]
struct Bounds {
    min_x: f64,
    min_z: f64,
    max_x: f64,
    max_z: f64,
}

impl Bounds {
    fn from_points(points: &[[f64; 2]]) -> Self {
        let mut bounds = Self {
            min_x: f64::INFINITY,
            min_z: f64::INFINITY,
            max_x: f64::NEG_INFINITY,
            max_z: f64::NEG_INFINITY,
        };
        for &[x, z] in points {
            bounds.min_x = bounds.min_x.min(x);
            bounds.min_z = bounds.min_z.min(z);
            bounds.max_x = bounds.max_x.max(x);
            bounds.max_z = bounds.max_z.max(z);
        }
        bounds
    }

    fn contains(&self, x: f64, z: f64, reach: f64) -> bool {
        x >= self.min_x - reach
            && x <= self.max_x + reach
            && z >= self.min_z - reach
            && z <= self.max_z + reach
    }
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
    DATA.get_or_init(|| {
        let mut atlas: WorldAtlas =
            serde_json::from_str(ATLAS_JSON).expect("invalid bundled world atlas");
        for route in atlas.roads.iter_mut().chain(&mut atlas.rivers) {
            route.bounds = Bounds::from_points(&route.points);
        }
        for belt in &mut atlas.belts {
            belt.bounds = Bounds::from_points(&belt.points);
        }
        for site in &mut atlas.sites {
            if let Some(terrain) = &mut site.terrain {
                let [dx, dz] = atlas
                    .roads
                    .iter()
                    .find_map(|road| {
                        let i = road.points.iter().position(|p| *p == [site.x, site.z])?;
                        let [a, b] = if i == 0 { [0, 1] } else { [i - 1, i] };
                        Some([
                            road.points[b][0] - road.points[a][0],
                            road.points[b][1] - road.points[a][1],
                        ])
                    })
                    .expect("a surveyed site must connect to a road vertex");
                let length = dx.hypot(dz);
                terrain.tangent = [dx / length, dz / length];
            }
        }
        atlas
    })
}

/// Reject the entire feature and then any segment outside its expanded box.
/// The survey is allocation-free inside all five/nine-point normal stencils.
fn distance(x: f64, z: f64, points: &[[f64; 2]], bounds: &Bounds, reach: f64) -> f64 {
    if !bounds.contains(x, z, reach) {
        return f64::INFINITY;
    }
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

impl SiteTerrain {
    fn local_point(&self, dx: f64, dz: f64) -> [f64; 2] {
        let [tx, tz] = self.tangent;
        [tx * dx + tz * dz, tx * dz - tz * dx]
    }

    fn relief(&self, [u, v]: [f64; 2]) -> f64 {
        self.landforms
            .iter()
            .map(|&[x, z, radius, height]| {
                let d2 = (u - x).powi(2) + (v - z).powi(2);
                if d2 >= radius * radius {
                    return 0.0;
                }
                height * (1.0 - smootherstep(0.0, radius, d2.sqrt()))
            })
            .sum()
    }

    fn foundation_distance(&self, [u, v]: [f64; 2]) -> f64 {
        let mut best = f64::INFINITY;
        for &[x, z, half_x, half_z] in &self.foundations {
            let dx = ((u - x).abs() - half_x).max(0.0);
            let dz = ((v - z).abs() - half_z).max(0.0);
            best = best.min(dx * dx + dz * dz);
        }
        best.sqrt()
    }
}

impl Site {
    pub fn has_rolling_terrain(&self) -> bool {
        self.terrain.is_some()
    }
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
    biome_weights: [f64; MULTI_BIOME_COUNT],
    biome_weight: f64,
    belt_wetness: f64,
    belt_weight: f64,
    envelope: f64,
    pad_blend: f64,
    road_corridor_blend: f64,
    river_corridor_blend: f64,
}

impl Influence {
    fn grade(&mut self, target: f64, weight: f64) {
        self.natural *= 1.0 - weight;
        self.offset_m = blend(self.offset_m, target, weight);
    }

    pub fn height(&self, base_m: f64) -> f64 {
        self.natural * base_m + self.offset_m
    }

    /// Regional atlas outer envelope (`0.0` inside Greyharbor core, `1.0` across outer continent).
    #[inline]
    pub fn envelope(&self) -> f64 {
        self.envelope
    }

    /// Smooth `[0.0, 1.0]` settlement pad & building foundation grading blend (`1.0` on pads).
    #[inline]
    pub fn pad_blend(&self) -> f64 {
        self.pad_blend
    }

    /// Smooth `[0.0, 1.0]` surveyed road carriageway & shoulder corridor blend (`1.0` on roadbed).
    #[inline]
    pub fn road_corridor_blend(&self) -> f64 {
        self.road_corridor_blend
    }

    /// Smooth `[0.0, 1.0]` surveyed river channel & bank blend (`1.0` in channel).
    #[inline]
    pub fn river_corridor_blend(&self) -> f64 {
        self.river_corridor_blend
    }

    /// Authored biome belt blend weight in `[0.0, 1.0]`.
    #[inline]
    pub fn belt_weight(&self) -> f64 {
        self.belt_weight
    }

    /// Authored biome belt weights across all [`MULTI_BIOME_COUNT`] biomes.
    #[inline]
    pub fn belt_biome_weights(&self) -> [f64; MULTI_BIOME_COUNT] {
        self.biome_weights
    }

    /// Hard anti-regression settlement/road/river immunity factor:
    /// `(1.0 - pad_blend) * (1.0 - road_corridor_blend) * (1.0 - river_corridor_blend)`.
    /// Strictly `0.0` across every surveyed capital/town pad, building lot, road carriageway,
    /// and river channel; C2-smoothly `1.0` in open wilderness.
    #[inline]
    pub fn relief_immunity_mask(&self) -> f64 {
        ((1.0 - self.pad_blend)
            * (1.0 - self.road_corridor_blend)
            * (1.0 - self.river_corridor_blend))
            .clamp(0.0, 1.0)
    }

    /// Blend `base_m` through atlas grading and add `protected_relief_m` attenuated strictly by
    /// [`Self::relief_immunity_mask`] so mid-scale relief and regional framing spines preserve full
    /// verticality in wilderness belts while remaining strictly zero on pads, roads, and rivers.
    #[inline]
    pub fn height_with_relief(&self, base_m: f64, protected_relief_m: f64) -> f64 {
        self.height(base_m) + protected_relief_m * self.relief_immunity_mask()
    }

    pub fn wetness(&self, base: f64) -> f64 {
        blend(base, self.belt_wetness, self.belt_weight).max(self.channel) * (1.0 - 0.75 * self.dry)
    }

    pub(super) fn apply(&self, s: &mut MultiNoiseSample) {
        if self.natural == 1.0 && self.biome_weight == 0.0 {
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
        if self.biome_weight > 0.0 {
            for (w, authored) in s.biome_weights.iter_mut().zip(self.biome_weights) {
                *w = *w * (1.0 - self.biome_weight) as f32 + authored as f32;
            }
            (_, s.primary_biome, s.secondary_biome, s.secondary_weight) =
                rank_biomes(s.biome_weights);
            s.channels.humidity = blend(
                s.channels.humidity,
                2.0 * self.belt_wetness - 1.0,
                self.belt_weight,
            );
            let alpine_weight = self.biome_weights[MultiBiomeId::AlpineSnowpeak.code() as usize];
            s.channels.temperature = blend(s.channels.temperature, -1.0, alpine_weight);
            s.temperature_c = blend(f64::from(s.temperature_c), -7.0, alpine_weight) as f32;
        }
    }
}

/// Reference elevation, cut/fill attenuation, soil moisture, and vegetation density.
fn biome_profile(id: MultiBiomeId) -> (f64, f64, f64, f64) {
    match id {
        MultiBiomeId::WhisperingForest => (62.0, 0.46, 0.72, 1.48),
        MultiBiomeId::HighlandSteppe => (118.0, 0.58, 0.28, 0.61),
        MultiBiomeId::AlpineSnowpeak => (362.0, 0.68, 0.20, 0.24),
        MultiBiomeId::TerracottaCanyon => (105.0, 0.42, 0.12, 0.32),
        MultiBiomeId::MarshFen => (7.0, 0.92, 0.92, 0.84),
        _ => (16.0, 0.81, 0.48, 0.82),
    }
}

fn apply_belts(f: &mut Influence, chart: &'static WorldAtlas, x: f64, z: f64, envelope: f64) {
    let (mut total, mut complement, mut strongest) = (0.0, 1.0, 0.0);
    let (mut ground_mass, mut elevation, mut moisture, mut scatter) = (0.0, 0.0, 0.0, 0.0);
    for belt in &chart.belts {
        let radius = belt.width_m * 0.5;
        let d = distance(x, z, &belt.points, &belt.bounds, radius);
        if d >= radius {
            continue;
        }
        let w = 1.0 - smootherstep(0.22 * radius, radius, d);
        let share = w * w;
        let (base, strength, wet, density) = biome_profile(belt.biome_id);
        total += share;
        complement *= 1.0 - w;
        ground_mass += share * strength;
        elevation += share * strength * base;
        moisture += share * wet;
        scatter += share * density;
        f.biome_weights[belt.biome_id.code() as usize] += share;
        if w > strongest {
            strongest = w;
            f.belt_id = &belt.id;
        }
    }
    if total == 0.0 {
        return;
    }
    // Partition of unity across ecotones. Only the descriptive belt ID uses a rank.
    let weight = (1.0 - complement) * envelope;
    f.grade(elevation / ground_mass, weight * ground_mass / total);
    f.scatter_scale = blend(f.scatter_scale, scatter / total, weight);
    f.belt_wetness = moisture / total;
    f.belt_weight = weight;
    f.biome_weight = weight;
    for w in &mut f.biome_weights {
        *w *= weight / total;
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
        biome_weights: [0.0; MULTI_BIOME_COUNT],
        biome_weight: 0.0,
        belt_wetness: 0.0,
        belt_weight: 0.0,
        envelope: 0.0,
        pad_blend: 0.0,
        road_corridor_blend: 0.0,
        river_corridor_blend: 0.0,
    };
    let envelope = apron(x, z);
    f.envelope = envelope;
    if envelope == 0.0 {
        return f;
    }
    let chart = atlas();
    apply_belts(&mut f, chart, x, z, envelope);

    let mut local_relief = 0.0_f64;
    let mut foundation = None;
    for site in chart.sites.iter().skip(1) {
        if let Some(terrain) = &site.terrain {
            let (dx, dz) = (x - site.x, z - site.z);
            let d2 = dx * dx + dz * dz;
            if d2 >= terrain.reach_m.powi(2) {
                continue;
            }
            let local = terrain.local_point(dx, dz);
            let w = 1.0 - smootherstep(site.radius_m, terrain.reach_m, d2.sqrt());
            f.grade(site.elevation_m + terrain.relief(local), w);
            f.pad_blend = f.pad_blend.max(w);
            local_relief = local_relief.max(w);
            let pad = 1.0 - smootherstep(0.0, 10.0, terrain.foundation_distance(local));
            if pad > 0.0 {
                foundation = Some((site.elevation_m, pad));
                f.pad_blend = f.pad_blend.max(pad);
            }
        }
    }

    for river in &chart.rivers {
        let radius = river.width_m * 0.5;
        let d = distance(x, z, &river.points, &river.bounds, radius + 140.0);
        if d >= radius + 140.0 {
            continue;
        }
        f.water_m = river.grade(x, z);
        f.channel = 1.0 - smootherstep(radius, radius + 12.0, d);
        let depth = 3.5 * (1.0 - smootherstep(0.40 * radius, radius, d));
        let bank = 4.0 * smootherstep(radius, radius + 17.0, d);
        let river_w = 1.0 - smootherstep(radius + 20.0, radius + 140.0, d);
        f.grade(f.water_m - depth + bank, river_w);
        f.river_corridor_blend = f.river_corridor_blend.max(river_w);
        f.scatter_scale *= 1.0 - f.channel;
        if d <= radius {
            f.river_id = &river.id;
        }
    }

    for road in &chart.roads {
        let radius = road.width_m * 0.5;
        let shoulder = blend(115.0, 32.0, local_relief);
        let d = distance(x, z, &road.points, &road.bounds, radius + shoulder);
        if d >= radius + shoulder {
            continue;
        }
        let weight = envelope * (1.0 - smootherstep(radius, radius + 2.0, d));
        let corridor_w = envelope * (1.0 - smootherstep(radius + 2.0, radius + shoulder, d));
        f.grade(road.grade(x, z), corridor_w);
        f.road_corridor_blend = f.road_corridor_blend.max(corridor_w);
        f.road_weight = f.road_weight.max(weight);
        f.dry = f.dry.max(weight);
        f.scatter_scale *= 1.0 - weight;
        if d <= radius {
            f.road_id = &road.id;
        }
    }

    if let Some((height, pad)) = foundation {
        // A verge still follows its surveyed grade where it meets a building apron.
        f.grade(height, pad * (1.0 - f.road_weight));
        f.scatter_scale *= 1.0 - pad;
    }

    for site in chart.sites.iter().skip(1) {
        let d2 = (x - site.x).powi(2) + (z - site.z).powi(2);
        if d2 >= (site.radius_m + 185.0).powi(2) {
            continue;
        }
        let d = d2.sqrt();
        let w = 1.0 - smootherstep(site.radius_m, site.radius_m + 185.0, d);
        if site.terrain.is_none() {
            f.grade(site.elevation_m, w);
            f.pad_blend = f.pad_blend.max(w);
            f.scatter_scale *= smootherstep(site.radius_m, site.radius_m + 26.0, d);
        }
        f.dry = f.dry.max(w);
        if d <= site.radius_m {
            f.site_id = &site.id;
        }
        for weight in &mut f.biome_weights {
            *weight *= 1.0 - w;
        }
        f.biome_weights[site.biome_id.code() as usize] += w;
        f.biome_weight = blend(f.biome_weight, 1.0, w);
    }
    f
}

/// Radius-aware exclusion for actual tree crowns and rock footprints.
pub(crate) fn occupied(x: f64, z: f64, r: f64) -> bool {
    if apron(x, z) == 0.0 {
        return false;
    }
    let a = atlas();
    a.sites.iter().skip(1).any(|s| {
        let (dx, dz) = (x - s.x, z - s.z);
        if dx * dx + dz * dz > (s.radius_m + r).powi(2) {
            return false;
        }
        if let Some(terrain) = &s.terrain {
            terrain.foundation_distance(terrain.local_point(dx, dz)) <= r
        } else {
            true
        }
    }) || a.roads.iter().chain(&a.rivers).any(|path| {
        let pad = path.width_m * 0.5 + r;
        distance(x, z, &path.points, &path.bounds, pad) <= pad
    })
}

/// Independent 64 m population stream. Never use this discontinuous seed for
/// surface heights: neighboring tiles must agree even at negative coordinates.
pub fn sample(seed: u64, x: f64, z: f64) -> (Influence, MultiNoiseSample, u64) {
    let mut f = influence(x, z);
    let mut s = natural_terrain(seed, x, z);
    f.apply(&mut s);
    crate::relief::orography::apply_continental_relief_to_multi_noise(seed, x, z, &f, &mut s);
    let pilot = &atlas().sites[0];
    if (x - pilot.x).powi(2) + (z - pilot.z).powi(2) <= pilot.radius_m.powi(2) {
        f.site_id = &pilot.id;
    }
    let region_seed = mix_region_seed(seed, (x / 64.0).floor() as i32, (z / 64.0).floor() as i32);
    (f, s, region_seed)
}

// ---------------------------------------------------------------------------
// M2-05 settlement hierarchy survey helpers (additive; no existing symbol changes).
// All coordinates stay in the authored Godot meter chart above: +X east, -Z north.
// ---------------------------------------------------------------------------

/// Site `kind` value of the five fixed capital cities.
pub const SITE_KIND_CAPITAL: &str = "capital";
/// Site `kind` value of the nine anchored towns.
pub const SITE_KIND_TOWN: &str = "town";

/// Orthogonal projection of a world point onto a surveyed route polyline.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct RouteProjection {
    /// Index of the polyline segment carrying the foot point.
    pub segment: usize,
    /// Arc length from the first route vertex to the foot point.
    pub s_m: f64,
    /// Foot point on the centerline.
    pub point: [f64; 2],
    /// Planar distance from the query point to the foot point.
    pub distance_m: f64,
}

impl WorldAtlas {
    /// East-west extent of the chart (`21 km`).
    pub fn width_m(&self) -> f64 {
        self.bounds[2] - self.bounds[0]
    }

    /// North-south extent of the chart (`15 km`).
    pub fn depth_m(&self) -> f64 {
        self.bounds[3] - self.bounds[1]
    }

    /// Charted surface area in square kilometers (`315 km^2`).
    pub fn area_km2(&self) -> f64 {
        self.width_m() * self.depth_m() / 1.0e6
    }

    /// Half-open containment `[min, max)` so adjacent tiles never double count.
    pub fn contains_xz(&self, x: f64, z: f64) -> bool {
        let [min_x, min_z, max_x, max_z] = self.bounds;
        x >= min_x && x < max_x && z >= min_z && z < max_z
    }

    pub fn site(&self, id: &str) -> Option<&Site> {
        self.sites.iter().find(|site| site.id == id)
    }

    pub fn sites_of_kind<'a>(&'a self, kind: &'a str) -> impl Iterator<Item = &'a Site> + 'a {
        self.sites.iter().filter(move |site| site.kind == kind)
    }

    pub fn road(&self, id: &str) -> Option<&Route> {
        self.roads.iter().find(|road| road.id == id)
    }

    pub fn river(&self, id: &str) -> Option<&Route> {
        self.rivers.iter().find(|river| river.id == id)
    }

    /// Nearest surveyed road within `reach_m`, ties broken by declaration order.
    pub fn nearest_road(&self, x: f64, z: f64, reach_m: f64) -> Option<(&Route, f64)> {
        nearest_route(&self.roads, x, z, reach_m)
    }

    /// Nearest surveyed river within `reach_m`, ties broken by declaration order.
    pub fn nearest_river(&self, x: f64, z: f64, reach_m: f64) -> Option<(&Route, f64)> {
        nearest_route(&self.rivers, x, z, reach_m)
    }

    /// Roads that pass exactly through a site's surveyed center vertex.
    pub fn roads_at_site<'a>(&'a self, site: &'a Site) -> impl Iterator<Item = &'a Route> + 'a {
        self.roads
            .iter()
            .filter(move |road| road.vertex_index(site.x, site.z).is_some())
    }
}

fn nearest_route(routes: &[Route], x: f64, z: f64, reach_m: f64) -> Option<(&Route, f64)> {
    let mut best: Option<(&Route, f64)> = None;
    for route in routes {
        let d = route.distance_within(x, z, reach_m);
        if d <= reach_m && best.is_none_or(|(_, b)| d < b) {
            best = Some((route, d));
        }
    }
    best
}

impl Site {
    pub fn is_capital(&self) -> bool {
        self.kind == SITE_KIND_CAPITAL
    }

    pub fn is_town(&self) -> bool {
        self.kind == SITE_KIND_TOWN
    }

    /// Footprint test against the surveyed landmark radius plus `pad_m`.
    pub fn contains_xz(&self, x: f64, z: f64, pad_m: f64) -> bool {
        (x - self.x).powi(2) + (z - self.z).powi(2) <= (self.radius_m + pad_m).powi(2)
    }
}

impl Route {
    /// Total centerline arc length in meters.
    pub fn length_m(&self) -> f64 {
        self.points
            .windows(2)
            .map(|p| (p[1][0] - p[0][0]).hypot(p[1][1] - p[0][1]))
            .sum()
    }

    /// Unbounded planar distance to the centerline.
    pub fn distance_to(&self, x: f64, z: f64) -> f64 {
        distance(x, z, &self.points, &self.bounds, f64::INFINITY)
    }

    /// Planar distance to the centerline, or `INFINITY` beyond `reach_m`.
    pub fn distance_within(&self, x: f64, z: f64, reach_m: f64) -> f64 {
        distance(x, z, &self.points, &self.bounds, reach_m)
    }

    /// Surveyed centerline elevation along the monotone survey axis.
    pub fn surveyed_grade_m(&self, x: f64, z: f64) -> f64 {
        self.grade(x, z)
    }

    /// Index of a polyline vertex exactly matching `(x, z)`.
    pub fn vertex_index(&self, x: f64, z: f64) -> Option<usize> {
        self.points.iter().position(|p| *p == [x, z])
    }

    /// Closest centerline foot point; ties keep the earliest segment.
    pub fn project(&self, x: f64, z: f64) -> RouteProjection {
        let mut best = RouteProjection {
            segment: 0,
            s_m: 0.0,
            point: self.points.first().copied().unwrap_or([x, z]),
            distance_m: f64::INFINITY,
        };
        let mut start_s = 0.0;
        for (i, pair) in self.points.windows(2).enumerate() {
            let [ax, az] = pair[0];
            let [bx, bz] = pair[1];
            let (dx, dz) = (bx - ax, bz - az);
            let len2 = dx * dx + dz * dz;
            let len = len2.sqrt();
            let t = if len2 > 0.0 {
                (((x - ax) * dx + (z - az) * dz) / len2).clamp(0.0, 1.0)
            } else {
                0.0
            };
            let foot = [ax + t * dx, az + t * dz];
            let d = (x - foot[0]).hypot(z - foot[1]);
            if d < best.distance_m {
                best = RouteProjection {
                    segment: i,
                    s_m: start_s + t * len,
                    point: foot,
                    distance_m: d,
                };
            }
            start_s += len;
        }
        if !best.distance_m.is_finite() {
            best.distance_m = (x - best.point[0]).hypot(z - best.point[1]);
        }
        best
    }

    /// Centerline point at arc length `s_m` (clamped to the route ends).
    pub fn point_at(&self, s_m: f64) -> [f64; 2] {
        let mut remaining = s_m.max(0.0);
        for pair in self.points.windows(2) {
            let len = (pair[1][0] - pair[0][0]).hypot(pair[1][1] - pair[0][1]);
            if remaining <= len && len > 0.0 {
                // Snap accumulated float drift onto the surveyed vertex itself.
                if len - remaining <= 1e-9 {
                    return pair[1];
                }
                let t = remaining / len;
                return [
                    blend(pair[0][0], pair[1][0], t),
                    blend(pair[0][1], pair[1][1], t),
                ];
            }
            remaining -= len;
        }
        self.points.last().copied().unwrap_or([0.0, 0.0])
    }

    /// Unit centerline tangent at arc length `s_m`.
    pub fn tangent_at(&self, s_m: f64) -> [f64; 2] {
        let mut remaining = s_m.max(0.0);
        let mut last = [1.0, 0.0];
        for pair in self.points.windows(2) {
            let (dx, dz) = (pair[1][0] - pair[0][0], pair[1][1] - pair[0][1]);
            let len = dx.hypot(dz);
            if len > 0.0 {
                last = [dx / len, dz / len];
                if remaining <= len {
                    return last;
                }
            }
            remaining -= len;
        }
        last
    }

    /// Centerline polyline between two arc lengths, including interior vertices.
    pub fn polyline_between(&self, s_a: f64, s_b: f64) -> Vec<[f64; 2]> {
        let (lo, hi, reversed) = if s_a <= s_b {
            (s_a, s_b, false)
        } else {
            (s_b, s_a, true)
        };
        let mut out = vec![self.point_at(lo)];
        let mut s = 0.0;
        for pair in self.points.windows(2) {
            s += (pair[1][0] - pair[0][0]).hypot(pair[1][1] - pair[0][1]);
            if s > lo && s < hi {
                out.push(pair[1]);
            }
        }
        out.push(self.point_at(hi));
        out.dedup();
        if reversed {
            out.reverse();
        }
        out
    }
}

#[cfg(test)]
mod world_atlas_m2_05_tests {
    use super::*;

    #[test]
    fn m2_05_atlas_chart_is_315_km2_with_five_capitals_and_nine_towns() {
        let chart = atlas();
        assert_eq!(chart.width_m(), 21_000.0);
        assert_eq!(chart.depth_m(), 15_000.0);
        assert!((chart.area_km2() - 315.0).abs() < 1e-9);
        assert_eq!(chart.sites_of_kind(SITE_KIND_CAPITAL).count(), 5);
        assert_eq!(chart.sites_of_kind(SITE_KIND_TOWN).count(), 9);
        for site in &chart.sites {
            assert!(chart.contains_xz(site.x, site.z), "{}", site.id);
            assert!(chart.roads_at_site(site).count() >= 1, "{} off network", site.id);
        }
    }

    #[test]
    fn m2_05_atlas_route_projection_round_trips() {
        let chart = atlas();
        for road in &chart.roads {
            let length = road.length_m();
            assert!(length > 0.0);
            for k in 0..=16 {
                let s = length * f64::from(k) / 16.0;
                let p = road.point_at(s);
                let proj = road.project(p[0], p[1]);
                assert!(proj.distance_m < 1e-6, "{} {s}", road.id);
                assert!((road.point_at(proj.s_m)[0] - p[0]).abs() < 1e-6);
                assert!(road.distance_to(p[0], p[1]) < 1e-6);
                let t = road.tangent_at(s);
                assert!((t[0].hypot(t[1]) - 1.0).abs() < 1e-9);
            }
            let full = road.polyline_between(0.0, length);
            assert_eq!(full.first(), road.points.first());
            assert_eq!(full.last(), road.points.last());
            let back = road.polyline_between(length, 0.0);
            assert_eq!(back.first(), road.points.last());
        }
        let (road, d) = chart.nearest_road(-1660.0, -590.0, 50.0).expect("caravan road");
        assert_eq!(road.id, "west_trade");
        assert!(d < 1e-9);
        assert!(chart.nearest_river(-1660.0, -590.0, 1.0).is_none());
    }

    #[test]
    fn w2_03_influence_relief_immunity_mask_locks_pads_roads_and_rivers_to_zero() {
        let chart = atlas();
        for site in chart.sites.iter().skip(1) {
            let inf = influence(site.x, site.z);
            assert_eq!(inf.pad_blend(), 1.0, "{} pad_blend must be 1.0", site.id);
            assert_eq!(inf.relief_immunity_mask(), 0.0, "{} immunity must be 0.0", site.id);
            assert_eq!(inf.height_with_relief(999.0, 250.0), site.elevation_m);
        }
        for road in &chart.roads {
            let p = road.point_at(road.length_m() * 0.5);
            if p[0].abs() >= 1340.0 || p[1] <= -3820.0 {
                let inf = influence(p[0], p[1]);
                assert_eq!(inf.road_corridor_blend(), 1.0, "{} road blend != 1.0", road.id);
                assert_eq!(inf.relief_immunity_mask(), 0.0, "{} road immunity != 0.0", road.id);
                assert_eq!(inf.height_with_relief(999.0, 250.0), inf.height(999.0));
            }
        }
        for river in &chart.rivers {
            let p = river.point_at(river.length_m() * 0.5);
            let inf = influence(p[0], p[1]);
            assert_eq!(inf.river_corridor_blend(), 1.0, "{} river blend != 1.0", river.id);
            assert_eq!(inf.relief_immunity_mask(), 0.0, "{} river immunity != 0.0", river.id);
            assert_eq!(inf.height_with_relief(999.0, 250.0), inf.height(999.0));
        }
        // Open wilderness inside a belt retains full relief immunity (= 1.0).
        let open = influence(6950.0, -1450.0);
        assert_eq!(open.pad_blend(), 0.0);
        assert_eq!(open.road_corridor_blend(), 0.0);
        assert_eq!(open.river_corridor_blend(), 0.0);
        assert_eq!(open.relief_immunity_mask(), 1.0);
        assert!((open.height_with_relief(20.0, 35.0) - (open.height(20.0) + 35.0)).abs() < 1e-9);
    }
}
