//! Unified Minecraft 1.18+ / Terralith-grade 5-channel Multi-Noise Spline Terrain Engine,
//! 3D stratified cliff / overhang & river-gorge carving, wired `city_grading` + `terrain_blend`
//! seamless capital embankment grading, semantic voxel chunk generation, and deterministic
//! region boundary hooks.

use crate::city_grading::{
    HeightBands, RampSpec, TerrainField, grade, pilot_city_grading_plan,
};
use crate::terrain_blend::{
    BlendBandwidth, GroundMaterial, blend_surface_weights, smootherstep, smoothstep,
};
use crate::voxel_field::{VoxelCell, VoxelField};
use serde::{Deserialize, Serialize};

#[path = "world_atlas.rs"]
pub mod atlas;
pub mod landforms;

/// Canonical water surface elevation in M1 integer voxel coordinates.
pub const WATER_LEVEL_Y: i32 = 4;

/// Canonical open-sea / harbor water datum in continuous world meters.
pub const SEA_LEVEL_M: f64 = 0.0;

/// Default horizontal span (in voxels) of a single simulation region for boundary hooks.
pub const DEFAULT_REGION_SPAN_VOXELS: i32 = 64;

/// Total number of rich multi-noise surface biomes.
pub const MULTI_BIOME_COUNT: usize = 8;

/// Sub-deck clearance under urban capital pads so terrain never pokes above placed decks.
pub const CAPITAL_DECK_CLEARANCE_M: f64 = 0.5;

/// Semantic material IDs aligned with `material.rs` builtin defaults plus terrain surface classes.
pub const MAT_STONE: u16 = 1;
pub const MAT_WATER: u16 = 4;
pub const MAT_GRASS: u16 = 10;
pub const MAT_SAND: u16 = 12;
pub const MAT_ASH_ROCK: u16 = 13;

/// Palette indices used for terrain voxel cells.
pub const PALETTE_STONE: u32 = 1;
pub const PALETTE_WATER: u32 = 4;
pub const PALETTE_GRASS: u32 = 10;
pub const PALETTE_SAND: u32 = 12;
pub const PALETTE_ASH_ROCK: u32 = 13;

/// Backwards-compatible ecological and urban biome categories for M1 integer voxel queries.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum BiomeKind {
    Meadow,
    Forest,
    Highlands,
    Riverbank,
    MegacityTerrace,
    Ashlands,
}

/// 8-biome Multi-Noise surface classification driven by 5-channel splines
/// (`continentalness`, `erosion`, `peaks_and_valleys`, `temperature`, `humidity`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[repr(u8)]
pub enum MultiBiomeId {
    CoastalBay = 0,
    WildflowerMeadow = 1,
    WhisperingForest = 2,
    TerracottaCanyon = 3,
    HighlandSteppe = 4,
    BasaltGorge = 5,
    AlpineSnowpeak = 6,
    MarshFen = 7,
}

impl MultiBiomeId {
    pub const ALL: [MultiBiomeId; MULTI_BIOME_COUNT] = [
        MultiBiomeId::CoastalBay,
        MultiBiomeId::WildflowerMeadow,
        MultiBiomeId::WhisperingForest,
        MultiBiomeId::TerracottaCanyon,
        MultiBiomeId::HighlandSteppe,
        MultiBiomeId::BasaltGorge,
        MultiBiomeId::AlpineSnowpeak,
        MultiBiomeId::MarshFen,
    ];

    #[inline]
    pub const fn code(self) -> u8 {
        self as u8
    }

    #[inline]
    pub const fn from_code(code: u8) -> Self {
        match code {
            0 => MultiBiomeId::CoastalBay,
            1 => MultiBiomeId::WildflowerMeadow,
            2 => MultiBiomeId::WhisperingForest,
            3 => MultiBiomeId::TerracottaCanyon,
            4 => MultiBiomeId::HighlandSteppe,
            5 => MultiBiomeId::BasaltGorge,
            6 => MultiBiomeId::AlpineSnowpeak,
            7 => MultiBiomeId::MarshFen,
            _ => MultiBiomeId::WildflowerMeadow,
        }
    }

    #[inline]
    pub const fn id_str(self) -> &'static str {
        match self {
            MultiBiomeId::CoastalBay => "coastal_bay",
            MultiBiomeId::WildflowerMeadow => "wildflower_meadow",
            MultiBiomeId::WhisperingForest => "whispering_forest",
            MultiBiomeId::TerracottaCanyon => "terracotta_canyon",
            MultiBiomeId::HighlandSteppe => "highland_steppe",
            MultiBiomeId::BasaltGorge => "basalt_gorge",
            MultiBiomeId::AlpineSnowpeak => "alpine_snowpeak",
            MultiBiomeId::MarshFen => "marsh_fen",
        }
    }

    #[inline]
    pub const fn name_cn(self) -> &'static str {
        match self {
            MultiBiomeId::CoastalBay => "海湾海岸",
            MultiBiomeId::WildflowerMeadow => "野花草甸",
            MultiBiomeId::WhisperingForest => "低语密林",
            MultiBiomeId::TerracottaCanyon => "赤陶峡谷",
            MultiBiomeId::HighlandSteppe => "高地草原",
            MultiBiomeId::BasaltGorge => "玄武深谷",
            MultiBiomeId::AlpineSnowpeak => "雪峰高山",
            MultiBiomeId::MarshFen => "沼泽泽地",
        }
    }

    /// Maps into legacy M1 [`BiomeKind`] for backwards-compatible voxel queries.
    #[inline]
    pub const fn to_legacy_biome_kind(self) -> BiomeKind {
        match self {
            MultiBiomeId::CoastalBay | MultiBiomeId::BasaltGorge => BiomeKind::Riverbank,
            MultiBiomeId::WildflowerMeadow | MultiBiomeId::MarshFen => BiomeKind::Meadow,
            MultiBiomeId::WhisperingForest => BiomeKind::Forest,
            MultiBiomeId::HighlandSteppe | MultiBiomeId::AlpineSnowpeak => BiomeKind::Highlands,
            MultiBiomeId::TerracottaCanyon => BiomeKind::Ashlands,
        }
    }
}

/// 5 independent climate and tectonic noise channels in `[-1.0, 1.0]`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct MultiNoiseChannels {
    pub continentalness: f64,
    pub erosion: f64,
    pub weirdness: f64,
    pub peaks_and_valleys: f64,
    pub temperature: f64,
    pub humidity: f64,
}

/// Complete continuous multi-noise terrain evaluation at world `(wx, wz)` in meters.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct MultiNoiseSample {
    pub height_m: f32,
    pub water_surface_y_m: f32,
    pub river_factor: f32,
    pub cliff_factor: f32,
    pub channels: MultiNoiseChannels,
    pub primary_biome: MultiBiomeId,
    pub secondary_biome: MultiBiomeId,
    pub secondary_weight: f32,
    pub biome_weights: [f32; MULTI_BIOME_COUNT],
    pub temperature_c: f32,
}

/// 3D stratified cliff / overhang carving profile evaluated for steep vertical faces.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct OverhangSpec {
    pub has_overhang: bool,
    pub cap_thickness_m: f32,
    pub undercut_top_y: f32,
    pub undercut_bottom_y: f32,
    pub recess_m: f32,
    pub strata_bands: u8,
}

/// Urban capital terrace footprint mask in Godot meters (`-Z` North, `+X` East).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CapitalTerraceMask {
    pub id: String,
    pub min_x: f64,
    pub max_x: f64,
    pub min_z: f64,
    pub max_z: f64,
    pub y: f64,
    pub is_water_basin: bool,
    pub blend_margin_m: f64,
}

impl CapitalTerraceMask {
    /// Minimum Euclidean distance from `(wx, wz)` to this rectangle (`0.0` inside).
    #[inline]
    pub fn distance_to(&self, wx: f64, wz: f64, pad_m: f64) -> f64 {
        let x0 = self.min_x - pad_m;
        let x1 = self.max_x + pad_m;
        let z0 = self.min_z - pad_m;
        let z1 = self.max_z + pad_m;
        let dx = (x0 - wx).max(wx - x1).max(0.0);
        let dz = (z0 - wz).max(wz - z1).max(0.0);
        if dx == 0.0 && dz == 0.0 {
            0.0
        } else {
            (dx * dx + dz * dz).sqrt()
        }
    }

    #[inline]
    pub fn contains(&self, wx: f64, wz: f64, pad_m: f64) -> bool {
        wx >= self.min_x - pad_m
            && wx <= self.max_x + pad_m
            && wz >= self.min_z - pad_m
            && wz <= self.max_z + pad_m
    }
}

/// Live spherical crater / mound edit applied deterministically on top of graded terrain.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct TerrainEditStamp {
    pub x: f64,
    pub z: f64,
    pub radius_m: f64,
    pub delta_y: f64,
}

/// Output of `CapitalGradingField::grade_point`, combining `city_grading::HeightBands`
/// and `terrain_blend::blend_surface_weights`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct GradedTerrainPoint {
    pub height_m: f32,
    pub raw_height_m: f32,
    pub in_capital_bounds: bool,
    pub apron_blend: f32,
    pub terrace_blend: f32,
    pub road_blend: f32,
    pub quay_blend: f32,
    pub cliff_blend: f32,
    pub shore_blend: f32,
    pub dominant_ground: GroundMaterial,
}

/// Batched padded chunk grid produced by [`sample_graded_chunk_grid`].
#[derive(Debug, Clone, PartialEq)]
pub struct GradedChunkGrid {
    pub cells: usize,
    pub padded_stride: usize,
    pub cell_size_m: f32,
    pub heights: Vec<f32>,
    pub biome_ids: Vec<u8>,
    pub padded_heights: Vec<f32>,
    pub padded_raw_heights: Vec<f32>,
    pub padded_biome_ids: Vec<u8>,
    pub padded_secondary_biome_ids: Vec<u8>,
    pub padded_biome_blends: Vec<f32>,
    pub padded_urban_weights: Vec<f32>,
    pub padded_road_weights: Vec<f32>,
    pub padded_quay_weights: Vec<f32>,
    pub padded_erosion: Vec<f32>,
    pub min_height: f32,
    pub max_height: f32,
}

/// Wired city-to-wilds grading field connecting `city_grading::grade` (`HeightBands`,
/// ramps, retaining walls, bandwidths) and `terrain_blend::blend_surface_weights` directly
/// to the multi-noise terrain engine.
#[derive(Debug, Clone)]
pub struct CapitalGradingField {
    masks: Vec<CapitalTerraceMask>,
    height_bands: HeightBands,
    bandwidth: BlendBandwidth,
    use_pilot_bands: bool,
    bounds_min_x: f64,
    bounds_max_x: f64,
    bounds_min_z: f64,
    bounds_max_z: f64,
}

impl Default for CapitalGradingField {
    fn default() -> Self {
        Self::from_pilot_defaults()
    }
}

impl CapitalGradingField {
    /// Construct the canonical Cinder Crown 6-tier Capital grading field,
    /// solved via `city_grading::grade(&pilot_city_grading_plan(), &TerrainField::default())`.
    pub fn from_pilot_defaults() -> Self {
        Self::with_masks(default_pilot_capital_masks(), true)
    }

    /// Construct a grading field with custom capital terrace masks (e.g. from `capital_site_plan.json`
    /// or test fixtures). When `use_pilot_bands` is `true`, also blends the ceremonial spine
    /// ramps and retaining walls from `city_grading::pilot_city_grading_plan()`.
    pub fn with_masks(masks: Vec<CapitalTerraceMask>, use_pilot_bands: bool) -> Self {
        let plan = pilot_city_grading_plan();
        let terrain = TerrainField::default();
        let height_bands = grade(&plan, &terrain)
            .expect("canonical pilot_city_grading_plan must always grade cleanly");
        let bandwidth = BlendBandwidth {
            road_feather_mm: height_bands.bandwidth.road_feather_mm.max(4_000),
            terrace_feather_mm: height_bands.bandwidth.terrace_feather_mm.max(18_000),
            cliff_slope_deg: height_bands.bandwidth.cliff_slope_deg,
            shore_band_mm: height_bands.bandwidth.shore_band_mm.max(2_500),
        };

        let mut min_x = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for m in &masks {
            min_x = min_x.min(m.min_x);
            max_x = max_x.max(m.max_x);
            min_z = min_z.min(m.min_z);
            max_z = max_z.max(m.max_z);
        }
        if !min_x.is_finite() {
            min_x = 0.0;
            max_x = 0.0;
            min_z = 0.0;
            max_z = 0.0;
        }

        Self {
            masks,
            height_bands,
            bandwidth,
            use_pilot_bands,
            bounds_min_x: min_x,
            bounds_max_x: max_x,
            bounds_min_z: min_z,
            bounds_max_z: max_z,
        }
    }

    pub fn masks(&self) -> &[CapitalTerraceMask] {
        &self.masks
    }

    pub fn height_bands(&self) -> &HeightBands {
        &self.height_bands
    }

    pub fn bandwidth(&self) -> &BlendBandwidth {
        &self.bandwidth
    }

    /// Fast spatial reject when a query point is far outside all capital aprons.
    #[inline]
    pub fn is_outside_influence(&self, wx: f64, wz: f64, extra_pad_m: f64) -> bool {
        if self.masks.is_empty() {
            return true;
        }
        let max_apron = 240.0 + extra_pad_m;
        wx < self.bounds_min_x - max_apron
            || wx > self.bounds_max_x + max_apron
            || wz < self.bounds_min_z - max_apron
            || wz > self.bounds_max_z + max_apron
    }

    #[inline]
    pub fn is_inside_any_mask(&self, wx: f64, wz: f64) -> bool {
        if self.is_outside_influence(wx, wz, 0.0) {
            return false;
        }
        for m in &self.masks {
            if m.contains(wx, wz, 0.0) {
                return true;
            }
        }
        false
    }

    /// Seamlessly grade raw multi-noise terrain around the 6-tier Capital masks,
    /// ceremonial ramps (`city_grading::RampSpec`), retaining walls, and coastal harbor slopes,
    /// computing normalized surface material weights via `terrain_blend::blend_surface_weights`.
    pub fn grade_point(
        &self,
        wx: f64,
        wz: f64,
        raw_h: f64,
        raw_slope: f64,
        half_cell_pad_m: f64,
    ) -> GradedTerrainPoint {
        if self.is_outside_influence(wx, wz, half_cell_pad_m) {
            let road = atlas::influence(wx, wz).road_weight as f32;
            let slope_deg = raw_slope.atan().to_degrees();
            let shore_w = if raw_h <= 2.5 && raw_h >= -2.5 {
                (1.0 - smoothstep(0.0, 2.5, raw_h.abs())) as f32
            } else {
                0.0
            };
            let cliff_w = smoothstep(26.0, 38.0, slope_deg) as f32;
            let dom = if road > 0.5 {
                GroundMaterial::StoneCobble
            } else if raw_h < -0.2 {
                GroundMaterial::WetSilt
            } else if shore_w > 0.45 {
                GroundMaterial::ShoreSand
            } else if cliff_w > 0.45 {
                GroundMaterial::CliffRock
            } else {
                GroundMaterial::GrassMeadow
            };
            return GradedTerrainPoint {
                height_m: raw_h as f32,
                raw_height_m: raw_h as f32,
                in_capital_bounds: false,
                apron_blend: 0.0,
                terrace_blend: 0.0,
                road_blend: road,
                quay_blend: 0.0,
                cliff_blend: cliff_w,
                shore_blend: shore_w,
                dominant_ground: dom,
            };
        }

        let mut inside_any = false;
        let mut min_inside_y = f64::INFINITY;
        let mut min_terrace_dist_m = f64::INFINITY;

        // Partition-of-unity smooth embankment accumulators (eliminates Voronoi bisector cliffs)
        let mut sum_wy = 0.0_f64;
        let mut sum_w = 0.0_f64;
        let mut complement = 1.0_f64;

        for m in &self.masks {
            let d = m.distance_to(wx, wz, half_cell_pad_m);
            if d < min_terrace_dist_m {
                min_terrace_dist_m = d;
            }
            if d == 0.0 {
                inside_any = true;
                if m.y < min_inside_y {
                    min_inside_y = m.y;
                }
                continue;
            }

            let edge_y = m.y - CAPITAL_DECK_CLEARANCE_M;
            let dh = (edge_y - raw_h).abs();

            // Adaptive C2 embankment width keeps max apron gradient well below MAX_LOCAL_SLOPE_DEG (26.57 deg)
            let apron_m = if m.is_water_basin {
                (dh * 4.4).max(m.blend_margin_m.max(56.0)).clamp(56.0, 160.0)
            } else {
                (dh * 5.2).max(m.blend_margin_m.max(40.0)).clamp(40.0, 220.0)
            };

            if d < apron_m {
                let u = 1.0 - smootherstep(0.0, apron_m, d);
                // Smooth inverse-distance power weight yields C1 blending between neighboring tiers
                let inv_w = (u * u) / ((d + 0.75) * (d + 0.75));
                sum_wy += inv_w * edge_y;
                sum_w += inv_w;
                complement *= 1.0 - u;
            }
        }

        let (mut graded_h, apron_blend) = if inside_any {
            (min_inside_y - CAPITAL_DECK_CLEARANCE_M, 1.0_f64)
        } else if sum_w > 1e-12 {
            let total_blend = (1.0 - complement).clamp(0.0, 1.0);
            let target_edge_y = sum_wy / sum_w;
            let mut h = raw_h * (1.0 - total_blend) + target_edge_y * total_blend;

            // Subtle terraced earthwork benches along tall embankments (gives stepped masonry feel
            // without introducing steep cliffs)
            let bank_delta = (target_edge_y - raw_h).abs();
            if bank_delta > 14.0 && total_blend > 0.12 && total_blend < 0.88 {
                let terrace_wave =
                    (h * 0.45).sin() * 0.24 * (total_blend * (1.0 - total_blend) * 4.0);
                h += terrace_wave;
            }
            (h, total_blend)
        } else {
            (raw_h, 0.0_f64)
        };

        // Road-grade blending along city_grading::HeightBands.ramps (city +Z == Godot -Z)
        let mut dist_to_road_m = 200.0_f64;
        if self.use_pilot_bands {
            let x_mm = (wx * 1000.0).round() as i64;
            let z_city_mm = (-wz * 1000.0).round() as i64;
            let mut best_ramp_w = 0.0_f64;
            let mut best_ramp_y = graded_h;
            for r in &self.height_bands.ramps {
                let (d_m, ramp_y_m) = sample_ramp_corridor_m(r, x_mm, z_city_mm);
                if d_m < dist_to_road_m {
                    dist_to_road_m = d_m;
                }
                let road_feather = 22.0_f64;
                if d_m < road_feather {
                    let rw = 1.0 - smootherstep(0.0, road_feather, d_m);
                    if rw > best_ramp_w {
                        best_ramp_w = rw;
                        best_ramp_y = ramp_y_m;
                    }
                }
            }
            if best_ramp_w > 0.001 && !inside_any {
                let blended = graded_h * (1.0 - best_ramp_w * 0.65)
                    + (best_ramp_y - 0.35) * (best_ramp_w * 0.65);
                graded_h = blended;
            }

            // Retaining wall masonry shoulder accent near city_grading::RetainingWallSpec
            for w in &self.height_bands.retaining_walls {
                let dw_mm = w.bounds.distance_to_point_mm(x_mm, z_city_mm);
                let dw_m = (dw_mm as f64) * 0.001;
                if dw_m < min_terrace_dist_m {
                    min_terrace_dist_m = dw_m;
                }
            }
        }

        // Never allow any point strictly inside a capital mask to poke above its ceiling
        if inside_any {
            graded_h = graded_h.min(min_inside_y - CAPITAL_DECK_CLEARANCE_M);
        }

        let eff_slope_deg = raw_slope.atan().to_degrees();
        let elev_mm = (graded_h * 1000.0).round() as i64;
        let dist_terrace_mm = (min_terrace_dist_m.min(200.0) * 1000.0).round() as i64;
        let dist_road_mm = (dist_to_road_m.min(200.0) * 1000.0).round() as i64;

        let blend = blend_surface_weights(
            elev_mm,
            eff_slope_deg,
            dist_terrace_mm,
            dist_road_mm,
            self.height_bands.water_datum_mm,
            &self.bandwidth,
        );

        let ashlar_w = blend
            .weights
            .get(&GroundMaterial::AshlarPlaza)
            .copied()
            .unwrap_or(0.0) as f32;
        let cobble_w = blend
            .weights
            .get(&GroundMaterial::StoneCobble)
            .copied()
            .unwrap_or(0.0) as f32;
        let quay_w = blend
            .weights
            .get(&GroundMaterial::HarborQuayStone)
            .copied()
            .unwrap_or(0.0) as f32;
        let cliff_w = blend
            .weights
            .get(&GroundMaterial::CliffRock)
            .copied()
            .unwrap_or(0.0) as f32;
        let shore_w = (blend
            .weights
            .get(&GroundMaterial::ShoreSand)
            .copied()
            .unwrap_or(0.0)
            + blend
                .weights
                .get(&GroundMaterial::WetSilt)
                .copied()
                .unwrap_or(0.0)) as f32;

        GradedTerrainPoint {
            height_m: graded_h as f32,
            raw_height_m: raw_h as f32,
            in_capital_bounds: inside_any,
            apron_blend: apron_blend as f32,
            terrace_blend: ashlar_w,
            road_blend: cobble_w,
            quay_blend: quay_w,
            cliff_blend: cliff_w,
            shore_blend: shore_w,
            dominant_ground: blend.dominant,
        }
    }

    /// Apply live crater/mound edits and stepped micro-voxel quantization while preserving
    /// zero capital deck poke-through and crisp `0.25m` graded capital aprons.
    pub fn apply_edits_and_quantize(
        &self,
        wx: f64,
        wz: f64,
        graded: &GradedTerrainPoint,
        _biome: MultiBiomeId,
        _raw_slope: f64,
        edits: &[TerrainEditStamp],
    ) -> f32 {
        let mut h = f64::from(graded.height_m);

        if !edits.is_empty() {
            for e in edits {
                let r = e.radius_m.max(0.5);
                let dx = wx - e.x;
                let dz = wz - e.z;
                let d2 = dx * dx + dz * dz;
                if d2 < r * r {
                    let falloff = 1.0 - smootherstep(0.0, r, d2.sqrt());
                    h += e.delta_y * falloff;
                }
            }
        }

        if graded.in_capital_bounds {
            // Never exceed mask ceiling; floor to 0.5m steps underneath placed capital decks.
            h = h.min(f64::from(graded.height_m));
            return ((h * 2.0).floor() * 0.5) as f32;
        }

        // Smooth 0.25m micro-terraces along graded capital aprons/roads so step jumps stay minimal,
        // and crisp 0.5m micro-voxel strata across wilderness cliffs & rolling hills.
        let on_graded_apron = graded.apron_blend > 0.02
            || graded.terrace_blend > 0.04
            || graded.road_blend > 0.04
            || graded.quay_blend > 0.04;
        let q_step = if on_graded_apron { 0.25 } else { 0.5 };
        ((h / q_step).round() * q_step) as f32
    }
}

fn sample_ramp_corridor_m(r: &RampSpec, x_mm: i64, z_mm: i64) -> (f64, f64) {
    let ax = r.start_xyz_mm[0] as f64;
    let az = r.start_xyz_mm[2] as f64;
    let bx = r.end_xyz_mm[0] as f64;
    let bz = r.end_xyz_mm[2] as f64;
    let px = x_mm as f64;
    let pz = z_mm as f64;
    let abx = bx - ax;
    let abz = bz - az;
    let len_sq = abx * abx + abz * abz;
    let t = if len_sq > f64::EPSILON {
        (((px - ax) * abx + (pz - az) * abz) / len_sq).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let cx = ax + abx * t;
    let cz = az + abz * t;
    let dist_mm = ((px - cx).powi(2) + (pz - cz).powi(2)).sqrt();
    let half_w_mm = (r.width_mm as f64) * 0.5;
    let outside_m = (dist_mm - half_w_mm).max(0.0) * 0.001;
    let y_m = (r.start_xyz_mm[1] as f64 + (r.end_xyz_mm[1] - r.start_xyz_mm[1]) as f64 * t) * 0.001;
    (outside_m, y_m)
}

/// Built-in canonical 23 urban capital terrace masks matching `godot/data/capital_site_plan.json`
/// (Zones A..F, excluding Zone W wilderness).
pub fn default_pilot_capital_masks() -> Vec<CapitalTerraceMask> {
    let rows: &[(&str, f64, f64, f64, f64, f64, bool, f64)] = &[
        ("seabed_harbor_basin", -900.0, 900.0, -320.0, 60.0, -6.0, true, 64.0),
        ("t0_seawall_apron", -460.0, 460.0, -64.0, 24.0, 0.0, false, 48.0),
        ("t0_west_locks_quay", -660.0, -460.0, -260.0, -40.0, 0.0, false, 48.0),
        ("t0_west_wharf_deck", -460.0, -140.0, -265.0, -64.0, 2.0, false, 40.0),
        ("t0_east_quay_deck", 140.0, 460.0, -265.0, -64.0, 2.0, false, 40.0),
        ("t0_east_bastion_pad", 300.0, 430.0, -92.0, -8.0, 4.0, false, 40.0),
        ("t1_port_market_terrace", -220.0, 780.0, -520.0, -296.0, 12.0, false, 52.0),
        ("t2_hydro_mill_west_bank", -430.0, -336.0, -600.0, -450.0, 34.0, false, 48.0),
        ("t2_hydro_mill_east_terrace", -318.0, -210.0, -600.0, -450.0, 34.0, false, 48.0),
        ("t2_hydro_mill_north_deck", -336.0, -318.0, -600.0, -544.0, 34.0, false, 48.0),
        ("t2_hydro_mill_south_deck", -336.0, -318.0, -496.0, -450.0, 34.0, false, 48.0),
        ("t2_hydro_canal_bed", -336.0, -318.0, -544.0, -496.0, 30.5, true, 48.0),
        ("t2_lower_aqueduct_bank", -620.0, -280.0, -660.0, -600.0, 38.0, false, 52.0),
        ("t2_west_cliff_forge", -700.0, -570.0, -740.0, -640.0, 44.0, false, 56.0),
        ("t2_upper_aqueduct_bank", -610.0, -260.0, -930.0, -830.0, 50.0, false, 56.0),
        ("t2_guild_terrace_west", -210.0, 80.0, -800.0, -520.0, 42.0, false, 56.0),
        ("t2_spine_switchback_deck", 80.0, 480.0, -800.0, -520.0, 44.0, false, 56.0),
        ("t2_east_cove_terrace", 480.0, 780.0, -780.0, -520.0, 40.0, false, 56.0),
        ("t3_inner_rampart_terrace", 60.0, 720.0, -1020.0, -800.0, 78.0, false, 72.0),
        ("t3_merchant_crescent_deck", -220.0, 60.0, -1060.0, -820.0, 86.0, false, 72.0),
        ("t4_acropolis_civic_plaza", 120.0, 470.0, -1220.0, -1030.0, 136.0, false, 96.0),
        ("t5_high_reservoir_deck", 260.0, 440.0, -1360.0, -1220.0, 148.0, false, 110.0),
        ("t5_eastern_keep_bailey", 470.0, 660.0, -1280.0, -1090.0, 152.0, false, 110.0),
    ];
    rows.iter()
        .map(|&(id, min_x, max_x, min_z, max_z, y, is_water_basin, blend_margin_m)| {
            CapitalTerraceMask {
                id: id.to_string(),
                min_x,
                max_x,
                min_z,
                max_z,
                y,
                is_water_basin,
                blend_margin_m,
            }
        })
        .collect()
}

// =============================================================================
// 5-Channel Multi-Noise Splines & Fast Deterministic 2D / 3D Noise
// =============================================================================

#[derive(Debug, Clone, Copy)]
struct SplineNode {
    x: f64,
    y: f64,
    slope: f64,
}

/// Continentalness spline: deep ocean -> coastal shelf -> beach -> plains -> highlands -> alpine peaks.
const CONTINENT_SPLINE: &[SplineNode] = &[
    SplineNode { x: -1.00, y: -26.0, slope: 14.0 },
    SplineNode { x: -0.58, y: -13.0, slope: 28.0 },
    SplineNode { x: -0.24, y: -2.0, slope: 30.0 },
    SplineNode { x: -0.08, y: 4.5, slope: 48.0 },
    SplineNode { x: 0.06, y: 14.0, slope: 82.0 },
    SplineNode { x: 0.24, y: 36.0, slope: 120.0 },
    SplineNode { x: 0.46, y: 80.0, slope: 210.0 },
    SplineNode { x: 0.68, y: 142.0, slope: 240.0 },
    SplineNode { x: 0.88, y: 190.0, slope: 190.0 },
    SplineNode { x: 1.00, y: 214.0, slope: 110.0 },
];

/// Erosion spline: low erosion -> steep craggy cliffs (1.85x), high erosion -> flat basins (0.24x).
const EROSION_SPLINE: &[SplineNode] = &[
    SplineNode { x: -1.00, y: 1.85, slope: -0.45 },
    SplineNode { x: -0.48, y: 1.48, slope: -0.88 },
    SplineNode { x: 0.00, y: 1.00, slope: -0.96 },
    SplineNode { x: 0.45, y: 0.52, slope: -0.78 },
    SplineNode { x: 1.00, y: 0.24, slope: -0.25 },
];

/// Peaks & Valleys spline: pv=-1 carves deep river gorges, pv=+1 pushes sharp ridged mountain crests.
const PV_SPLINE: &[SplineNode] = &[
    SplineNode { x: -1.00, y: -26.0, slope: 20.0 },
    SplineNode { x: -0.76, y: -17.0, slope: 54.0 },
    SplineNode { x: -0.48, y: -4.0, slope: 36.0 },
    SplineNode { x: 0.00, y: 4.0, slope: 16.0 },
    SplineNode { x: 0.52, y: 20.0, slope: 46.0 },
    SplineNode { x: 1.00, y: 44.0, slope: 52.0 },
];

/// Cubic Hermite spline evaluator (matching Minecraft 1.18+ `CubicSpline` C1 smoothness).
#[inline]
fn eval_hermite_spline(nodes: &[SplineNode], x: f64) -> f64 {
    let n = nodes.len();
    if n == 0 {
        return 0.0;
    }
    if x <= nodes[0].x {
        return nodes[0].y;
    }
    if x >= nodes[n - 1].x {
        return nodes[n - 1].y;
    }
    for i in 0..(n - 1) {
        let a = nodes[i];
        let b = nodes[i + 1];
        if x <= b.x {
            let dx = b.x - a.x;
            let t = (x - a.x) / dx;
            let t2 = t * t;
            let t3 = t2 * t;
            let h00 = 2.0 * t3 - 3.0 * t2 + 1.0;
            let h10 = t3 - 2.0 * t2 + t;
            let h01 = -2.0 * t3 + 3.0 * t2;
            let h11 = t3 - t2;
            return h00 * a.y + h10 * dx * a.slope + h01 * b.y + h11 * dx * b.slope;
        }
    }
    nodes[n - 1].y
}

#[inline]
pub fn hash_2d_u32(s_lo: u32, s_hi: u32, gx: i32, gz: i32, salt: u32) -> f64 {
    let mut h = (gx as u32) ^ s_lo.wrapping_add(salt);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= (gz as u32).wrapping_add(s_hi);
    h = (h ^ (h >> 15)).wrapping_mul(0x1656_67b1);
    h ^= salt.wrapping_mul(0x3261_39a5);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= h >> 13;
    f64::from(h & 0x00FF_FFFF) / 16_777_216.0
}

#[inline]
pub fn hash_3d_u32(s_lo: u32, s_hi: u32, gx: i32, gy: i32, gz: i32, salt: u32) -> f64 {
    let mut h = (gx as u32) ^ s_lo.wrapping_add(salt);
    h = (h ^ (h >> 16)).wrapping_mul(0x27d4_eb2d);
    h ^= (gy as u32).wrapping_mul(0x85eb_ca6b);
    h = (h ^ (h >> 15)).wrapping_mul(0x1656_67b1);
    h ^= (gz as u32).wrapping_add(s_hi);
    h = (h ^ (h >> 16)).wrapping_mul(0xc2b2_ae35);
    h ^= salt.wrapping_mul(0x3261_39a5);
    h ^= h >> 13;
    f64::from(h & 0x00FF_FFFF) / 16_777_216.0
}

#[inline]
fn vnoise_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, scale: f64, salt: u32) -> f64 {
    let sx = wx / scale;
    let sz = wz / scale;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i32;
    let gz0 = fz as i32;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let uz = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let v00 = hash_2d_u32(s_lo, s_hi, gx0, gz0, salt);
    let v10 = hash_2d_u32(s_lo, s_hi, gx1, gz0, salt);
    let v01 = hash_2d_u32(s_lo, s_hi, gx0, gz1, salt);
    let v11 = hash_2d_u32(s_lo, s_hi, gx1, gz1, salt);

    let nx0 = v00 + (v10 - v00) * ux;
    let nx1 = v01 + (v11 - v01) * ux;
    nx0 + (nx1 - nx0) * uz
}

#[inline]
fn vnoise_3d(s_lo: u32, s_hi: u32, wx: f64, wy: f64, wz: f64, scale: f64, salt: u32) -> f64 {
    let sx = wx / scale;
    let sy = wy / scale;
    let sz = wz / scale;
    let fx = sx.floor();
    let fy = sy.floor();
    let fz = sz.floor();
    let gx0 = fx as i32;
    let gy0 = fy as i32;
    let gz0 = fz as i32;
    let gx1 = gx0.wrapping_add(1);
    let gy1 = gy0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let ty = sy - fy;
    let tz = sz - fz;
    let ux = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let uy = ty * ty * ty * (ty * (ty * 6.0 - 15.0) + 10.0);
    let uz = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let c000 = hash_3d_u32(s_lo, s_hi, gx0, gy0, gz0, salt);
    let c100 = hash_3d_u32(s_lo, s_hi, gx1, gy0, gz0, salt);
    let c010 = hash_3d_u32(s_lo, s_hi, gx0, gy1, gz0, salt);
    let c110 = hash_3d_u32(s_lo, s_hi, gx1, gy1, gz0, salt);
    let c001 = hash_3d_u32(s_lo, s_hi, gx0, gy0, gz1, salt);
    let c101 = hash_3d_u32(s_lo, s_hi, gx1, gy0, gz1, salt);
    let c011 = hash_3d_u32(s_lo, s_hi, gx0, gy1, gz1, salt);
    let c111 = hash_3d_u32(s_lo, s_hi, gx1, gy1, gz1, salt);

    let x00 = c000 + (c100 - c000) * ux;
    let x10 = c010 + (c110 - c010) * ux;
    let x01 = c001 + (c101 - c001) * ux;
    let x11 = c011 + (c111 - c011) * ux;
    let y0 = x00 + (x10 - x00) * uy;
    let y1 = x01 + (x11 - x01) * uy;
    y0 + (y1 - y0) * uz
}

#[inline]
fn fbm_2d(s_lo: u32, s_hi: u32, wx: f64, wz: f64, base_scale: f64, octaves: u32, salt: u32) -> f64 {
    let mut sum = 0.0_f64;
    let mut amp = 1.0_f64;
    let mut norm = 0.0_f64;
    let mut scale = base_scale;
    for oct in 0..octaves {
        sum += vnoise_2d(s_lo, s_hi, wx, wz, scale, salt + oct * 17) * amp;
        norm += amp;
        amp *= 0.5;
        scale *= 0.5;
    }
    if norm > 0.0 {
        sum / norm
    } else {
        0.5
    }
}

/// Evaluate the unified 5-channel Multi-Noise Spline Terrain Engine at world `(wx, wz)` (meters).
///
/// Single source of truth consumed by `WorldGen`, `SeedWorldGenNode`, `SeedTerrainStreamer`,
/// and all 4 rings of `Horizon` so near chunks (`1m`/`2m`) and far rings (`4m`/`16m`/`48m`)
/// stitch seamlessly from `0m` out to `4500m+`.
pub fn evaluate_multi_noise_terrain(seed: u64, wx: f64, wz: f64) -> MultiNoiseSample {
    let mut sample = natural_terrain(seed, wx, wz);
    let f = atlas::influence(wx, wz);
    f.apply(&mut sample);
    crate::relief::orography::apply_continental_relief_to_multi_noise(seed, wx, wz, &f, &mut sample);
    sample
}

fn natural_terrain(seed: u64, wx: f64, wz: f64) -> MultiNoiseSample {
    let s_lo = (seed & 0xFFFF_FFFF) as u32;
    let s_hi = ((seed >> 32) & 0xFFFF_FFFF) as u32;

    // 1. Domain warp for organic geological curves (eliminates grid-aligned ridges & rivers)
    let warp_x = (fbm_2d(s_lo, s_hi, wx + 137.0, wz - 89.0, 420.0, 2, 101) - 0.5) * 140.0;
    let warp_z = (fbm_2d(s_lo, s_hi, wx - 211.0, wz + 173.0, 420.0, 2, 113) - 0.5) * 140.0;
    let qwx = wx + warp_x;
    let qwz = wz + warp_z;

    // 2. Five core climate & tectonic channels in [-1.0, 1.0]
    let mut c = ((fbm_2d(s_lo, s_hi, qwx, qwz, 1080.0, 4, 11) - 0.5) * 3.1).clamp(-1.0, 1.0);
    let mut e = ((fbm_2d(s_lo, s_hi, qwx * 0.92, qwz * 0.92, 640.0, 3, 29) - 0.5) * 3.1).clamp(-1.0, 1.0);
    let w_raw = ((fbm_2d(s_lo, s_hi, qwx, qwz, 430.0, 4, 47) - 0.5) * 3.2).clamp(-1.0, 1.0);
    let mut pv = (1.0 - (3.0 * w_raw.abs() - 2.0).abs()).clamp(-1.0, 1.0);
    let mut t = ((fbm_2d(s_lo, s_hi, wx, wz, 880.0, 3, 79) - 0.5) * 3.1).clamp(-1.0, 1.0);
    let mut h_hum = ((fbm_2d(s_lo, s_hi, wx, wz, 790.0, 3, 97) - 0.5) * 3.1).clamp(-1.0, 1.0);
    let detail = (fbm_2d(s_lo, s_hi, wx, wz, 42.0, 3, 61) - 0.5) * 2.0;

    // 3. Smooth C2 macro-geography framing Cinder Crown's coastal mountain amphitheater
    //    blended directly into the 5 noise channels BEFORE spline evaluation (zero boxy seams!)

    // 3a. Open Southern Harbor Bay & Sea Horizon (expands southward into +Z)
    let bay_x_span = 1100.0 + (wz.max(-220.0) + 220.0) * 0.95;
    let bay_x_w = 1.0 - smootherstep(bay_x_span * 0.65, bay_x_span * 1.25, wx.abs());
    let bay_z_w = smootherstep(-260.0, 60.0, wz);
    let south_sea_w = bay_x_w * bay_z_w;
    if south_sea_w > 0.001 {
        let target_c = -0.50 - smootherstep(120.0, 1800.0, wz) * 0.28 + (detail * 0.04);
        c = c * (1.0 - south_sea_w * 0.90) + target_c * (south_sea_w * 0.90);
        e = e * (1.0 - south_sea_w * 0.45) + 0.35 * (south_sea_w * 0.45);
        h_hum = (h_hum + south_sea_w * 0.35).clamp(-1.0, 1.0);
    }

    // 3b. Flanking East/West Basalt Coastal Sea-Cliff Headlands framing Harbor Bay
    let flank_west = (1.0 - smootherstep(110.0, 380.0, (wx + 940.0).abs()))
        * (1.0 - smootherstep(110.0, 340.0, (wz + 190.0).abs()));
    let flank_east = (1.0 - smootherstep(110.0, 380.0, (wx - 900.0).abs()))
        * (1.0 - smootherstep(110.0, 340.0, (wz + 210.0).abs()));
    let headland_w = flank_west.max(flank_east);
    if headland_w > 0.001 {
        c = c * (1.0 - headland_w * 0.72) + 0.14 * (headland_w * 0.72);
        e = e * (1.0 - headland_w * 0.75) + (-0.62) * (headland_w * 0.75);
        pv = pv * (1.0 - headland_w * 0.55) + 0.52 * (headland_w * 0.55);
    }

    // 3c. Coastal Amphitheater Mountainside carrying Tiers 0..5 smoothly up to the Northern Cordillera
    let cap_x_env = 1.0 - smootherstep(620.0, 1280.0, (wx - 120.0).abs());
    let cap_z_env = smootherstep(-1680.0, -1240.0, wz) * (1.0 - smootherstep(-260.0, -40.0, wz));
    let amphitheater_w = cap_x_env * cap_z_env;
    if amphitheater_w > 0.001 {
        // Monotonic northward climb matching Tier 0 (z=-200) -> Tier 5 (z=-1300)
        let climb_t = ((-240.0 - wz) / 1080.0).clamp(0.0, 1.0);
        let climb_smooth = climb_t * climb_t * (3.0 - 2.0 * climb_t);
        let target_c = -0.02 + climb_smooth * 0.72;
        let blend_c = amphitheater_w * 0.76;
        c = c * (1.0 - blend_c) + target_c * blend_c;
        e = e * (1.0 - amphitheater_w * 0.35) + 0.12 * (amphitheater_w * 0.35);
    }

    // 3d. Dramatic Northern Alpine Cordillera behind Zone F Citadel (+195m..+265m snow peaks)
    //     extending organically as a distant mountain spine into Ring 2 & Ring 3 horizon!
    let dx_massif = (wx - 340.0) / 720.0;
    let dz_massif = (wz + 1680.0) / 380.0;
    let massif_r = (dx_massif * dx_massif + dz_massif * dz_massif).sqrt();
    let massif_w = 1.0 - smootherstep(0.25, 1.35, massif_r);
    if massif_w > 0.001 {
        let m_c = 0.86 + detail * 0.08;
        c = c.max(c * (1.0 - massif_w * 0.88) + m_c * (massif_w * 0.88));
        e = e * (1.0 - massif_w * 0.65) + (-0.58) * (massif_w * 0.65);
        pv = pv * (1.0 - massif_w * 0.55) + (0.48 + detail * 0.25) * (massif_w * 0.55);
        t = (t - massif_w * 0.55).clamp(-1.0, 1.0);
    }

    // Far northern sweeping alpine horizon spine (z in -2100..-3800) so looking north shows real ranges
    let far_range_z = 1.0 - smootherstep(180.0, 1150.0, (wz + 2750.0 + (wx * 0.0011).sin() * 340.0).abs());
    let far_range_x = 1.0 - smootherstep(1900.0, 4200.0, (wx - 220.0).abs());
    let far_range_w = far_range_z * far_range_x;
    if far_range_w > 0.001 {
        let ridge_c = 0.72 + (pv * 0.22);
        c = c.max(c * (1.0 - far_range_w * 0.65) + ridge_c * (far_range_w * 0.65));
        e = e * (1.0 - far_range_w * 0.45) + (-0.42) * (far_range_w * 0.45);
    }

    // 3e. Gentle Zone W west-gate transition meadow around wilds_camp (-740, -620)
    let dw_x = (wx + 740.0) / 260.0;
    let dw_z = (wz + 620.0) / 240.0;
    let wilds_gate_w = 1.0 - smootherstep(0.32, 1.20, (dw_x * dw_x + dw_z * dw_z).sqrt());
    if wilds_gate_w > 0.001 {
        c = c * (1.0 - wilds_gate_w * 0.62) + 0.22 * (wilds_gate_w * 0.62);
        e = e * (1.0 - wilds_gate_w * 0.50) + 0.28 * (wilds_gate_w * 0.50);
        t = t * (1.0 - wilds_gate_w * 0.45) + 0.05 * (wilds_gate_w * 0.45);
        h_hum = h_hum * (1.0 - wilds_gate_w * 0.45) + 0.08 * (wilds_gate_w * 0.45);
    }

    // 3f. West-NW Capital River Gorge corridor (continuous carved valley draining into Harbor Bay)
    let gorge_active_z = (1.0 - smootherstep(-310.0, -160.0, wz))
        * smootherstep(-1560.0, -1240.0, wz);
    let gorge_center_x = -327.0 + (wz + 520.0) * 0.35 + (wz * 0.0082).sin() * 42.0;
    let dist_cap_gorge = (wx - gorge_center_x).abs();
    let cap_gorge_channel = (1.0 - smootherstep(18.0, 56.0, dist_cap_gorge)) * gorge_active_z;
    let cap_gorge_wall = (smootherstep(34.0, 74.0, dist_cap_gorge)
        * (1.0 - smootherstep(86.0, 178.0, dist_cap_gorge)))
        * gorge_active_z;

    if cap_gorge_channel > 0.001 {
        pv = pv * (1.0 - cap_gorge_channel * 0.92) + (-0.98) * (cap_gorge_channel * 0.92);
        e = e * (1.0 - cap_gorge_channel * 0.50) + (-0.35) * (cap_gorge_channel * 0.50);
        h_hum = (h_hum + cap_gorge_channel * 0.40).clamp(-1.0, 1.0);
    }
    if cap_gorge_wall > 0.001 {
        e = e * (1.0 - cap_gorge_wall * 0.65) + (-0.68) * (cap_gorge_wall * 0.65);
    }

    // 4. Evaluate 5-channel Multi-Noise Splines
    let land_w = smootherstep(-0.24, -0.02, c);
    let base_cont_h = eval_hermite_spline(CONTINENT_SPLINE, c);
    let erosion_amp = eval_hermite_spline(EROSION_SPLINE, e);
    let pv_delta = eval_hermite_spline(PV_SPLINE, pv);

    // Coastal sea-cliff steepening where continentalness crosses coast with low erosion
    let coast_band = smootherstep(-0.26, -0.10, c) * (1.0 - smootherstep(-0.04, 0.14, c));
    let sea_cliff_boost = coast_band * (1.0 - smootherstep(-0.55, 0.05, e)) * 14.0;

    let mut height = base_cont_h
        + pv_delta * erosion_amp * (0.35 + 0.65 * land_w)
        + detail * (1.8 + 2.8 * erosion_amp)
        + sea_cliff_boost;

    // 5. Continuous River-Gorge Carving (both Capital NW gorge AND infinite pv-valley rivers)
    let wild_river_t = (1.0 - smootherstep(-0.96, -0.66, pv)) * land_w;
    let river_factor = cap_gorge_channel.max(wild_river_t * (1.0 - south_sea_w));

    // Continuous water-level riverbed elevation
    let mut water_surface_y = SEA_LEVEL_M;
    if cap_gorge_wall > 0.001 {
        height += cap_gorge_wall * (14.0 + (1.0 - e) * 6.0);
    }
    if river_factor > 0.001 {
        let river_water_target = if cap_gorge_channel >= wild_river_t {
            let t_up = ((-220.0 - wz) / 1150.0).clamp(0.0, 1.0);
            0.5 + t_up * 44.0
        } else {
            // Smooth valley-floor water gradient tied to continental shelf height
            ((base_cont_h - 4.0) * 0.34).clamp(0.25, 36.0)
        };
        water_surface_y = river_water_target;
        let bed_target = river_water_target - (1.8 + 2.4 * river_factor);
        let carve_w = smootherstep(0.0, 0.85, river_factor) * 0.88;
        height = height * (1.0 - carve_w) + bed_target * carve_w;
    }

    // Effective temperature drops smoothly with altitude (lapse rate)
    let altitude_cooling = ((height - 35.0).max(0.0) * 0.0048).min(1.15);
    let t_eff = (t - altitude_cooling).clamp(-1.0, 1.0);
    let h_eff = (h_hum + river_factor * 0.35 + (1.0 - land_w) * 0.25).clamp(-1.0, 1.0);

    // 6. Smooth 8-Biome Multi-Noise Blending
    let (biome_weights, primary_biome, secondary_biome, secondary_weight) =
        classify_multi_biomes(c, e, pv, t_eff, h_eff, height, river_factor, south_sea_w, headland_w, cap_gorge_wall);

    // 7. Smooth Biome-Weighted Sculpting (zero discontinuity across biome boundaries!)
    let w_terracotta = f64::from(biome_weights[MultiBiomeId::TerracottaCanyon.code() as usize]);
    if w_terracotta > 0.01 {
        // Stratified sandstone canyon mesas & horizontal bench ledges
        let strata_bench = (height * 0.34).sin() * 0.85 - (height * 0.17).cos() * 0.40;
        height += strata_bench * w_terracotta;
    }

    let w_marsh = f64::from(biome_weights[MultiBiomeId::MarshFen.code() as usize]);
    if w_marsh > 0.01 {
        // Broad eroded marsh fen terraces hovering near water table
        let fen_target = 3.2 + (detail * 1.4);
        height = height * (1.0 - w_marsh * 0.48) + fen_target * (w_marsh * 0.48);
    }

    let w_coast = f64::from(biome_weights[MultiBiomeId::CoastalBay.code() as usize]);
    if w_coast > 0.05 && height > -2.0 && height < 5.0 && e > -0.10 && headland_w < 0.25 {
        // Soft sandy beach coves where coastal erosion is moderate/high
        let beach_w = w_coast * smootherstep(-0.10, 0.35, e) * 0.38;
        height = height * (1.0 - beach_w) + 1.4 * beach_w;
    }

    // Cliff factor (used for stratified rock exposure & 3D overhang carving)
    let cliff_factor = ((1.0 - smootherstep(-0.65, 0.25, e)) * 0.55
        + cap_gorge_wall * 0.60
        + headland_w * 0.55
        + (pv.max(0.0)) * 0.35)
        .clamp(0.0, 1.0) as f32;

    let temp_c = (17.5 + t_eff * 15.0).clamp(-14.0, 38.0) as f32;

    MultiNoiseSample {
        height_m: height as f32,
        water_surface_y_m: water_surface_y as f32,
        river_factor: river_factor as f32,
        cliff_factor,
        channels: MultiNoiseChannels {
            continentalness: c,
            erosion: e,
            weirdness: w_raw,
            peaks_and_valleys: pv,
            temperature: t_eff,
            humidity: h_eff,
        },
        primary_biome,
        secondary_biome,
        secondary_weight,
        biome_weights,
        temperature_c: temp_c,
    }
}

#[allow(clippy::too_many_arguments)]
fn classify_multi_biomes(
    c: f64,
    e: f64,
    pv: f64,
    t: f64,
    h_hum: f64,
    height_m: f64,
    river_factor: f64,
    south_sea_w: f64,
    headland_w: f64,
    cap_gorge_wall: f64,
) -> ([f32; MULTI_BIOME_COUNT], MultiBiomeId, MultiBiomeId, f32) {
    let mut scores = [0.0_f64; MULTI_BIOME_COUNT];

    // 0: Coastal Bay (ocean, sandy bay coves, basalt sea-cliffs)
    let coast_c = 1.0 - smootherstep(-0.22, 0.04, c);
    let coast_h = 1.0 - smootherstep(-1.0, 5.5, height_m);
    scores[0] = (coast_c * 2.4 + coast_h * 1.4 + south_sea_w * 2.2 + headland_w * 1.9)
        * (1.0 - smootherstep(120.0, 155.0, height_m));

    // 1: Wildflower Meadow (temperate rolling plains & pastoral valleys)
    let meadow_t = 1.0 - smootherstep(0.18, 0.62, (t - 0.02).abs());
    let meadow_h = 1.0 - smootherstep(0.15, 0.58, (h_hum + 0.04).abs());
    let meadow_alt = smootherstep(1.5, 8.0, height_m) * (1.0 - smootherstep(48.0, 78.0, height_m));
    scores[1] = 0.45 + meadow_t * meadow_h * meadow_alt * 2.1;

    // 2: Whispering Forest (temperate-cool, humid woodland hills)
    let forest_hum = smootherstep(-0.02, 0.48, h_hum);
    let forest_t = 1.0 - smootherstep(0.28, 0.72, (t + 0.08).abs());
    let forest_alt = smootherstep(3.0, 14.0, height_m) * (1.0 - smootherstep(82.0, 125.0, height_m));
    let forest_not_marsh = 1.0 - smootherstep(0.28, 0.62, e) * (1.0 - smootherstep(14.0, 26.0, height_m));
    scores[2] = forest_hum * forest_t * forest_alt * (0.45 + 0.55 * forest_not_marsh) * 2.35;

    // 3: Terracotta Canyon (warm, arid stratified mesas & canyons)
    let canyon_t = smootherstep(0.08, 0.48, t);
    let canyon_dry = 1.0 - smootherstep(-0.42, 0.08, h_hum);
    let canyon_alt = smootherstep(5.0, 18.0, height_m) * (1.0 - smootherstep(112.0, 148.0, height_m));
    scores[3] = canyon_t * canyon_dry * canyon_alt * 2.65;

    // 4: Highland Steppe (elevated windy plateaus & ridges)
    let steppe_alt = smootherstep(46.0, 74.0, height_m) * (1.0 - smootherstep(132.0, 162.0, height_m));
    let steppe_dry = 0.55 + 0.45 * (1.0 - smootherstep(-0.10, 0.45, h_hum));
    scores[4] = steppe_alt * steppe_dry * 2.40;

    // 5: Basalt Gorge (carved river canyons & steep dark volcanic gorges)
    let gorge_pv = (1.0 - smootherstep(-0.85, -0.45, pv)) * (1.0 - smootherstep(-0.35, 0.25, e));
    let gorge_land = smootherstep(-0.16, 0.02, c);
    scores[5] = (river_factor * 2.55 + cap_gorge_wall * 1.85 + gorge_pv * 1.45) * gorge_land;

    // 6: Alpine Snowpeak (towering frost & snow-capped peaks)
    let alpine_alt = smootherstep(126.0, 158.0, height_m);
    let alpine_cold = smootherstep(88.0, 132.0, height_m) * (1.0 - smootherstep(-0.55, -0.10, t));
    scores[6] = alpine_alt * 3.1 + alpine_cold * 1.9;

    // 7: Marsh Fen (heavily eroded flat humid lowland basins)
    let marsh_e = smootherstep(0.18, 0.58, e);
    let marsh_hum = smootherstep(0.12, 0.52, h_hum);
    let marsh_alt = smootherstep(-0.5, 4.0, height_m) * (1.0 - smootherstep(18.0, 36.0, height_m));
    scores[7] = marsh_e * marsh_hum * marsh_alt * 2.90;

    // Temperature-scaled softmax for crisp regions with smooth multi-biome boundary transitions
    let mut max_s = f64::NEG_INFINITY;
    for &s in &scores {
        if s > max_s {
            max_s = s;
        }
    }
    let sharpness = 5.5_f64;
    let mut exp_sum = 0.0_f64;
    let mut exps = [0.0_f64; MULTI_BIOME_COUNT];
    for i in 0..MULTI_BIOME_COUNT {
        let v = ((scores[i] - max_s) * sharpness).exp();
        exps[i] = v;
        exp_sum += v;
    }

    let inv = if exp_sum > 1e-12 { 1.0 / exp_sum } else { 1.0 };
    let mut weights = [0.0_f32; MULTI_BIOME_COUNT];
    for i in 0..MULTI_BIOME_COUNT {
        weights[i] = (exps[i] * inv) as f32;
    }
    rank_biomes(weights)
}

fn rank_biomes(
    weights: [f32; MULTI_BIOME_COUNT],
) -> ([f32; MULTI_BIOME_COUNT], MultiBiomeId, MultiBiomeId, f32) {
    let mut best_i = 1_usize;
    let mut best_w = -1.0_f32;
    let mut second_i = 1_usize;
    let mut second_w = -1.0_f32;

    for (i, &w) in weights.iter().enumerate() {
        if w > best_w {
            second_w = best_w;
            second_i = best_i;
            best_w = w;
            best_i = i;
        } else if w > second_w {
            second_w = w;
            second_i = i;
        }
    }

    let secondary_weight = if best_w + second_w > 1e-6 {
        (second_w / (best_w + second_w)).clamp(0.0, 0.5)
    } else {
        0.0
    };

    (
        weights,
        MultiBiomeId::from_code(best_i as u8),
        MultiBiomeId::from_code(second_i as u8),
        secondary_weight,
    )
}

/// Evaluate 3D stratified cliff / overhang rock density at `(wx, wy, wz)`.
///
/// Positive values represent solid terrain/bedrock; negative values represent air or carved
/// cliff undercuts / overhang pockets beneath projecting caprock ledges.
pub fn sample_density_3d(
    seed: u64,
    wx: f64,
    wy: f64,
    wz: f64,
    surface_y: f64,
    erosion: f64,
    biome: MultiBiomeId,
) -> f64 {
    let s_lo = (seed & 0xFFFF_FFFF) as u32;
    let s_hi = ((seed >> 32) & 0xFFFF_FFFF) as u32;

    let base_sdf = surface_y - wy;
    let depth_below_top = surface_y - wy;
    if depth_below_top <= 0.6 || depth_below_top >= 26.0 {
        return base_sdf;
    }

    let biome_strength = match biome {
        MultiBiomeId::TerracottaCanyon => 1.25,
        MultiBiomeId::BasaltGorge => 1.15,
        MultiBiomeId::CoastalBay => 1.05,
        MultiBiomeId::AlpineSnowpeak => 0.95,
        MultiBiomeId::HighlandSteppe => 0.70,
        _ => 0.35,
    };
    let crag_w = (1.0 - smootherstep(-0.55, 0.45, erosion)) * biome_strength;
    if crag_w < 0.15 {
        return base_sdf;
    }

    // Stratified horizontal bedding planes modulated by 3D rock noise
    let n3 = vnoise_3d(s_lo, s_hi, wx, wy * 1.45, wz, 18.0, 211) * 2.0 - 1.0;
    let strata_wave = (wy * 0.85 + n3 * 1.6).sin();
    let pocket = (vnoise_3d(s_lo, s_hi, wx, wy * 0.9, wz, 11.0, 227) - 0.52).max(0.0);

    // Undercut strongest 1.2m..6.5m below caprock lip
    let vertical_band = smootherstep(0.8, 2.0, depth_below_top)
        * (1.0 - smootherstep(6.0, 12.0, depth_below_top));
    let carve = (pocket * 5.2 + (-strata_wave).max(0.0) * 1.15) * vertical_band * crag_w;
    base_sdf - carve
}

/// Evaluate a deterministic 3D cliff overhang & rock-strata profile for a steep riser column
/// from `y_hi` down to `y_lo`.
pub fn sample_overhang_spec(
    seed: u64,
    wx: f64,
    wz: f64,
    y_hi: f32,
    y_lo: f32,
    erosion: f64,
    biome: MultiBiomeId,
) -> OverhangSpec {
    let drop = y_hi - y_lo;
    let strata_bands = ((drop / 2.2).ceil() as u8).clamp(1, 6);
    if drop < 2.4 {
        return OverhangSpec {
            has_overhang: false,
            cap_thickness_m: drop.min(0.75),
            undercut_top_y: y_hi,
            undercut_bottom_y: y_lo,
            recess_m: 0.0,
            strata_bands,
        };
    }

    let s_lo = (seed & 0xFFFF_FFFF) as u32;
    let s_hi = ((seed >> 32) & 0xFFFF_FFFF) as u32;

    let cap_thickness = (0.75 + (vnoise_2d(s_lo, s_hi, wx, wz, 14.0, 241) as f32) * 0.65).min(drop * 0.35);
    let mid_y = f64::from(y_hi - cap_thickness - (drop - cap_thickness) * 0.45);
    let d3 = sample_density_3d(seed, wx, mid_y, wz, f64::from(y_hi), erosion, biome);
    let raw_recess = (f64::from(y_hi) - mid_y - d3).max(0.0);

    let biome_allows = matches!(
        biome,
        MultiBiomeId::TerracottaCanyon
            | MultiBiomeId::BasaltGorge
            | MultiBiomeId::CoastalBay
            | MultiBiomeId::AlpineSnowpeak
            | MultiBiomeId::HighlandSteppe
    );

    if biome_allows && raw_recess >= 0.42 {
        let recess_m = ((raw_recess - 0.25) * 0.55).clamp(0.28, 0.88) as f32;
        let undercut_top = y_hi - cap_thickness;
        let undercut_height = ((drop - cap_thickness) * 0.62).clamp(0.85, 4.5);
        let undercut_bottom = (undercut_top - undercut_height).max(y_lo + 0.25);
        if undercut_top > undercut_bottom + 0.35 {
            return OverhangSpec {
                has_overhang: true,
                cap_thickness_m: cap_thickness,
                undercut_top_y: undercut_top,
                undercut_bottom_y: undercut_bottom,
                recess_m,
                strata_bands,
            };
        }
    }

    OverhangSpec {
        has_overhang: false,
        cap_thickness_m: cap_thickness,
        undercut_top_y: y_hi - cap_thickness,
        undercut_bottom_y: y_lo,
        recess_m: 0.0,
        strata_bands,
    }
}

/// Fast batched graded chunk sampler supporting both `1.0m` near chunks (`cells = 32`)
/// and `2.0m` mid chunks (`cells = 16`).
pub fn sample_graded_chunk_grid(
    seed: u64,
    grading: &CapitalGradingField,
    cx: i32,
    cz: i32,
    cells: i32,
    cell_size_m: f32,
    edits: &[TerrainEditStamp],
) -> GradedChunkGrid {
    let safe_cells = cells.clamp(1, 128) as usize;
    let safe_cell_size = if cell_size_m.is_finite() && cell_size_m > 0.05 {
        cell_size_m
    } else {
        2.0
    };
    let stride = safe_cells + 2;
    let total_padded = stride * stride;
    let chunk_span_m = (safe_cells as f64) * f64::from(safe_cell_size);
    let base_x = f64::from(cx) * chunk_span_m;
    let base_z = f64::from(cz) * chunk_span_m;
    let step_m = f64::from(safe_cell_size);
    let half_cell = step_m * 0.5;

    let mut raw_samples = Vec::with_capacity(total_padded);
    let mut padded_raw_heights = Vec::with_capacity(total_padded);
    let mut padded_biome_ids = Vec::with_capacity(total_padded);
    let mut padded_secondary_biome_ids = Vec::with_capacity(total_padded);
    let mut padded_biome_blends = Vec::with_capacity(total_padded);
    let mut padded_erosion = Vec::with_capacity(total_padded);

    for pz in 0..stride {
        let lz = pz as i32 - 1;
        let wz = base_z + (f64::from(lz) + 0.5) * step_m;
        for px in 0..stride {
            let lx = px as i32 - 1;
            let wx = base_x + (f64::from(lx) + 0.5) * step_m;
            let s = evaluate_multi_noise_terrain(seed, wx, wz);
            padded_raw_heights.push(s.height_m);
            padded_biome_ids.push(s.primary_biome.code());
            padded_secondary_biome_ids.push(s.secondary_biome.code());
            padded_biome_blends.push(s.secondary_weight);
            padded_erosion.push(s.channels.erosion as f32);
            raw_samples.push((wx, wz, s));
        }
    }

    let mut padded_heights = Vec::with_capacity(total_padded);
    let mut padded_urban_weights = Vec::with_capacity(total_padded);
    let mut padded_road_weights = Vec::with_capacity(total_padded);
    let mut padded_quay_weights = Vec::with_capacity(total_padded);
    let mut heights = Vec::with_capacity(safe_cells * safe_cells);
    let mut biome_ids = Vec::with_capacity(safe_cells * safe_cells);

    let mut min_h = f32::INFINITY;
    let mut max_h = f32::NEG_INFINITY;

    for pz in 0..stride {
        let lz = pz as i32 - 1;
        for px in 0..stride {
            let lx = px as i32 - 1;
            let idx = pz * stride + px;
            let (wx, wz, s) = raw_samples[idx];

            let raw_slope = if px > 0 && px + 1 < stride && pz > 0 && pz + 1 < stride {
                let gx = f64::from(padded_raw_heights[idx + 1] - padded_raw_heights[idx - 1])
                    / (2.0 * step_m);
                let gz = f64::from(
                    padded_raw_heights[idx + stride] - padded_raw_heights[idx - stride],
                ) / (2.0 * step_m);
                (gx * gx + gz * gz).sqrt()
            } else {
                0.0
            };

            let graded = grading.grade_point(wx, wz, f64::from(s.height_m), raw_slope, half_cell);
            let final_h = grading.apply_edits_and_quantize(
                wx,
                wz,
                &graded,
                s.primary_biome,
                raw_slope,
                edits,
            );

            padded_heights.push(final_h);
            padded_urban_weights.push(graded.terrace_blend);
            padded_road_weights.push(graded.road_blend);
            padded_quay_weights.push(graded.quay_blend);

            if lx >= 0 && lx < safe_cells as i32 && lz >= 0 && lz < safe_cells as i32 {
                heights.push(final_h);
                biome_ids.push(s.primary_biome.code());
                if final_h < min_h {
                    min_h = final_h;
                }
                if final_h > max_h {
                    max_h = final_h;
                }
            }
        }
    }

    GradedChunkGrid {
        cells: safe_cells,
        padded_stride: stride,
        cell_size_m: safe_cell_size,
        heights,
        biome_ids,
        padded_heights,
        padded_raw_heights,
        padded_biome_ids,
        padded_secondary_biome_ids,
        padded_biome_blends,
        padded_urban_weights,
        padded_road_weights,
        padded_quay_weights,
        padded_erosion,
        min_height: if min_h.is_finite() { min_h } else { 0.0 },
        max_height: if max_h.is_finite() { max_h } else { 0.0 },
    }
}

// =============================================================================
// Canonical RegionCoord, RegionBoundaryHook & Backwards-Compatible WorldGen
// =============================================================================

/// Canonical 2D region grid coordinate derived from world voxel coordinates.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct RegionCoord {
    pub rx: i32,
    pub rz: i32,
}

impl RegionCoord {
    /// Construct a new region coordinate `(rx, rz)`.
    pub const fn new(rx: i32, rz: i32) -> Self {
        Self { rx, rz }
    }

    /// Canonical deterministic string identifier for this region coordinate.
    pub fn canonical_id(self) -> String {
        format!("region_{}_{}", self.rx, self.rz)
    }
}

/// Deterministic region boundary descriptor used to anchor cross-region scheduling
/// and entity migration handoffs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionBoundaryHook {
    pub region_id: String,
    pub coord: RegionCoord,
    pub neighbor_ids: Vec<String>,
    pub region_seed: u64,
    pub anchor_height_y: i32,
    pub anchor_biome: BiomeKind,
    pub boundary_revision: u64,
}

/// Deterministic procedural world generator unifying the 5-channel Multi-Noise Spline
/// Terrain Engine with the legacy M1 stepped megacity terrace reserve and region hooks.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldGen {
    pub world_seed: u64,
    pub city_center: [i32; 2],
    pub city_radius_voxels: i32,
}

impl Default for WorldGen {
    fn default() -> Self {
        Self::new(0x5EED_C0DE_0001, [0, 0], 48)
    }
}

impl WorldGen {
    /// Construct a deterministic world generator anchored around `city_center`.
    pub fn new(world_seed: u64, city_center: [i32; 2], city_radius_voxels: i32) -> Self {
        Self {
            world_seed,
            city_center,
            city_radius_voxels: city_radius_voxels.max(8),
        }
    }

    /// Evaluate the unified 5-channel Multi-Noise Spline Terrain Engine at continuous
    /// world coordinates `(wx, wz)` in meters.
    #[inline]
    pub fn sample_multi_noise(&self, wx: f64, wz: f64) -> MultiNoiseSample {
        evaluate_multi_noise_terrain(self.world_seed, wx, wz)
    }

    /// Sample continuous elevation in meters from the unified multi-noise engine.
    #[inline]
    pub fn sample_continuous_height_m(&self, wx: f64, wz: f64) -> f32 {
        evaluate_multi_noise_terrain(self.world_seed, wx, wz).height_m
    }

    /// Sample continuous elevation graded against a [`CapitalGradingField`].
    #[inline]
    pub fn sample_graded_point(
        &self,
        wx: f64,
        wz: f64,
        grading: &CapitalGradingField,
    ) -> (MultiNoiseSample, GradedTerrainPoint) {
        let sample = evaluate_multi_noise_terrain(self.world_seed, wx, wz);
        let h_e = evaluate_multi_noise_terrain(self.world_seed, wx + 2.0, wz).height_m;
        let h_w = evaluate_multi_noise_terrain(self.world_seed, wx - 2.0, wz).height_m;
        let h_s = evaluate_multi_noise_terrain(self.world_seed, wx, wz + 2.0).height_m;
        let h_n = evaluate_multi_noise_terrain(self.world_seed, wx, wz - 2.0).height_m;
        let gx = f64::from(h_e - h_w) * 0.25;
        let gz = f64::from(h_s - h_n) * 0.25;
        let slope = (gx * gx + gz * gz).sqrt();
        let graded = grading.grade_point(wx, wz, f64::from(sample.height_m), slope, 0.5);
        (sample, graded)
    }

    /// Deterministically sample terrain surface height (in M1 voxel Y units) at world `(wx, wz)`.
    ///
    /// Preserves the M1 stepped megacity terrace reserve (`dist <= city_radius_voxels`,
    /// y = 16, 12, 8, 5, north-south canal + east-west stone bridge) while sampling the
    /// unified 5-channel Multi-Noise Spline engine outside the city reserve.
    pub fn sample_height(&self, wx: i32, wz: i32) -> i32 {
        let dx = i64::from(wx) - i64::from(self.city_center[0]);
        let dz = i64::from(wz) - i64::from(self.city_center[1]);
        let dist = ((dx * dx + dz * dz) as f64).sqrt();
        let radius = f64::from(self.city_radius_voxels.max(8));

        if dist <= radius {
            let ratio = dist / radius;
            let terrace_height = if ratio < 0.25 {
                16
            } else if ratio < 0.50 {
                12
            } else if ratio < 0.75 {
                8
            } else {
                5
            };

            // North-south canal through the city reserve, bridged along the east-west axis (|dz| <= 2).
            let in_canal_channel = dx.abs() <= 2;
            let on_cross_canal_bridge = dz.abs() <= 2;
            if in_canal_channel && !on_cross_canal_bridge {
                return 2;
            }
            return terrace_height;
        }

        // Wilderness elevation sourced from the unified 5-channel Multi-Noise Spline engine.
        let sample = evaluate_multi_noise_terrain(
            self.world_seed,
            f64::from(wx) * 4.0,
            f64::from(wz) * 4.0,
        );
        let base_wild = ((f64::from(sample.height_m) * 0.14) + 8.0).clamp(2.0, 32.0);

        // Smooth C2 blend band outside the city wall so cliffs do not form abruptly.
        let blend_width = 16.0_f64;
        let wild_height = if dist < radius + blend_width {
            let smooth = smootherstep(radius, radius + blend_width, dist);
            (5.0 * (1.0 - smooth) + base_wild * smooth).round() as i32
        } else {
            base_wild.round() as i32
        };

        if sample.river_factor > 0.55 {
            wild_height.min(WATER_LEVEL_Y - 2).max(1)
        } else {
            wild_height.max(1)
        }
    }

    /// Deterministically classify the legacy M1 [`BiomeKind`] at world coordinates `(wx, wz)`.
    pub fn sample_biome(&self, wx: i32, wz: i32) -> BiomeKind {
        let dx = i64::from(wx) - i64::from(self.city_center[0]);
        let dz = i64::from(wz) - i64::from(self.city_center[1]);
        let dist = ((dx * dx + dz * dz) as f64).sqrt();
        let radius = f64::from(self.city_radius_voxels.max(8));

        if dist <= radius {
            return BiomeKind::MegacityTerrace;
        }

        let sample = evaluate_multi_noise_terrain(
            self.world_seed,
            f64::from(wx) * 4.0,
            f64::from(wz) * 4.0,
        );
        if sample.river_factor > 0.35 {
            return BiomeKind::Riverbank;
        }
        sample.primary_biome.to_legacy_biome_kind()
    }

    /// Generate a deterministic semantic voxel chunk covering `[cx * chunk_size .. (cx + 1) * chunk_size)`
    /// along X and `[cz * chunk_size .. (cz + 1) * chunk_size)` along Z, populating stratified stone
    /// bedrock, biome-appropriate surface materials, and canal/river water.
    pub fn generate_chunk_voxels(
        &self,
        cx: i32,
        cz: i32,
        chunk_size: i32,
        voxel_size_meters: f32,
    ) -> VoxelField {
        let size = chunk_size.max(1);
        let mut field = VoxelField::new(voxel_size_meters);
        let base_x = cx.saturating_mul(size);
        let base_z = cz.saturating_mul(size);

        for lx in 0..size {
            let wx = base_x.saturating_add(lx);
            for lz in 0..size {
                let wz = base_z.saturating_add(lz);
                let surface_y = self.sample_height(wx, wz).max(0);
                let biome = self.sample_biome(wx, wz);

                let (surface_palette, surface_mat) = match biome {
                    BiomeKind::Meadow | BiomeKind::Forest => (PALETTE_GRASS, MAT_GRASS),
                    BiomeKind::Riverbank => (PALETTE_SAND, MAT_SAND),
                    BiomeKind::Highlands | BiomeKind::MegacityTerrace => {
                        (PALETTE_STONE, MAT_STONE)
                    }
                    BiomeKind::Ashlands => (PALETTE_ASH_ROCK, MAT_ASH_ROCK),
                };

                for y in 0..=surface_y {
                    let cell = if y == surface_y {
                        VoxelCell::solid(surface_palette, surface_mat)
                    } else {
                        VoxelCell::solid(PALETTE_STONE, MAT_STONE)
                    };
                    field.set_voxel(wx, y, wz, cell);
                }

                // Fill submerged canal and riverbed cells with semantic water voxels.
                if surface_y < WATER_LEVEL_Y {
                    for wy in (surface_y + 1)..=WATER_LEVEL_Y {
                        field.set_voxel(wx, wy, wz, VoxelCell::solid(PALETTE_WATER, MAT_WATER));
                    }
                }
            }
        }

        field
    }

    /// Map a world voxel coordinate `(wx, wz)` to its containing [`RegionCoord`]
    /// for a given `region_span` (clamped to at least 1).
    pub fn region_coord_for_voxel(&self, wx: i32, wz: i32, region_span: i32) -> RegionCoord {
        let span = region_span.max(1);
        RegionCoord::new(wx.div_euclid(span), wz.div_euclid(span))
    }

    /// Return `true` when `(wx, wz)` lies on the outer 1-voxel perimeter of its region cell.
    pub fn is_on_region_boundary(&self, wx: i32, wz: i32, region_span: i32) -> bool {
        let span = region_span.max(1);
        let lx = wx.rem_euclid(span);
        let lz = wz.rem_euclid(span);
        lx == 0 || lx == span - 1 || lz == 0 || lz == span - 1
    }

    /// Deterministically derive a [`RegionBoundaryHook`] for region `(rx, rz)`,
    /// including sorted cardinal neighbor IDs, a stable region seed, and center terrain anchor.
    pub fn region_boundary_hook(&self, rx: i32, rz: i32, region_span: i32) -> RegionBoundaryHook {
        let span = region_span.max(1);
        let coord = RegionCoord::new(rx, rz);
        let region_id = coord.canonical_id();

        let mut neighbor_ids = vec![
            RegionCoord::new(rx.saturating_sub(1), rz).canonical_id(),
            RegionCoord::new(rx.saturating_add(1), rz).canonical_id(),
            RegionCoord::new(rx, rz.saturating_sub(1)).canonical_id(),
            RegionCoord::new(rx, rz.saturating_add(1)).canonical_id(),
        ];
        neighbor_ids.sort();
        neighbor_ids.dedup();

        let center_x = rx.saturating_mul(span).saturating_add(span / 2);
        let center_z = rz.saturating_mul(span).saturating_add(span / 2);
        let anchor_height_y = self.sample_height(center_x, center_z);
        let anchor_biome = self.sample_biome(center_x, center_z);
        let region_seed = mix_region_seed(self.world_seed, rx, rz);

        RegionBoundaryHook {
            region_id,
            coord,
            neighbor_ids,
            region_seed,
            anchor_height_y,
            anchor_biome,
            boundary_revision: 1,
        }
    }

    /// Evaluate the v0.5.0 macro orography field (`seed_core::relief::orography`) using this
    /// generator's `world_seed` and an authoritative v0.5 [`crate::relief::ReliefSitePlan`].
    ///
    /// The regional atlas shapes both relief and multi-noise surfaces outside the pilot.
    /// The original capital terrain and M1 terrace reserve retain their existing grading.
    #[inline]
    pub fn sample_v05_macro(
        &self,
        wx: f64,
        wz: f64,
        plan: &crate::relief::ReliefSitePlan,
    ) -> crate::relief::MacroSample {
        crate::relief::orography::sample_macro(self.world_seed, wx, wz, plan)
    }

    /// Construct a reusable v0.5.0 [`crate::relief::orography::OrographyField`] bound to this
    /// generator's `world_seed` and `plan`.
    #[inline]
    pub fn v05_orography_field(
        &self,
        plan: crate::relief::ReliefSitePlan,
    ) -> crate::relief::orography::OrographyField {
        crate::relief::orography::OrographyField::new(self.world_seed, plan)
    }
}

fn mix_region_seed(world_seed: u64, rx: i32, rz: i32) -> u64 {
    let coord_bits = ((u64::from(rx as u32)) << 32) | u64::from(rz as u32);
    let mut z = world_seed
        .wrapping_add(coord_bits.wrapping_mul(0x9E37_79B9_7F4A_7C15))
        .wrapping_add(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;
    use std::time::Instant;

    #[test]
    fn multi_noise_spline_determinism_and_seed_divergence() {
        let seed_a = 202_604_u64;
        let seed_b = 777_888_u64;
        let mut distinct = 0_usize;
        let mut total = 0_usize;

        for gx in (-2400..=2400).step_by(240) {
            for gz in (-2400..=1200).step_by(240) {
                let wx = f64::from(gx);
                let wz = f64::from(gz);
                let s1 = evaluate_multi_noise_terrain(seed_a, wx, wz);
                let s2 = evaluate_multi_noise_terrain(seed_a, wx, wz);
                assert_eq!(s1.height_m.to_bits(), s2.height_m.to_bits());
                assert_eq!(s1.primary_biome, s2.primary_biome);
                assert_eq!(s1.secondary_biome, s2.secondary_biome);

                // Verify normalized 8-biome weights sum to 1.0
                let w_sum: f32 = s1.biome_weights.iter().sum();
                assert!((w_sum - 1.0).abs() < 1e-4, "biome weights must sum to 1.0 (got {w_sum})");
                assert!(s1.secondary_weight >= 0.0 && s1.secondary_weight <= 0.5001);

                let sb = evaluate_multi_noise_terrain(seed_b, wx, wz);
                if (s1.height_m - sb.height_m).abs() > 0.5 {
                    distinct += 1;
                }
                total += 1;
            }
        }
        assert!(
            distinct * 100 >= total * 75,
            "different seeds must produce distinct multi-noise terrain ({distinct}/{total})"
        );
    }

    #[test]
    fn multi_noise_generates_all_eight_biomes_and_alpine_backdrop() {
        let seed = 202_604_u64;
        let mut seen: BTreeSet<MultiBiomeId> = BTreeSet::new();
        for gx in (-3600..=3600).step_by(120) {
            for gz in (-3600..=1600).step_by(120) {
                let s = evaluate_multi_noise_terrain(seed, f64::from(gx), f64::from(gz));
                seen.insert(s.primary_biome);
            }
        }
        for req in MultiBiomeId::ALL {
            assert!(
                seen.contains(&req),
                "world must generate biome {:?} (seen={:?})",
                req,
                seen
            );
        }

        // Northern alpine massif behind Citadel reaches snowpeak heights (+190..+275m)
        let mut peak_y = f32::NEG_INFINITY;
        for bx in (120..=620).step_by(40) {
            for bz in (-1800..=-1480).step_by(40) {
                let s = evaluate_multi_noise_terrain(seed, f64::from(bx), f64::from(bz));
                peak_y = peak_y.max(s.height_m);
            }
        }
        assert!(
            (190.0..=280.0).contains(&peak_y),
            "northern alpine massif must reach +190..+280m (got {peak_y:.2}m)"
        );
    }

    #[test]
    fn river_gorge_carving_continuity_and_3d_overhangs() {
        let seed = 202_604_u64;

        // Walk along the West-NW capital river gorge from upper reaches (-1160m) down toward Harbor Bay (-320m)
        let mut prev_center_h: Option<f32> = None;
        let mut max_step_jump = 0.0_f32;
        for z_i in (-1160..=-340).step_by(4) {
            let wz = f64::from(z_i);
            let center_x = -327.0 + (wz + 520.0) * 0.35 + (wz * 0.0082).sin() * 42.0;
            let center_s = evaluate_multi_noise_terrain(seed, center_x, wz);
            let wall_left = evaluate_multi_noise_terrain(seed, center_x - 82.0, wz);
            let wall_right = evaluate_multi_noise_terrain(seed, center_x + 82.0, wz);

            assert!(
                center_s.river_factor > 0.6,
                "gorge center at z={z_i} must stay carved (river_factor={:.3})",
                center_s.river_factor
            );
            assert!(
                center_s.height_m < wall_left.height_m.min(wall_right.height_m),
                "gorge floor ({:.2}m) must sit strictly below both flanking walls ({:.2}m, {:.2}m) at z={z_i}",
                center_s.height_m,
                wall_left.height_m,
                wall_right.height_m
            );
            if let Some(ph) = prev_center_h {
                max_step_jump = max_step_jump.max((center_s.height_m - ph).abs());
            }
            prev_center_h = Some(center_s.height_m);
        }
        assert!(
            max_step_jump <= 2.0,
            "carved river floor must be continuous along 4m steps (max_jump={max_step_jump:.3}m)"
        );

        // Verify 3D overhang carving activates along steep canyon/gorge cliff walls
        let mut overhang_hits = 0_usize;
        for gx in (-600..=600).step_by(24) {
            for gz in (-1200..=-200).step_by(24) {
                let spec = sample_overhang_spec(
                    seed,
                    f64::from(gx),
                    f64::from(gz),
                    48.0,
                    38.0,
                    -0.65,
                    MultiBiomeId::TerracottaCanyon,
                );
                if spec.has_overhang && spec.recess_m >= 0.25 && spec.strata_bands >= 3 {
                    overhang_hits += 1;
                }
            }
        }
        assert!(
            overhang_hits > 10,
            "3D stratified cliff overhang solver must carve overhangs on steep canyon cliffs (hits={overhang_hits})"
        );
    }

    #[test]
    fn capital_grading_zero_poke_through_and_smooth_aprons() {
        let seed = 202_604_u64;
        let grading = CapitalGradingField::from_pilot_defaults();

        // 1. Verify zero deck poke-through across every pilot capital mask
        for m in grading.masks() {
            let cx = (m.min_x + m.max_x) * 0.5;
            let cz = (m.min_z + m.max_z) * 0.5;
            let s = evaluate_multi_noise_terrain(seed, cx, cz);
            let g = grading.grade_point(cx, cz, f64::from(s.height_m), 0.1, 0.5);
            assert!(g.in_capital_bounds, "center of mask {} must be in capital bounds", m.id);
            let q = grading.apply_edits_and_quantize(cx, cz, &g, s.primary_biome, 0.1, &[]);
            assert!(
                f64::from(q) <= m.y + 0.001,
                "mask {} center terrain ({:.2}m) poked above deck ({:.2}m)",
                m.id,
                q,
                m.y
            );
        }

        // 2. Walk 1m-stepped radial transects across graded aprons around all 6 tiers (outside masks)
        //    and assert max_step_jump <= 1.5m everywhere!
        let transects: &[((f64, f64), (f64, f64), &str)] = &[
            // West Zone C -> Zone W meadow
            ((-704.0, -680.0), (-920.0, -680.0), "west_forge_to_wilds"),
            // West Hydro-Mill apron -> Zone W
            ((-434.0, -520.0), (-720.0, -520.0), "hydro_mill_to_wilds"),
            // East Port Market -> East Coastal Highlands
            ((784.0, -400.0), (1040.0, -400.0), "east_market_to_coast"),
            // East Guild Cove -> East Hills
            ((784.0, -650.0), (1080.0, -650.0), "east_guild_to_hills"),
            // North Acropolis Reservoir -> Northern Alpine Foothills (graded apron 0..160m)
            ((350.0, -1364.0), (350.0, -1524.0), "acropolis_to_alpine"),
            // East Keep Bailey -> Eastern Buttress
            ((664.0, -1180.0), (960.0, -1180.0), "east_keep_to_ridge"),
            // South Harbor Basin -> Open Sea Bay
            ((0.0, 64.0), (0.0, 340.0), "harbor_to_open_bay"),
        ];

        for &((x0, z0), (x1, z1), label) in transects {
            let dist = ((x1 - x0).powi(2) + (z1 - z0).powi(2)).sqrt();
            let steps = (dist.round() as usize).max(1); // true 1.0m horizontal step along graded apron
            let mut prev_h: Option<f32> = None;
            let mut max_jump = 0.0_f32;
            let mut max_jump_info = String::new();
            for i in 0..=steps {
                let t = (i as f64) / (steps as f64);
                let wx = x0 + (x1 - x0) * t;
                let wz = z0 + (z1 - z0) * t;
                let s = evaluate_multi_noise_terrain(seed, wx, wz);
                let g = grading.grade_point(wx, wz, f64::from(s.height_m), 0.15, 0.5);
                let q = grading.apply_edits_and_quantize(wx, wz, &g, s.primary_biome, 0.15, &[]);
                if let Some(ph) = prev_h {
                    let jump = (q - ph).abs();
                    if jump > max_jump {
                        max_jump = jump;
                        max_jump_info = format!(
                            "at ({wx:.1},{wz:.1}) prev={ph:.2} cur={q:.2} raw={:.2} graded={:.2} biome={:?} pv={:.3} river={:.3} apron_w={:.3}",
                            s.height_m, g.height_m, s.primary_biome, s.channels.peaks_and_valleys, s.river_factor, g.apron_blend
                        );
                    }
                }
                prev_h = Some(q);
            }
            assert!(
                max_jump <= 1.5,
                "apron transect '{label}' had discontinuous step jump {max_jump:.3}m (> 1.5m): {max_jump_info}"
            );
        }
    }

    #[test]
    fn chunk_generation_performance_budget() {
        let seed = 202_604_u64;
        let grading = CapitalGradingField::from_pilot_defaults();

        // Warm up once
        let _ = sample_graded_chunk_grid(seed, &grading, -24, -20, 16, 2.0, &[]);

        let n_chunks = 32_i32;
        let t0 = Instant::now();
        let mut checksum = 0.0_f64;
        for i in 0..n_chunks {
            let cx = -28 + (i % 8);
            let cz = -24 + (i / 8);
            let grid = sample_graded_chunk_grid(seed, &grading, cx, cz, 16, 2.0, &[]);
            assert_eq!(grid.heights.len(), 256);
            checksum += f64::from(grid.max_height - grid.min_height);
        }
        let elapsed_ms_mid = t0.elapsed().as_secs_f64() * 1000.0 / f64::from(n_chunks);

        let t1 = Instant::now();
        for i in 0..16_i32 {
            let cx = -26 + (i % 4);
            let cz = -22 + (i / 4);
            let grid = sample_graded_chunk_grid(seed, &grading, cx, cz, 32, 1.0, &[]);
            assert_eq!(grid.heights.len(), 1024);
            checksum += f64::from(grid.max_height);
        }
        let elapsed_ms_near = t1.elapsed().as_secs_f64() * 1000.0 / 16.0;

        assert!(checksum.is_finite());
        println!(
            "world_gen perf: mid_16x16_2m={elapsed_ms_mid:.3} ms/chunk, near_32x32_1m={elapsed_ms_near:.3} ms/chunk"
        );
        // Strict < 2.5 ms/chunk in release; generous headroom in unoptimized debug builds
        let budget_ms = if cfg!(debug_assertions) { 45.0 } else { 2.5 };
        assert!(
            elapsed_ms_mid < budget_ms,
            "mid 16x16 chunk took {elapsed_ms_mid:.3} ms (budget < {budget_ms} ms)"
        );
        assert!(
            elapsed_ms_near < budget_ms * 1.6,
            "near 32x32 1.0m chunk took {elapsed_ms_near:.3} ms (budget < {:.2} ms)",
            budget_ms * 1.6
        );
    }
}
